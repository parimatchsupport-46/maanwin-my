import "../styles/about.css";
import { initVisitorTracker } from "../firebase/visitorTracker.js";

// Auto-ported from about/about.js; runs inside React page effect.
export function mountAbout() {
  const __cleanups = [];
  const __nativeAdd = EventTarget.prototype.addEventListener;
  const __nativeRemove = EventTarget.prototype.removeEventListener;
  const __tracked = [];
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    __tracked.push([this, type, listener, options]);
    return __nativeAdd.call(this, type, listener, options);
  };
  try {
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
  initVisitorTracker();
  } catch (err) {
    console.error("About mount failed:", err);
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
