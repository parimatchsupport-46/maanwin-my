import "../styles/chat.css";
import { initChatFirebase } from "../firebase/chatFirebase.js";

// Auto-ported from chat/chat.js; runs inside React page effect.
export function mountChat() {
  const __cleanups = [];
  const __nativeAdd = EventTarget.prototype.addEventListener;
  const __nativeRemove = EventTarget.prototype.removeEventListener;
  const __tracked = [];
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    __tracked.push([this, type, listener, options]);
    return __nativeAdd.call(this, type, listener, options);
  };
  try {
    const chatMsgs = document.getElementById("chatMsgs");
    const chatInput = document.getElementById("chatInput");
    const chatForm = document.getElementById("chatForm");
    const sendBtn = document.getElementById("sendBtn");
    const startModal = document.getElementById("startModal");
    const startForm = document.getElementById("startForm");
    const startError = document.getElementById("startError");
    const userNameInput = document.getElementById("userNameInput");
    const problemInput = document.getElementById("problemInput");
    const typingIndicator = document.getElementById("typingIndicator");
    const replyBar = document.getElementById("replyBar");
    const replyAuthor = document.getElementById("replyAuthor");
    const replyPreview = document.getElementById("replyPreview");
    const chatMeta = document.getElementById("chatMeta");
    const chatUserLabel = document.getElementById("chatUserLabel");
    const chatProblemLabel = document.getElementById("chatProblemLabel");
    const toastEl = document.getElementById("toast");
    
    const STORE_KEY = "maanwin_chat_session";
    const ONLINE_WINDOW = 75000;
    
    let api = null;
    let chatId = null;
    let chatSession = null;
    let messages = [];
    let thread = null;
    let adminOnlineState = false;
    let replyTo = null;
    let messagesUnsub = null;
    let threadUnsub = null;
    let presenceUnsub = null;
    let typingTimer = null;
    let lastTypingSent = 0;
    let toastTimer = null;
    
    function esc(value) {
      return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => {
        const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
        return map[ch];
      });
    }
    
    function showToast(message, type) {
      toastEl.textContent = message;
      toastEl.className = "toast show " + (type === "err" ? "err" : type === "ok" ? "ok" : "");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
    }
    
    function fmtTime(ts) {
      const d = new Date(ts || Date.now());
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    
    function fmtDate(ts) {
      const d = new Date(ts || Date.now());
      return d.toLocaleDateString([], { day: "2-digit", month: "short" });
    }
    
    function loadSession() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.chatId) return null;
        return parsed;
      } catch {
        return null;
      }
    }
    
    function saveSession(session) {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(session));
      } catch {}
    }
    
    function newChatId() {
      return "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    }
    
    function currentUserName() {
      return (chatSession && chatSession.userName) || "You";
    }
    
    function autoScroll() {
      chatMsgs.scrollTop = chatMsgs.scrollHeight;
    }
    
    function replySnapshot(m) {
      return {
        id: m.id,
        sender: m.sender,
        type: m.type || "text",
        text: m.type === "image" ? "Photo" : m.text || "",
      };
    }
    
    function startReply(m) {
      replyTo = replySnapshot(m);
      replyAuthor.textContent = m.sender === "user" ? "yourself" : "Support";
      replyPreview.textContent = m.type === "image" ? "📷 Photo" : m.text || "";
      replyBar.hidden = false;
      chatInput.focus();
    }
    
    function cancelReply() {
      replyTo = null;
      replyBar.hidden = true;
    }
    
    function previewText(m) {
      if (m.type === "image") return "📷 Photo";
      return m.text || "";
    }
    
    function buildMessage(m) {
      const mine = m.sender === "user";
      const el = document.createElement("div");
      el.className = "msg" + (mine ? " mine" : "");
      el.dataset.id = m.id;
    
      let inner = "";
    
      if (m.replyTo) {
        const who = m.replyTo.sender === "user" ? currentUserName() : "Support";
        inner +=
          '<div class="reply-quote"><b>' +
          esc(who) +
          "</b>" +
          esc(m.replyTo.type === "image" ? "📷 Photo" : m.replyTo.text || "Attachment") +
          "</div>";
      }
    
      if (m.type === "image") {
        inner += '<img class="att" src="' + esc(m.data) + '" alt="' + esc(m.fileName || "image") + '" />';
      } else {
        inner += esc(m.text || "");
      }
    
      const edited = m.edited ? ' <span class="edited">edited</span>' : "";
      inner +=
        '<div class="mt">' + esc(fmtDate(m.createdAt) + " " + fmtTime(m.createdAt)) + edited + "</div>";
    
      const actions = [];
      actions.push('<button type="button" data-act="copy">Copy</button>');
      actions.push('<button type="button" data-act="reply">Reply</button>');
      if (mine) {
        if (m.type === "text") actions.push('<button type="button" data-act="edit">Edit</button>');
        actions.push('<button type="button" data-act="delete" class="danger">Delete</button>');
      }
      inner +=
        '<div class="msg-menu">' +
        '<button type="button" class="msg-more" aria-label="Message options" aria-expanded="false">' +
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle><circle cx="12" cy="19" r="1.8"></circle></svg>' +
        "</button>" +
        '<div class="msg-menu-pop" hidden>' +
        actions.join("") +
        "</div></div>";
    
      el.innerHTML = inner;
    
      const img = el.querySelector("img.att");
      if (img) img.addEventListener("click", () => openImage(m.data));
    
      const moreBtn = el.querySelector(".msg-more");
      const pop = el.querySelector(".msg-menu-pop");
      moreBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = !pop.hidden;
        closeAllMsgMenus();
        pop.hidden = wasOpen;
        moreBtn.setAttribute("aria-expanded", String(!wasOpen));
      });
      pop.addEventListener("click", (e) => e.stopPropagation());
    
      el.querySelectorAll("[data-act]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeAllMsgMenus();
          handleAction(btn.dataset.act, m);
        });
      });
    
      return el;
    }
    
    function closeAllMsgMenus() {
      document.querySelectorAll(".msg-menu-pop").forEach((menu) => {
        menu.hidden = true;
      });
      document.querySelectorAll(".msg-more").forEach((btn) => btn.setAttribute("aria-expanded", "false"));
    }
    
    document.addEventListener("click", closeAllMsgMenus);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllMsgMenus();
    });
    
    function renderMessages() {
      chatMsgs.innerHTML = "";
    
      if (!messages.length) {
        chatMsgs.innerHTML = '<p class="empty">No messages yet. Say hello to our support team.</p>';
        return;
      }
    
      messages.forEach((m) => chatMsgs.appendChild(buildMessage(m)));
      autoScroll();
    }
    
    function handleAction(action, m) {
      if (action === "copy") {
        const text = m.type === "image" ? m.data || "" : m.text || "";
        copyText(text);
        return;
      }
    
      if (action === "reply") {
        startReply(m);
        return;
      }
    
      if (action === "edit") {
        if (m.sender !== "user") return;
        const next = prompt("Edit your message:", m.text || "");
        if (next === null) return;
        const text = next.trim();
        if (!text || text === m.text) return;
        api
          .updateMessage(chatId, m.id, { text, edited: true })
          .then(() => showToast("Message updated", "ok"))
          .catch((err) => showToast("Edit failed: " + (err.message || err), "err"));
        return;
      }
    
      if (action === "delete") {
        if (m.sender !== "user") return;
        if (!confirm("Delete this message?")) return;
        api
          .deleteMessage(chatId, m.id)
          .then(() => showToast("Message deleted", "ok"))
          .catch((err) => showToast("Delete failed: " + (err.message || err), "err"));
      }
    }
    
    function copyText(text) {
      const value = String(text || "");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          () => showToast("Copied", "ok"),
          () => fallbackCopy(value)
        );
      } else {
        fallbackCopy(value);
      }
    }
    
    function fallbackCopy(value) {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("Copied", "ok");
      } catch {
        showToast("Copy failed", "err");
      }
      ta.remove();
    }
    
    function openImage(src) {
      document.getElementById("imgView").src = src;
      document.getElementById("imgOverlay").classList.add("show");
      document.body.style.overflow = "hidden";
    }
    
    function closeImage() {
      document.getElementById("imgOverlay").classList.remove("show");
      document.getElementById("imgView").removeAttribute("src");
      document.body.style.overflow = "";
    }
    
    function applySettings(data) {
      const logoUrl = String((data && data.chatLogoUrl) || "").trim();
      if (logoUrl && !/^(javascript|data):/i.test(logoUrl)) {
        const img = document.getElementById("adminLogo");
        img.src = logoUrl;
        img.onerror = () => {
          img.onerror = null;
          img.src = "/logo/maanwin-logo-dark.webp";
        };
      }
    }
    
    function paintThread(t) {
      thread = t;
      const online = adminOnlineState;
      const pres = document.getElementById("presenceText");
      pres.innerHTML = '<span class="dot' + (online ? " on" : "") + '"></span>' + (online ? "Online" : "Offline");
    
      if (t && t.userName) {
        chatSession = { ...(chatSession || {}), userName: t.userName, problem: t.problem || "" };
        chatMeta.hidden = false;
        chatUserLabel.textContent = t.userName;
        chatProblemLabel.textContent = t.problem || "Support";
        if (t.problem) chatProblemLabel.hidden = false;
      }
    
      if (t && Number(t.adminTyping) > Date.now() - 6000) {
        typingIndicator.hidden = false;
      } else {
        typingIndicator.hidden = true;
      }
    }
    
    function watchAdminPresence(data) {
      adminOnlineState =
        !!data && data.online === true && Date.now() - Number(data.lastSeen || 0) < ONLINE_WINDOW;
      paintThread(thread || {});
    }
    
    function heartbeat() {
      if (!api || !chatId) return;
      api.heartbeat(chatId, true).catch(() => {});
    }
    
    function setTyping(active) {
      if (!api || !chatId) return;
      const now = Date.now();
      if (active && now - lastTypingSent < 1500) return;
      lastTypingSent = now;
      api.setTyping(chatId, "user", active ? now : 0).catch(() => {});
    }
    
    function handleTypingInput() {
      setTyping(true);
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => setTyping(false), 2500);
    }
    
    function connect(session) {
      chatSession = session;
      chatId = session.chatId;
    
      if (messagesUnsub) messagesUnsub();
      if (threadUnsub) threadUnsub();
      if (presenceUnsub) presenceUnsub();
    
      messagesUnsub = api.watchMessages(chatId, (items) => {
        messages = items;
        renderMessages();
      });
    
      threadUnsub = api.watchThread(chatId, (t) => {
        if (!t) return;
        paintThread(t);
      });
    
      presenceUnsub = api.watchAdminPresence(watchAdminPresence);
      heartbeat();
    }
    
    function sendDetailsMessage(session) {
      const text =
        "Name: " + session.userName + "\n" +
        "Problem: " + session.problem + "\n" +
        "Started chat at " + new Date().toLocaleString();
      return api.sendMessage(chatId, {
        sender: "user",
        type: "text",
        text,
        createdAt: Date.now(),
        edited: false,
      });
    }
    
    function startChatFlow(userName, problem) {
      const existing = loadSession();
      const session = {
        chatId: existing && existing.chatId ? existing.chatId : newChatId(),
        userName,
        problem,
        createdAt: existing && existing.createdAt ? existing.createdAt : Date.now(),
      };
    
      saveSession(session);
      chatSession = session;
      chatId = session.chatId;
    
      return api
        .startChat(chatId, {
          userName: session.userName,
          problem: session.problem,
          createdAt: session.createdAt,
        })
        .then(() => {
          connect(session);
          return sendDetailsMessage(session);
        });
    }
    
    function initChat() {
      const session = loadSession();
    
      // Har Live Chat entry par pehle popup dikhao; purani details prefill ho jati hain.
      if (session && session.userName) {
        userNameInput.value = session.userName;
        if (session.problem) problemInput.value = session.problem;
      }
    
      startModal.hidden = false;
      userNameInput.focus();
    }
    
    function whenReady() {
      if (window.__userChat) {
        api = window.__userChat;
        api.watchSettings(applySettings);
        initChat();
        return;
      }
      setTimeout(whenReady, 150);
    }
    
    startForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const userName = userNameInput.value.trim();
      const problem = problemInput.value;
    
      if (!userName) {
        startError.textContent = "Please enter your user name.";
        userNameInput.focus();
        return;
      }
      if (!problem) {
        startError.textContent = "Please select a problem.";
        problemInput.focus();
        return;
      }
    
      startError.textContent = "";
      const btn = document.getElementById("startChatBtn");
      btn.disabled = true;
      btn.textContent = "Starting...";
    
      startChatFlow(userName, problem)
        .then(() => {
          startModal.hidden = true;
          showToast("Chat started", "ok");
        })
        .catch((err) => {
          startError.textContent = "Could not start chat: " + (err.message || err);
          btn.disabled = false;
          btn.textContent = "Start Chat";
        });
    });
    
    document.getElementById("startCancel").addEventListener("click", () => {
      window.location.href = "/";
    });
    
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text || !api) return;
    
      chatInput.value = "";
      setTyping(false);
      clearTimeout(typingTimer);
    
      const payload = {
        sender: "user",
        type: "text",
        text,
        createdAt: Date.now(),
        edited: false,
      };
    
      if (replyTo) payload.replyTo = replyTo;
    
      sendBtn.disabled = true;
      api
        .sendMessage(chatId, payload)
        .then(() => {
          cancelReply();
          autoScroll();
        })
        .catch((err) => showToast("Send failed: " + (err.message || err), "err"))
        .finally(() => {
          sendBtn.disabled = false;
          chatInput.focus();
        });
    });
    
    chatInput.addEventListener("input", handleTypingInput);
    chatInput.addEventListener("blur", () => setTyping(false));
    
    document.getElementById("replyCancel").addEventListener("click", cancelReply);
    
    document.getElementById("imageBtn").addEventListener("click", () => {
      document.getElementById("imageInput").click();
    });
    
    function compressImage(file, maxEdge, quality) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error("Image could not be read"));
        };
        img.src = url;
      });
    }
    
    document.getElementById("imageInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showToast("Please choose an image file.", "err");
        return;
      }
    
      try {
        const data = await compressImage(file, 1000, 0.72);
        const payload = {
          sender: "user",
          type: "image",
          data,
          fileName: file.name,
          fileSize: file.size,
          createdAt: Date.now(),
        };
        if (replyTo) payload.replyTo = replyTo;
        await api.sendMessage(chatId, payload);
        cancelReply();
        showToast("Photo sent", "ok");
      } catch (err) {
        showToast("Image failed: " + (err.message || err), "err");
      }
    });
    
    document.getElementById("backBtn").addEventListener("click", () => {
      window.location.href = "/";
    });
    
    document.getElementById("imgClose").addEventListener("click", closeImage);
    document.getElementById("imgOverlay").addEventListener("click", (e) => {
      if (e.target.id === "imgOverlay") closeImage();
    });
    
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeImage();
    });
    
    function markOffline() {
      if (api && chatId) {
        try {
          api.setTyping(chatId, "user", 0);
          api.heartbeat(chatId, false);
        } catch {}
      }
    }
    
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        markOffline();
      } else {
        heartbeat();
      }
    });
    
    window.addEventListener("pagehide", markOffline);
    
    setInterval(heartbeat, 25000);
    setInterval(() => paintThread(thread || {}), 15000);
    
    window.addEventListener("userchatready", whenReady);
    whenReady();
  initChatFirebase();
  } catch (err) {
    console.error("Chat mount failed:", err);
  } finally {
    EventTarget.prototype.addEventListener = __nativeAdd;
  }
  return function cleanup() {
    __tracked.forEach(([target, type, listener, options]) => {
      try { __nativeRemove.call(target, type, listener, options); } catch {}
    });
    __cleanups.forEach((fn) => { try { fn(); } catch {} });
  };
}
