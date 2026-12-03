import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { firebaseConfig } from "../../firebase-config.js";

export function initChatFirebase() {
try {
  const app = initializeApp(firebaseConfig, "userChat");
  const db = getFirestore(app);
  const settingsRef = doc(db, "settings", "app");
  const adminPresenceRef = doc(db, "presence", "admin");

  const chatRef = (chatId) => doc(db, "chats", chatId);
  const messagesRef = (chatId) => collection(db, "chats", chatId, "messages");

  // Ek user ki saari alag chat sessions. Sorting client par hoti hai, isliye
  // Firestore composite index ki zarurat nahi hai.
  function messagesQueryForUser(userKey) {
    return query(collection(db, "chats"), where("userKey", "==", userKey));
  }

  window.__userChat = {
    async startChat(chatId, data) {
      const now = Date.now();
      const fields = {
        userName: data.userName,
        problem: data.problem,
        status: "open",
        sessionId: data.sessionId || chatId,
        sessionNo: Number(data.sessionNo) || 1,
        createdAt: data.createdAt,
        lastAt: data.lastAt || now,
        updatedAt: now,
      };
      if (data.userKey) fields.userKey = data.userKey;
      if (data.lastMessage) fields.lastMessage = data.lastMessage;
      await setDoc(chatRef(chatId), fields, { merge: true });
    },

    watchUserSessions(userKey, onItems) {
      if (!userKey) {
        onItems([]);
        return () => {};
      }
      return onSnapshot(
        messagesQueryForUser(userKey),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          items.sort(
            (a, b) => (b.lastAt || b.createdAt || 0) - (a.lastAt || a.createdAt || 0)
          );
          onItems(items);
        },
        () => onItems([])
      );
    },

    watchThread(chatId, onThread) {
      return onSnapshot(
        chatRef(chatId),
        (snap) => onThread(snap.exists() ? { id: snap.id, ...snap.data() } : null),
        () => onThread(null)
      );
    },

    watchMessages(chatId, onItems) {
      return onSnapshot(
        messagesRef(chatId),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          items.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
          onItems(items);
        },
        () => onItems([])
      );
    },

    async sendMessage(chatId, data) {
      const ref = await addDoc(messagesRef(chatId), data);
      const preview =
        data.type === "text" ? data.text : data.type === "image" ? "📷 Photo" : data.fileName || "File";
      await setDoc(
        chatRef(chatId),
        {
          lastMessage: String(preview || "").slice(0, 120),
          lastAt: data.createdAt,
          updatedAt: Date.now(),
          userTyping: 0,
        },
        { merge: true }
      );
      return ref.id;
    },

    updateMessage(chatId, id, fields) {
      return updateDoc(doc(db, "chats", chatId, "messages", id), fields);
    },

    deleteMessage(chatId, id) {
      return deleteDoc(doc(db, "chats", chatId, "messages", id));
    },

    setTyping(chatId, who, value) {
      const field = who === "admin" ? "adminTyping" : "userTyping";
      return setDoc(chatRef(chatId), { [field]: value, updatedAt: Date.now() }, { merge: true });
    },

    heartbeat(chatId, online = true) {
      return setDoc(
        doc(db, "presence", chatId),
        { online, lastSeen: Date.now() },
        { merge: true }
      );
    },

    watchAdminPresence(onData) {
      return onSnapshot(
        adminPresenceRef,
        (snap) => onData(snap.exists() ? snap.data() : null),
        () => onData(null)
      );
    },

    watchSettings(onData) {
      return onSnapshot(
        settingsRef,
        (snap) => onData(snap.exists() ? snap.data() : {}),
        () => onData({})
      );
    },

    closeChat(chatId) {
      return setDoc(
        chatRef(chatId),
        { status: "closed", updatedAt: Date.now(), userTyping: 0 },
        { merge: true }
      );
    },
  };

  window.dispatchEvent(new Event("userchatready"));
} catch (err) {
  console.warn("Chat Firebase init failed:", err);
}

}
