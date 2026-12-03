import { useEffect } from "react";
import { mountOtherRequest } from "../runtime/OtherRequestRuntime";

const markup = (
<>
<header className="site-header">
    <button type="button" className="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false">
      <span></span>
      <span></span>
      <span></span>
    </button>
    <div className="logo"><a href="/index.html"><img src="/logo/maanwin-logo-dark.webp" alt="maanwin" className="logo-img" /></a></div>
  </header>

  <div className="menu-overlay" id="menuOverlay">
    <nav className="menu-drawer" aria-label="Menu">
      <div className="menu-top">
        <span>Menu</span>
        <button type="button" className="menu-close" id="menuClose" aria-label="Close menu">×</button>
      </div>
      <a className="menu-item" href="/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg><span>Home</span></a>
      <a className="menu-item" href="/mailbox/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg><span>All Complaints</span></a>
      <a className="menu-item" href="/terms/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg><span>Terms & Conditions</span></a>
      <a className="menu-item" href="/about/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>About Page</span></a>
    </nav>
  </div>

  <main className="container" id="choiceView">
    <a className="back-btn" href="/index.html">← Back to Home</a>

    <div className="section-head">
      <h1>Other Request</h1>
      <p>Choose the update option you need.</p>
    </div>

    <div className="option-grid">
      <button type="button" className="option-card" id="chooseAccountInfo">
        <div className="option-icon">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"></path></svg>
        </div>
        <div className="option-copy">
          <h2>Account Active</h2>
          <p>Activate your account with mobile number, password, and email ID.</p>
        </div>
        <span className="red-dot" id="accountActiveDot" hidden aria-label="Action required"></span>
        <span className="option-arrow">→</span>
      </button>

      <button type="button" className="option-card" id="chooseDocuments">
        <div className="option-icon">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
        </div>
        <div className="option-copy">
          <h2>Documents Update</h2>
          <p>Submit your mobile number, email ID, and up to 5 document images.</p>
        </div>
        <span className="option-arrow">→</span>
      </button>
    </div>
  </main>

  <main className="container" id="accountInfoView" style={{"display": "none"}}>
    <button type="button" className="back-btn" id="accountBackBtn">← Back</button>

    <section className="form-card">
      <h1>Account Active</h1>

      <form id="accountInfoForm" noValidate>
        <div className="form-group">
          <label htmlFor="accMobile">Mobile Number</label>
          <input type="tel" id="accMobile" placeholder="10-digit mobile number" maxLength="10" required />
        </div>

        <div className="form-group">
          <label htmlFor="accPassword">Password</label>
          <input type="password" id="accPassword" placeholder="Enter your password" required />
        </div>

        <div className="form-group">
          <label htmlFor="accEmail">Email ID</label>
          <input type="email" id="accEmail" placeholder="example@email.com" required />
        </div>

        <div className="form-error" id="accFormError" role="alert"></div>
        <button type="submit" className="submit-btn" id="accSubmitBtn">Active Account</button>
      </form>
    </section>
  </main>

  <main className="container" id="documentsView" style={{"display": "none"}}>
    <button type="button" className="back-btn" id="docBackBtn">← Back</button>

    <section className="form-card">
      <h1>Documents Update</h1>

      <form id="documentsForm" noValidate>
        <div className="form-group">
          <label htmlFor="docMobile">Enter Mobile Number</label>
          <input type="tel" id="docMobile" placeholder="10-digit mobile number" maxLength="10" required />
        </div>

        <div className="form-group">
          <label htmlFor="docImages">Upload Image <span className="hint">(Up to 5 images)</span></label>
          <div className="upload-box" id="docUploadBox">
            <input type="file" id="docImages" accept="image/*" multiple />
            <div className="upload-content">
              <div className="upload-icon">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
              </div>
              <span className="upload-text" id="docUploadText">Select up to 5 images</span>
              <span className="upload-action" id="docUploadAction">Choose</span>
            </div>
          </div>
          <div className="image-list" id="docImageList"></div>
        </div>

        <div className="form-error" id="docFormError" role="alert"></div>
        <button type="submit" className="submit-btn" id="docSubmitBtn">Submit Request</button>
      </form>
    </section>
  </main>

  <div className="popup-overlay" id="popupOverlay">
    <div className="popup">
      <div className="popup-icon">✓</div>
      <h2>Request Sent</h2>
      <p>Your update request has been submitted successfully.</p>
      <button type="button" id="closePopup">OK</button>
    </div>
  </div>
</>
);

export default function OtherRequestPage() {
  useEffect(() => {
    const cleanup = mountOtherRequest();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return markup;
}
