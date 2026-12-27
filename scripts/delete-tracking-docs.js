/**
 * Temporary cleanup script to delete the removed tracking documents from Firestore:
 *   - teacher_reviews/user_activity_tracker
 *   - teacher_reviews/public_usage_stats
 *
 * Delete this temporary script after running it once.
 *
 * Usage:
 *   1. Download your Firebase Admin SDK service account JSON key from:
 *      Firebase Console -> Project Settings -> Service Accounts -> Generate New Private Key
 *   2. Save it as `scripts/serviceAccountKey.json` (or set `GOOGLE_APPLICATION_CREDENTIALS`).
 *   3. Install firebase-admin if needed: `npm install --no-save firebase-admin`
 *   4. Preview: `node scripts/delete-tracking-docs.js --dry-run`
 *   5. Execute: `node scripts/delete-tracking-docs.js`
 *   6. Remove temporary script: `del scripts\delete-tracking-docs.js` (or `rm scripts/delete-tracking-docs.js`)
 */

const fs = require("fs");
const path = require("path");

const PROJECT_ID = "student-data-b1244";
const TARGET_DOCS = [
  { collection: "teacher_reviews", doc: "user_activity_tracker" },
  { collection: "teacher_reviews", doc: "public_usage_stats" }
];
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
  let deletedCount = 0;

  for (const target of TARGET_DOCS) {
    const docPath = `${target.collection}/${target.doc}`;
    const docRef = db.collection(target.collection).doc(target.doc);
    const snap = await docRef.get();

    if (!snap.exists) {
      console.log(`Already absent: ${docPath}`);
      continue;
    }

    if (DRY_RUN) {
      console.log(`[dry-run] Would delete ${docPath} from project ${PROJECT_ID}.`);
      continue;
    }

    await docRef.delete();
    deletedCount++;
    console.log(`Deleted ${docPath} from project ${PROJECT_ID}.`);
  }

  if (!DRY_RUN) {
    console.log(`Cleanup complete. Deleted ${deletedCount} tracking document(s). You can now delete scripts/delete-tracking-docs.js.`);
  }
}

main()
  .catch(err => {
    console.error("Failed to delete tracking documents from Firestore:", err && err.message ? err.message : err);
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
