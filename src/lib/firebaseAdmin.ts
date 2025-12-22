import * as admin from "firebase-admin";
import credentials from "../../credentials.json";

const serviceAccount = credentials as admin.ServiceAccount;

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export const adminDb = admin.firestore();
