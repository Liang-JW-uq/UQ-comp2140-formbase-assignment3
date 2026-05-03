const fs = require("fs");
const path = require("path");
const admin = require("firebase-admin");
const dotenv = require("dotenv");

dotenv.config();

let db = null;

const initializeFirebase = () => {
    if (db) return db; // Already initialized

    try {
        const serviceAccountPath = process.env.FIREBASE_PRIVATE_KEY_PATH;
        if (!serviceAccountPath) {
          throw new Error("FIREBASE_KEY .env not set");
        }

        // get file from paths
        const absolutePath = path.resolve(process.cwd(), serviceAccountPath);
        if (!fs.existsSync(absolutePath)) {
            throw new Error(`Service account file not !!!`);
        }

        // utf8
        const serviceAccount = JSON.parse(fs.readFileSync(absolutePath, "utf8"));

        // important
        const app = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
        db = admin.firestore(app);  // get instance to firestore
      
        return db;
    } 
    catch (error) {
        console.error("initialize Firebase admin SDK error:", error.message);
        process.exit(1);
    }
};

// prepare firebase admin
initializeFirebase();


module.exports = { admin, db };
