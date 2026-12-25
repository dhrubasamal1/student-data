/**
 * One-time cleanup script to remove the legacy `history` array field from the
 * Pay Me Later Firestore document (`teacher_reviews/pay_me_later_records`).
 *
 * Usage:
 *   1. Download your Firebase Admin SDK service account JSON key from:
 *      Firebase Console -> Project Settings -> Service accounts -> Generate new private key
 *   2. Save it as `scripts/serviceAccountKey.json` (gitignored) or set `GOOGLE_APPLICATION_CREDENTIALS`.
 *   3. Install firebase-admin if needed: `npm install --no-save firebase-admin`
 *   4. Preview changes: `node scripts/remove-paylater-history.js --dry-run`
 *   5. Execute cleanup: `node scripts/remove-paylater-history.js`
 */

const fs = require("fs");
const path = require("path");

const PROJECT_ID = "student-data-b1244";
const TARGET_COLLECTION = "teacher_reviews";
const TARGET_DOC = "pay_me_later_records";
const DEFAULT_SERVICE_ACCOUNT_PATH = path.join(__dirname, "serviceAccountKey.json");
const DRY_RUN = process.argv.includes("--dry-run");

async function main() {
  let admin;
  try {
    admin = require("firebase-admin");
  } catch (err) {
    console.error("Missing dependency `firebase-admin`. Install it first: npm install --no-save firebase-admin");
    process.exit(1);
  }

  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || DEFAULT_SERVICE_ACCOUNT_PATH;
  if (!fs.existsSync(credPath)) {
    console.error(`Service account key not found at: ${credPath}`);
    console.error("Save a service account JSON key to scripts/serviceAccountKey.json or set GOOGLE_APPLICATION_CREDENTIALS.");
    process.exit(1);
  }

  const serviceAccount = JSON.parse(fs.readFileSync(credPath, "utf8"));
  if (serviceAccount.project_id && serviceAccount.project_id !== PROJECT_ID) {
    console.error(`Service account belongs to project "${serviceAccount.project_id}", expected "${PROJECT_ID}".`);
    process.exit(1);
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: PROJECT_ID
  });

  const db = admin.firestore();
  const docRef = db.collection(TARGET_COLLECTION).doc(TARGET_DOC);
  const snap = await docRef.get();

  if (!snap.exists) {
    console.log(`Document ${TARGET_COLLECTION}/${TARGET_DOC} does not exist. Nothing to clean.`);
    return;
  }

  const data = snap.data() || {};
  const hasHistory = Object.prototype.hasOwnProperty.call(data, "history");
  const historyCount = Array.isArray(data.history) ? data.history.length : (hasHistory ? 1 : 0);

  if (!hasHistory) {
    console.log(`No "history" field found on ${TARGET_COLLECTION}/${TARGET_DOC}. Database is already clean.`);
    return;
  }

  if (DRY_RUN) {
    console.log(`[dry-run] Would delete "history" field (${historyCount} item(s)) from ${TARGET_COLLECTION}/${TARGET_DOC} in project ${PROJECT_ID}.`);
    return;
  }

  await docRef.update({
    history: admin.firestore.FieldValue.delete(),
    updatedAt: Date.now()
  });

  console.log(`Deleted "history" field (${historyCount} item(s)) from ${TARGET_COLLECTION}/${TARGET_DOC} in project ${PROJECT_ID}.`);
}

main()
  .catch(err => {
    console.error("Failed to remove Pay Me Later history from Firestore:", err && err.message ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      const admin = require("firebase-admin");
      if (admin.apps && admin.apps.length > 0) {
        await admin.app().delete();
      }
    } catch (e) { }
  });
