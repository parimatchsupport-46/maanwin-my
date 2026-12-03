import "../styles/home.css";
import { initHomeFirebase } from "../firebase/homeFirebase.js";
import { initVisitorTracker } from "../firebase/visitorTracker.js";

// Auto-ported from home.js; runs inside React page effect.
export function mountHome() {
  const __cleanups = [];
  const __nativeAdd = EventTarget.prototype.addEventListener;
  const __nativeRemove = EventTarget.prototype.removeEventListener;
  const __tracked = [];
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    __tracked.push([this, type, listener, options]);
    return __nativeAdd.call(this, type, listener, options);
  };
  try {
    const PAGE_PREFIX = "";
    
    const toastEl = document.getElementById("toast");
    let toastTimer = null;
    
    function showToast(message) {
      toastEl.textContent = message;
      toastEl.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
    }
    
    let settingsData = null;
    
    function applySettings(data) {
      settingsData = data || {};
    }
    
    function startSettingsWatch(tries) {
      const n = tries || 0;
    
      if (typeof window.__watchSettings === "function") {
        window.__watchSettings(applySettings);
        return;
      }
    
      if (n < 60) setTimeout(() => startSettingsWatch(n + 1), 500);
    }
    
    function openLiveChat() {
      // Built-in live chat page par le jao jahan name/problem popup khulega.
      window.location.href = "/chat/";
    }
    
    // Menu: button header ke right side me hai, menu left side se khulta hai.
    const menuBtn = document.getElementById("menuBtn");
    const menuOverlay = document.getElementById("menuOverlay");
    
    function openMenu() {
      menuOverlay.classList.add("show");
      menuBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    
    function closeMenu() {
      menuOverlay.classList.remove("show");
      menuBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
    
    menuBtn.addEventListener("click", openMenu);
    document.getElementById("menuClose").addEventListener("click", closeMenu);
    
    menuOverlay.addEventListener("click", (e) => {
      if (e.target === menuOverlay) closeMenu();
    });
    
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
    
    document.querySelectorAll("[data-live-chat]").forEach((btn) => {
      btn.addEventListener("click", openLiveChat);
    });
    
    startSettingsWatch();
    
    // Har card par tap karne se sirf usi problem ka page khulega.
    const HELP_PAGES = {
      deposit: "deposit/index.html",
      withdrawal: "withdrawal/index.html",
      account: "account/index.html",
      "other-request": "other-request/index.html",
    };
    
    document.getElementById("homeView").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-help]");
      if (!btn) return;
    
      if (btn.dataset.help === "livechat") {
        openLiveChat();
      } else {
        window.location.href = HELP_PAGES[btn.dataset.help];
      }
    });
    
    // ---------- Account Active / Inactive Indicator ----------
    const accountStatusDot = document.getElementById("accountStatusDot");
    const accountStatusText = document.getElementById("accountStatusText");
    const activateBanner = document.getElementById("activateBanner");
    const otherRequestDot = document.getElementById("otherRequestDot");
    
    function applyAccountStatus(status) {
      const isActive = status === "active";
      if (accountStatusDot) {
        accountStatusDot.classList.toggle("active", isActive);
        accountStatusDot.classList.toggle("inactive", !isActive);
      }
      if (accountStatusText) {
        accountStatusText.textContent = isActive ? "Account Active" : "Account Inactive";
      }
      if (activateBanner) {
        activateBanner.hidden = isActive;
      }
      if (otherRequestDot) {
        otherRequestDot.hidden = isActive;
      }
    }
    
    const savedAccountStatus = localStorage.getItem("maanwinAccountStatus") === "active" ? "active" : "inactive";
    applyAccountStatus(savedAccountStatus);
    
    function startAccountStatusWatch() {
      const docId = localStorage.getItem("maanwinAccountId");
      if (!docId) return;
      if (window.__watchAccountStatus) {
        window.__watchAccountStatus(docId, (status) => {
          localStorage.setItem("maanwinAccountStatus", status);
          applyAccountStatus(status);
        });
      } else {
        setTimeout(startAccountStatusWatch, 200);
      }
    }
    startAccountStatusWatch();
  initHomeFirebase();
  initVisitorTracker();
  } catch (err) {
    console.error("Home mount failed:", err);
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
