import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore,
  doc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

try {
  const app = initializeApp(firebaseConfig);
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
