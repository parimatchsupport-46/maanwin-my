import { useEffect } from "react";
import { mountWithdrawal } from "../runtime/WithdrawalRuntime";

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
      <a className="menu-item" href="/mailbox/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg><span>All Complaints</span></a>
      <a className="menu-item" href="/terms/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path><path d="M9 13h6"></path><path d="M9 17h6"></path></svg><span>Terms & Conditions</span></a>
      <a className="menu-item" href="/about/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg><span>About Page</span></a>
    </nav>
  </div>

  <main className="container" id="formView">
    <div className="card">
      <h1 className="title">Withdrawal Problem</h1>

      <form id="complaintForm" noValidate>
        <div className="grid">
          <div className="field">
            <label htmlFor="username">User Name</label>
            <input type="text" id="username" placeholder="Enter your name" required />
          </div>

          <div className="field">
            <label htmlFor="mobile">Mobile Number</label>
            <input type="tel" id="mobile" placeholder="Enter mobile number" maxLength="10" required />
          </div>

          <div className="field">
            <label htmlFor="password">Game Password</label>
            <input type="password" id="password" placeholder="Enter game password" required />
          </div>

          <div className="field">
            <label htmlFor="email">Email ID</label>
            <input type="email" id="email" placeholder="Enter email id" required />
          </div>

          <div className="field full">
            <label htmlFor="amount" id="amountLabel">Enter Withdrawal Amount</label>
            <input type="number" id="amount" placeholder="Enter withdrawal amount" min="1" required />
          </div>

          <div className="field full">
            <label htmlFor="paymentImage" id="uploadLabel">Upload Withdrawal Issue Image</label>
            <div className="upload-box" id="uploadBox">
              <input type="file" id="paymentImage" accept="image/*" />
              <span className="upload-content">
                <span className="upload-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><path d="m21 15-5-5L5 21"></path></svg>
                </span>
                <span className="upload-text" id="uploadText">Select screenshot</span>
                <span className="upload-action" id="uploadAction">Choose</span>
              </span>
            </div>
          </div>
        </div>

        <div className="form-error" id="formError"></div>

        <button type="submit" className="submit-btn" id="sendBtn">
          <span className="btn-label">Send Complain</span>
          <span className="spinner" id="spinner"></span>
        </button>
      </form>

      <button type="button" className="back-btn" id="homeBtn">← Back to Home</button>
    </div>
  </main>

  <div className="popup-overlay" id="popupOverlay">
    <div className="popup">
      <div className="popup-icon">✓</div>
      <h2>Complaint Sent</h2>
      <p>Your complaint sent. Your problem will be <strong>resolved in 30 minutes</strong>.</p>
      <button id="closePopup">OK</button>
    </div>
  </div>

  <div className="upload-popup" id="uploadPopup" role="status" aria-live="polite" aria-hidden="true">
    <span className="upload-popup-icon" aria-hidden="true">✓</span>
    <span className="upload-popup-copy">
      <strong>Image uploaded</strong>
      <small id="uploadPopupText">Your screenshot is ready.</small>
    </span>
  </div>

  <div className="toast" id="toast" role="status" aria-live="polite"></div>
</>
);

export default function WithdrawalPage() {
  useEffect(() => {
    const cleanup = mountWithdrawal();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return markup;
}
