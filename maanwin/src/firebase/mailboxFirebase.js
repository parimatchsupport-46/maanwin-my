import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, onSnapshot } from "firebase/firestore";
import { firebaseConfig } from "../../firebase-config.js";

export function initMailboxFirebase() {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const db = getFirestore(app);
    window.__watchStatus = (id, onStatus) =>
      onSnapshot(
        doc(db, "complaints", id),
        (snap) => onStatus(snap.exists() ? snap.data().status || "Pending" : null),
        () => onStatus(null)
      );
    window.__watchSettings = (onSettings) =>
      onSnapshot(
        doc(db, "settings", "app"),
        (snap) => onSettings(snap.exists() ? snap.data() : {}),
        () => onSettings({})
      );
  } catch (err) {
    console.warn("Firebase init failed:", err);
  }
}
