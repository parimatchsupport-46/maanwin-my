import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, doc, addDoc, onSnapshot } from "firebase/firestore";
import { firebaseConfig } from "../../firebase-config.js";

export function initComplaintFirebase() {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const db = getFirestore(app);

    window.__sendComplaint = async (data) => {
      const ref = await addDoc(collection(db, "complaints"), data);
      return ref.id;
    };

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

    window.__sendTelegram = async (token, chatId, text) => {
      const res = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
        method: "POST",
        body: new URLSearchParams({ chat_id: chatId, text }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.ok) {
        console.warn("Telegram alert failed:", (data && data.description) || res.status);
        return false;
      }
      return true;
    };
  } catch (err) {
    console.warn("Firebase init failed:", err);
  }
}
