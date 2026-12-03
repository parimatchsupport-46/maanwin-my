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
    const chatHistory = document.getElementById("chatHistory");
    const chatHistoryList = document.getElementById("chatHistoryList");
    const historyCount = document.getElementById("historyCount");
    const toastEl = document.getElementById("toast");

    const STORE_KEY = "maanwin_chat_session";
    const SESSIONS_KEY = "maanwin_chat_sessions";
    const DEFAULT_LOGO = "/logo/maanwin-logo-dark.webp";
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
    let sessionsUnsub = null;
    let remoteSessions = [];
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

    function loadSessions() {
      let sessions = [];
      try {
        const parsed = JSON.parse(localStorage.getItem(SESSIONS_KEY) || "[]");
        if (Array.isArray(parsed)) sessions = parsed.filter((item) => item && item.chatId);
      } catch {}

      // Purana single-session key bhi history me migrate karo.
      const legacy = loadSession();
      if (legacy && !sessions.some((item) => item.chatId === legacy.chatId)) {
        sessions.push(legacy);
      }

      const seen = new Set();
      sessions = sessions
        .filter((item) => {
          if (!item.chatId || seen.has(item.chatId)) return false;
          seen.add(item.chatId);
          return true;
        })
        .sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0));

      // Purane sessions ko stable session number do taaki admin aur user
      // dono ek hi session ko pehchan saken.
      const used = new Set(
        sessions.map((item) => Number(item.sessionNo)).filter((n) => Number.isFinite(n) && n > 0)
      );
      let nextNo = 1;
      sessions.forEach((item) => {
        if (!Number(item.sessionNo)) {
          while (used.has(nextNo)) nextNo += 1;
          item.sessionNo = nextNo;
          used.add(nextNo);
        }
        if (!item.userKey) item.userKey = getUserKey();
        if (!item.lastAt) item.lastAt = item.createdAt || Date.now();
      });

      const normalized = sessions.sort(
        (a, b) => Number(b.lastAt || b.createdAt || 0) - Number(a.lastAt || a.createdAt || 0)
      );
      // Session number ko persist karo taaki har reload par badle nahi.
      saveSessions(normalized);
      return normalized;
    }

    function nextSessionNo() {
      const userKey = getUserKey();
      return (
        loadSessions()
          .filter((item) => item.userKey === userKey)
          .reduce((max, item) => Math.max(max, Number(item.sessionNo) || 0), 0) + 1
      );
    }

    function saveSessions(sessions) {
      try {
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, 50)));
      } catch {}
    }

    function upsertSession(session, makeCurrent) {
      if (!session || !session.chatId) return;
      const sessions = loadSessions();
      const index = sessions.findIndex((item) => item.chatId === session.chatId);
      const previous = index >= 0 ? sessions[index] : {};
      const merged = {
        ...previous,
        ...session,
        createdAt: session.createdAt || previous.createdAt || Date.now(),
        lastAt: session.lastAt || previous.lastAt || session.createdAt || Date.now(),
      };
      if (index >= 0) sessions[index] = merged;
      else sessions.unshift(merged);
      saveSessions(sessions);
      if (makeCurrent) saveSession(merged);
    }

    function updateCurrentSession(fields) {
      if (!chatId) return;
      const current = loadSession() || { chatId };
      upsertSession({ ...current, ...fields, chatId }, true);
    }

    function shortSessionId(id) {
      const value = String(id || "");
      return value.length > 12 ? value.slice(0, 8) + "…" + value.slice(-4) : value;
    }

    function getUserKey() {
      try {
        let key = localStorage.getItem("maanwin_chat_user_key");
        if (!key) {
          key = "user_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
          localStorage.setItem("maanwin_chat_user_key", key);
        }
        return key;
      } catch {
        return "user_" + Math.random().toString(36).slice(2, 11);
      }
    }

    function fmtSessionDate(ts) {
      const d = new Date(ts || Date.now());
      const sameDay = d.toDateString() === new Date().toDateString();
      if (sameDay) return "Today, " + fmtTime(ts);
      return fmtDate(ts) + ", " + fmtTime(ts);
    }

    function mergeSessions(localSessions, serverSessions) {
      const map = new Map();
      localSessions.forEach((session) => map.set(session.chatId, { ...session }));
      serverSessions.forEach((session) => {
        if (!session || !session.chatId) return;
        const local = map.get(session.chatId) || {};
        map.set(session.chatId, {
          ...local,
          chatId: session.chatId,
          userName: session.userName || local.userName || "Guest",
          problem: session.problem || local.problem || "Other Problem",
          userKey: session.userKey || local.userKey || getUserKey(),
          sessionNo: Number(session.sessionNo) || local.sessionNo || 0,
          createdAt: session.createdAt || local.createdAt || Date.now(),
          lastAt: session.lastAt || local.lastAt || session.createdAt || Date.now(),
          lastMessage: session.lastMessage || local.lastMessage || "",
          status: session.status || local.status || "open",
        });
      });

      const used = new Set();
      let nextNo = 1;
      return Array.from(map.values())
        .sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0))
        .map((session) => {
          let number = Number(session.sessionNo) || 0;
          if (!number || used.has(number)) {
            while (used.has(nextNo)) nextNo += 1;
            number = nextNo;
          }
          used.add(number);
          return { ...session, sessionNo: number };
        })
        .sort(
          (a, b) => Number(b.lastAt || b.createdAt || 0) - Number(a.lastAt || a.createdAt || 0)
        );
    }

    function renderChatHistory() {
      if (!chatHistory || !chatHistoryList) return;
      const sessions = mergeSessions(loadSessions(), remoteSessions);
      saveSessions(sessions);
      chatHistory.hidden = sessions.length === 0;
      if (historyCount) {
        historyCount.textContent = sessions.length
          ? sessions.length + (sessions.length === 1 ? " session" : " sessions")
          : "";
      }
      chatHistoryList.innerHTML = "";

      sessions.forEach((session) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "history-item" + (session.chatId === chatId ? " active" : "");
        button.dataset.chatId = session.chatId;
        button.dataset.sessionNo = session.sessionNo || "";
        button.setAttribute(
          "aria-label",
          "Continue session " +
            (session.sessionNo || "") +
            " with " +
            (session.userName || "Guest") +
            ", " +
            (session.problem || "Support")
        );
        button.innerHTML =
          '<span class="history-avatar">' +
          esc((session.userName || "U").trim().charAt(0).toUpperCase() || "U") +
          "</span>" +
          '<span class="history-body">' +
          '<span class="history-top"><b>' +
          esc(session.userName || "Guest") +
          "</b><time>" +
          esc(fmtSessionDate(session.lastAt || session.createdAt)) +
          "</time></span>" +
          '<span class="history-problem ' +
          (session.status === "closed" ? "closed" : "open") +
          '">' +
          esc(session.problem || "Support") +
          " · " +
          (session.status === "closed" ? "Closed" : "Open") +
          "</span>" +
          '<span class="history-last">' +
          esc(session.lastMessage || "Tap to continue this chat") +
          "</span>" +
          '<span class="history-id">Session #' +
          esc(session.sessionNo || "-") +
          " · ID " +
          esc(shortSessionId(session.chatId)) +
          "</span>" +
          "</span>";
        button.addEventListener("click", () => resumeChat(session.chatId));
        chatHistoryList.appendChild(button);
      });
    }

    function resumeChat(id) {
      const session = loadSessions().find((item) => item.chatId === id);
      if (!session || !api) return;
      const resumed = {
        ...session,
        status: "open",
        lastAt: Date.now(),
      };
      saveSession(resumed);
      upsertSession(resumed, true);
      chatSession = resumed;
      chatId = resumed.chatId;
      startModal.hidden = true;
      connect(resumed);
      renderChatHistory();
      // Closed session dobara open ho jaye, purane messages waisi ke waisे rahen.
      api
        .startChat(chatId, {
          userName: resumed.userName || "Guest",
          problem: resumed.problem || "Other Problem",
          createdAt: resumed.createdAt || Date.now(),
          lastAt: Date.now(),
          userKey: resumed.userKey || getUserKey(),
          sessionNo: resumed.sessionNo || 1,
          sessionId: resumed.chatId,
        })
        .then(() => {
          updateCurrentSession({ status: "open", lastAt: Date.now() });
          renderChatHistory();
        })
        .catch(() => {});
      showToast("Previous chat opened", "ok");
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
      const saved = String((data && data.chatLogoUrl) || "").trim();
      const logoUrl = saved && !/^(javascript|data):/i.test(saved) ? saved : DEFAULT_LOGO;
      // Chat header aur start popup dono me admin dwara set logo dikhe.
      ["adminLogo", "startLogo"].forEach((id) => {
        const img = document.getElementById(id);
        if (!img) return;
        img.onerror = () => {
          img.onerror = null;
          img.src = DEFAULT_LOGO;
        };
        img.src = logoUrl;
      });
    }
    
    function paintThread(t) {
      thread = t;
      const online = adminOnlineState;
      const pres = document.getElementById("presenceText");
      pres.innerHTML = '<span class="dot' + (online ? " on" : "") + '"></span>' + (online ? "Online" : "Offline");
    
      if (t && t.userName) {
        chatSession = {
          ...(chatSession || {}),
          userName: t.userName,
          problem: t.problem || "",
          status: t.status || "open",
        };
        chatMeta.hidden = false;
        chatUserLabel.textContent = t.userName;
        chatProblemLabel.textContent = t.problem || "Support";
        if (t.problem) chatProblemLabel.hidden = false;
        updateCurrentSession({
          userName: t.userName,
          problem: t.problem || "",
          status: t.status || "open",
          lastAt: t.lastAt || Date.now(),
          lastMessage: t.lastMessage || (chatSession && chatSession.lastMessage) || "",
        });
        if (startModal && !startModal.hidden) renderChatHistory();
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
      // Har nayi Live Chat entry ek alag session hoti hai. Purani session
      // history me rehti hai aur wahan se dobara open ki ja sakti hai.
      const existing = loadSession();
      const continuingSame =
        existing &&
        existing.chatId &&
        existing.userName === userName &&
        existing.problem === problem &&
        existing.status !== "closed";
      const session = continuingSame
        ? { ...existing, userName, problem, status: "open", lastAt: Date.now() }
        : {
            chatId: newChatId(),
            userKey: getUserKey(),
            sessionNo: nextSessionNo(),
            userName,
            problem,
            status: "open",
            createdAt: Date.now(),
            lastAt: Date.now(),
          };

      saveSession(session);
      upsertSession(session, true);
      chatSession = session;
      chatId = session.chatId;

      return api
        .startChat(chatId, {
          userName: session.userName,
          problem: session.problem,
          createdAt: session.createdAt,
          lastAt: session.lastAt,
          userKey: session.userKey,
          sessionNo: session.sessionNo,
          sessionId: session.chatId,
        })
        .then(() => {
          connect(session);
          renderChatHistory();
          return continuingSame ? null : sendDetailsMessage(session);
        })
        .then(() => {
          if (!continuingSame) {
            updateCurrentSession({
              lastMessage: "Name: " + userName + " · " + problem,
              lastAt: Date.now(),
              status: "open",
            });
          }
          renderChatHistory();
        });
    }
    
    function initChat() {
      const session = loadSession();
    
      // Har Live Chat entry par pehle popup dikhao; purani details prefill ho jati hain.
      if (session && session.userName) {
        userNameInput.value = session.userName;
        if (session.problem) problemInput.value = session.problem;
      }

      renderChatHistory();
      startModal.hidden = false;
      userNameInput.focus();
    }
    
    function whenReady() {
      if (window.__userChat) {
        api = window.__userChat;
        api.watchSettings(applySettings);
        if (!sessionsUnsub && typeof api.watchUserSessions === "function") {
          sessionsUnsub = api.watchUserSessions(getUserKey(), (items) => {
            remoteSessions = items || [];
            if (startModal && !startModal.hidden) renderChatHistory();
          });
        }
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
      // Modal entry par koi active session nahi hota; agar chat khuli hai to
      // use bhi band karke hi home par jao.
      if (startModal.hidden && chatId) {
        leaveToHome();
        return;
      }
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
          updateCurrentSession({
            lastMessage: text,
            lastAt: Date.now(),
            status: "open",
          });
          renderChatHistory();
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
        updateCurrentSession({ lastMessage: "📷 Photo", lastAt: Date.now(), status: "open" });
        renderChatHistory();
        cancelReply();
        showToast("Photo sent", "ok");
      } catch (err) {
        showToast("Image failed: " + (err.message || err), "err");
      }
    });
    
    function closeCurrentSession() {
      if (!chatId) return Promise.resolve();
      const now = Date.now();
      updateCurrentSession({ status: "closed", lastAt: now });
      if (!api) return Promise.resolve();
      try {
        api.setTyping(chatId, "user", 0);
      } catch {}
      try {
        return Promise.resolve(api.closeChat(chatId)).catch(() => {});
      } catch {
        return Promise.resolve();
      }
    }

    function leaveToHome() {
      const closing = closeCurrentSession();
      Promise.race([closing, new Promise((resolve) => setTimeout(resolve, 700))]).finally(() => {
        window.location.href = "/";
      });
    }

    document.getElementById("backBtn").addEventListener("click", leaveToHome);
    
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
    try {
      if (sessionsUnsub) sessionsUnsub();
      if (messagesUnsub) messagesUnsub();
      if (threadUnsub) threadUnsub();
      if (presenceUnsub) presenceUnsub();
    } catch {}
    __tracked.forEach(([target, type, listener, options]) => {
      try { __nativeRemove.call(target, type, listener, options); } catch {}
    });
    __cleanups.forEach((fn) => { try { fn(); } catch {} });
  };
}
