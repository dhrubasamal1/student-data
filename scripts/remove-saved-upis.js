/**
 * One-time cleanup utility for Firebase Admin SDK:
 * Removes all saved UPI IDs from `teacher_reviews/pay_me_later_records` in Firestore
 * (strips `lenderUpi` / `upiId` / `upi` from `records` and `history`, and deletes any
 * top-level UPI map fields such as `userUpis`, `upis`, `upiMap`, `proxyUpis`, `upiIds`).
 *
 * Usage:
 *   1. Download Service Account JSON from Firebase Console -> Project Settings -> Service Accounts
 *   2. Save it as `scripts/serviceAccountKey.json` (git-ignored!)
 *   3. Run:
 *        node scripts/remove-saved-upis.js --dry-run
 *        node scripts/remove-saved-upis.js
 */

const fs = require("fs");
const path = require("path");

const SERVICE_ACCOUNT_PATH = path.join(__dirname, "serviceAccountKey.json");
const PROJECT_ID = "student-data-b1244";
const TARGET_COLLECTION = "teacher_reviews";
const TARGET_DOC = "pay_me_later_records";
const RECORD_UPI_KEYS = ["lenderUpi", "upiId", "upi"];
const TOP_LEVEL_UPI_KEYS = ["userUpis", "upis", "upiMap", "proxyUpis", "upiIds"];
const DRY_RUN = process.argv.includes("--dry-run");

function isUpiKey(key) {
  return RECORD_UPI_KEYS.includes(key) || /upi/i.test(String(key || ""));
}

function stripUpiKeysFromArray(entries) {
  if (!Array.isArray(entries)) return { changed: false, cleaned: entries, strippedCount: 0 };
  let changed = false;
  let strippedCount = 0;
  const cleaned = entries.map((entry) => {
    if (!entry || typeof entry !== "object") return entry;
    const copy = { ...entry };
    for (const key of Object.keys(copy)) {
      if (isUpiKey(key)) {
        delete copy[key];
        changed = true;
        strippedCount++;
      }
    }
    return copy;
  });
  return { changed, cleaned, strippedCount };
}

async function run() {
  if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
    console.error("Error: Missing serviceAccountKey.json in scripts/ directory.");
    console.error("Expected path:", SERVICE_ACCOUNT_PATH);
    console.error("Steps to run this temporary cleanup:");
    console.error("  1. Firebase Console -> Project Settings -> Service Accounts -> Generate New Private Key");
    console.error("  2. Save as scripts/serviceAccountKey.json");
    console.error("  3. Run: node scripts/remove-saved-upis.js");
    process.exit(1);
  }

  let admin;
  try {
    admin = require("firebase-admin");
  } catch (err) {
    console.error("Error: firebase-admin is not installed. Run `npm install firebase-admin` first.");
    process.exit(1);
  }

  const serviceAccount = require(SERVICE_ACCOUNT_PATH);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: PROJECT_ID
  });

  const db = admin.firestore();
  const docRef = db.collection(TARGET_COLLECTION).doc(TARGET_DOC);
  const snap = await docRef.get();

  if (!snap.exists) {
    console.log(`Document ${TARGET_COLLECTION}/${TARGET_DOC} does not exist. Nothing to clean.`);
    process.exit(0);
  }

  const data = snap.data() || {};
  const recordsResult = stripUpiKeysFromArray(data.records);
  const historyResult = stripUpiKeysFromArray(data.history);

  const topLevelSet = new Set(TOP_LEVEL_UPI_KEYS);
  const topLevelKeysFound = Object.keys(data).filter((k) => topLevelSet.has(k) || /upi/i.test(k));

  if (!recordsResult.changed && !historyResult.changed && topLevelKeysFound.length === 0) {
    console.log(`No saved UPI fields found in ${TARGET_COLLECTION}/${TARGET_DOC}.`);
    process.exit(0);
  }

  console.log(`Found UPI fields in ${TARGET_COLLECTION}/${TARGET_DOC}:`);
  console.log(`  - Record UPI properties to remove: ${recordsResult.strippedCount}`);
  console.log(`  - History UPI properties to remove: ${historyResult.strippedCount}`);
  console.log(`  - Top-level UPI keys to delete: ${topLevelKeysFound.length > 0 ? topLevelKeysFound.join(", ") : "(none)"}`);

  if (DRY_RUN) {
    console.log("Dry run complete (--dry-run). No changes written to Firestore.");
    process.exit(0);
  }

  const updatePayload = {
    updatedAt: Date.now()
  };
  if (recordsResult.changed) {
    updatePayload.records = recordsResult.cleaned;
  }
  if (historyResult.changed) {
    updatePayload.history = historyResult.cleaned;
  }
  for (const key of topLevelKeysFound) {
    updatePayload[key] = admin.firestore.FieldValue.delete();
  }

  await docRef.update(updatePayload);
  console.log(`Successfully scrubbed all saved UPI IDs from ${TARGET_COLLECTION}/${TARGET_DOC}.`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Failed to scrub UPI IDs from Firestore:", err);
  process.exit(1);
});
