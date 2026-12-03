import { useEffect } from "react";
import { mountMailbox } from "../runtime/MailboxRuntime";

const markup = (
<>
<header className="header">
    <div className="header-inner">
      <img src="/logo/maanwin-logo-dark.webp" alt="Logo" className="logo" />
      <span className="brand">COMPLAIN PAGE</span>
    </div>

    <button type="button" className="menu-btn" id="menuBtn" aria-label="Open menu" title="Menu" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
    </button>
  </header>

  <div className="menu-overlay" id="menuOverlay">
    <nav className="menu-panel" aria-label="Main menu">
      <div className="menu-head">
        <span>Menu</span>
        <button type="button" className="menu-x" id="menuClose" aria-label="Close menu">×</button>
      </div>
      <a className="menu-item" href="/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"></path><path d="M5 9.5V21h14V9.5"></path><path d="M9.5 21v-6h5v6"></path></svg><span>Home Page</span></a>
      <a className="menu-item active" href="/mailbox/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg><span>All Complaints</span></a>
      <a className="menu-item" href="/terms/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path><path d="M9 13h6"></path><path d="M9 17h6"></path></svg><span>Terms & Conditions</span></a>
      <a className="menu-item" href="/about/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg><span>About Page</span></a>
    </nav>
  </div>

  <main className="container" id="mailboxView">
    <div className="card">
      <div className="mailbox-head">
        <h1 className="title">All Complaints</h1>
        <p className="mailbox-sub">Your sent complaints</p>
      </div>

      <div id="complaintList"></div>

      <button type="button" className="back-btn" id="backBtn">← Back to Home</button>
    </div>
  </main>

  <div className="img-overlay" id="imgOverlay">
    <div className="img-modal">
      <button type="button" className="img-close" id="imgClose" aria-label="Close image">×</button>
      <img id="imgView" alt="Payment screenshot" />
    </div>
  </div>

  <div className="toast" id="toast" role="status" aria-live="polite"></div>
</>
);

export default function MailboxPage() {
  useEffect(() => {
    const cleanup = mountMailbox();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return markup;
}
