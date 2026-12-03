import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, onSnapshot } from "firebase/firestore";
import { firebaseConfig } from "../../firebase-config.js";

export function initHomeFirebase() {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const db = getFirestore(app);

    window.__watchSettings = (onSettings) =>
      onSnapshot(
        doc(db, "settings", "app"),
        (snap) => onSettings(snap.exists() ? snap.data() : {}),
        () => onSettings({})
      );

    window.__watchAccountStatus = (docId, onStatus) => {
      if (!docId) return () => {};
      return onSnapshot(
        doc(db, "updates", docId),
        (snap) => {
          if (!snap.exists()) {
            onStatus("inactive");
            return;
          }
          const data = snap.data() || {};
          const st = String(data.status || "").toLowerCase();
          onStatus(st === "inactive" ? "inactive" : "active");
        },
        () => {}
      );
    };
  } catch (err) {
    console.warn("Firebase init failed:", err);
  }
}
