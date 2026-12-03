import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "../firebase-config.js";

try {
  const app = initializeApp(firebaseConfig, "userChat");
  const db = getFirestore(app);
  const settingsRef = doc(db, "settings", "app");
  const adminPresenceRef = doc(db, "presence", "admin");

  const chatRef = (chatId) => doc(db, "chats", chatId);
  const messagesRef = (chatId) => collection(db, "chats", chatId, "messages");

  window.__userChat = {
    async startChat(chatId, data) {
      await setDoc(
        chatRef(chatId),
        {
          userName: data.userName,
          problem: data.problem,
          status: "open",
          createdAt: data.createdAt,
          lastAt: data.createdAt,
          updatedAt: Date.now(),
        },
        { merge: true }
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
