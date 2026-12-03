import { useEffect } from "react";
import { mountHome } from "../runtime/HomeRuntime";

const markup = (
<>
<div className="kx-opening">
    <div className="kx-loader" role="img" aria-label="maanwin loading">
      <div className="kx-logo" aria-hidden="true"></div>
    </div>
  </div>

  <header className="header">
    <div className="header-inner">
      <img src="/logo/maanwin-header.webp" alt="Logo" className="logo" />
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
      <a className="menu-item active" href="/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"></path><path d="M5 9.5V21h14V9.5"></path><path d="M9.5 21v-6h5v6"></path></svg><span>Home Page</span></a>
      <a className="menu-item" href="/mailbox/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg><span>All Complaints</span></a>
      <a className="menu-item" href="/terms/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path><path d="M9 13h6"></path><path d="M9 17h6"></path></svg><span>Terms & Conditions</span></a>
      <a className="menu-item" href="/about/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg><span>About Page</span></a>
    </nav>
  </div>

  <main className="container" id="homeView">
      <div className="account-status-bar" id="accountStatusBar">
        <span className="status-dot inactive" id="accountStatusDot"></span>
        <span id="accountStatusText">Account Inactive</span>
      </div>
      <div className="activate-banner" id="activateBanner" hidden>
        <span>Your account is inactive. Please activate your account.</span>
        <a href="/other-request/index.html" className="activate-banner-btn">Active Account</a>
      </div>
      <div className="home-banner">
        <img src="/banner/home-banner.webp" alt="maanwin Help Center - We're Here to Help" />
      </div>

      <div className="home-head">
        <h1 className="title">How Can We Help You?</h1>
      </div>

      <div className="home-grid">
        <div className="help-card">
          <div className="help-icon">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v10"></path><path d="m7 9 5 5 5-5"></path><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"></path></svg>
          </div>
          <h2 className="help-name">Deposit Problem</h2>
          <button type="button" className="help-btn" data-help="deposit">Get Help</button>
        </div>
        <div className="help-card">
          <div className="help-icon">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 14V4"></path><path d="m7 9 5-5 5 5"></path><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"></path></svg>
          </div>
          <h2 className="help-name">Withdrawal Problem</h2>
          <button type="button" className="help-btn" data-help="withdrawal">Get Help</button>
        </div>
        <div className="help-card">
          <div className="help-icon">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"></path></svg>
          </div>
          <h2 className="help-name">Account Problem</h2>
          <button type="button" className="help-btn" data-help="account">Get Help</button>
        </div>
        <div className="help-card">
          <div className="help-icon">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </div>
          <span className="red-dot" id="otherRequestDot" hidden aria-label="Action required"></span>
          <h2 className="help-name">Other Request</h2>
          <button type="button" className="help-btn" data-help="other-request">Get Help</button>
        </div>
        <div className="help-card">
          <div className="help-icon">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"></path></svg>
          </div>
          <h2 className="help-name">Live Chat</h2>
          <button type="button" className="help-btn" data-live-chat="">Get Help</button>
        </div>
      </div>
  </main>

  <div className="toast" id="toast" role="status" aria-live="polite"></div>
</>
);

export default function HomePage() {
  useEffect(() => {
    const cleanup = mountHome();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return markup;
}
