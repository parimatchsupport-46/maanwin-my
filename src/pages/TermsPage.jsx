import { useEffect } from "react";
import { mountTerms } from "../runtime/TermsRuntime";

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
      <a className="menu-item active" href="/terms/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path><path d="M9 13h6"></path><path d="M9 17h6"></path></svg><span>Terms & Conditions</span></a>
      <a className="menu-item" href="/about/index.html"><svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg><span>About Page</span></a>
    </nav>
  </div>

  <main className="container">
    <div className="page-head">
      <h1>Terms & Conditions</h1>
      <p>Please read these points carefully before sending a complaint on the maanwin Help Center.</p>
      <span className="updated">Last updated: 1 November 2026</span>
    </div>

    <section className="info-card">
      <h2><span className="num">1</span> About This Help Center</h2>
      <ul className="points">
        <li>This website is made only for taking complaints related to deposit, withdrawal and account problems, and for showing their status.</li>
        <li>By sending a complaint here, you agree to these terms.</li>
        <li>Sending a complaint is completely free. No one from our team will ever ask you to pay money to fix your complaint.</li>
      </ul>
    </section>

    <section className="info-card">
      <h2><span className="num">2</span> Give Correct Details</h2>
      <ul className="points">
        <li>Enter your correct user name, registered mobile number, email ID and amount in the form.</li>
        <li>Upload a clear and original screenshot. Edited or blurry screenshots slow down verification.</li>
        <li>Wrong, incomplete or mismatched details can delay your complaint or lead to rejection.</li>
        <li>Send only one complaint for one problem. Sending the same complaint again and again does not make it faster.</li>
      </ul>
    </section>

    <section className="info-card">
      <h2><span className="num">3</span> Deposit Complaints</h2>
      <ul className="points">
        <li>Your balance is added only after your payment is verified in our records.</li>
        <li>Your payment screenshot should clearly show the amount, date and time, and the success status.</li>
        <li>If a payment has failed or is stuck at your bank or payment app, their refund and settlement time may also apply.</li>
      </ul>
    </section>

    <section className="info-card">
      <h2><span className="num">4</span> Withdrawal Complaints</h2>
      <ul className="points">
        <li>Withdrawal requests are completed only after the account and request checks are passed.</li>
        <li>Wrong bank or UPI details in your game account can cause your withdrawal to fail or get delayed.</li>
        <li>Some delays can also happen from the bank or payment provider side, which are not in our control.</li>
      </ul>
    </section>

    <section className="info-card highlight">
      <h2><span className="num">5</span> Account Safety</h2>
      <ul className="points">
        <li>Send a complaint only for your own account. Never submit another person's details.</li>
        <li>The game password in the form is used only by the support team to check your complaint.</li>
        <li>Never share your OTP, UPI PIN, bank password or card CVV/PIN with anyone. Our team will never ask for these.</li>
        <li>If any person asks you for money in our name to resolve a complaint, do not pay and inform us on Live Chat.</li>
      </ul>
    </section>

    <section className="info-card">
      <h2><span className="num">6</span> Status And Timing</h2>
      <ul className="points">
        <li><strong>Pending</strong> means your complaint is received and is being checked. <strong>Successful</strong> means it is resolved and completed.</li>
        <li>You can see the status of all your complaints anytime on the All Complaints page.</li>
        <li>We try to resolve most complaints within 30 minutes, but some cases need extra verification and can take more time.</li>
      </ul>
    </section>

    <section className="info-card">
      <h2><span className="num">7</span> Fake Complaints And Misuse</h2>
      <ul className="points">
        <li>Complaints with fake screenshots, fake payments or false details will be rejected.</li>
        <li>Repeated misuse of this page can lead to action on the game account as per the game rules.</li>
      </ul>
    </section>

    <section className="info-card">
      <h2><span className="num">8</span> Live Chat And Other Points</h2>
      <ul className="points">
        <li>The Live Chat button opens our built-in support chat. Enter your user name and problem there, and our support team will reply in the same conversation.</li>
        <li>Use this website only if online gaming is allowed for you as per your age and the laws of your area.</li>
        <li>These terms can be updated at any time. The new terms will apply from the time they are shown on this page.</li>
      </ul>
    </section>

    <section className="info-card highlight">
      <p className="info-text">By clicking <strong>Send Complain</strong> on any complaint form, you confirm that the details given by you are correct to the best of your knowledge.</p>
    </section>

    <div className="quick-links">
      <a className="btn-link" href="/index.html">Go to Home Page</a>
      <a className="btn-link secondary" href="/mailbox/index.html">View All Complaints</a>
    </div>
  </main>
</>
);

export default function TermsPage() {
  useEffect(() => {
    const cleanup = mountTerms();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return markup;
}
