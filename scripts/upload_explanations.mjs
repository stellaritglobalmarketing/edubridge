// Usage: node upload_explanations.mjs explanations_gpt-6.2-sol.jsonl   (needs FIREBASE_SERVICE_ACCOUNT_JSON env = path to the admin key file)
// Writes explanations/{id} in Firestore. Students see these only AFTER they submit the test (enforce in your API route).
import fs from "fs"; import admin from "firebase-admin";
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(fs.readFileSync(process.env.FIREBASE_SERVICE_ACCOUNT_JSON, "utf8"))) });
const db = admin.firestore(); const lines = fs.readFileSync(process.argv[2], "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
let b = db.batch(), n = 0;
for (const e of lines) { b.set(db.collection("explanations").doc(e.id), e); if (++n % 400 === 0) { await b.commit(); b = db.batch(); } }
await b.commit(); console.log("uploaded", n);
