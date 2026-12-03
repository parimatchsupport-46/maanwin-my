import { useEffect } from "react";
import { mountChat } from "../runtime/ChatRuntime";

const markup = (
<>
<header className="header">
    <div className="header-inner">
      <button type="button" className="back-btn" id="backBtn" aria-label="Go back">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="m12 19-7-7 7-7"></path></svg>
      </button>
      <div className="chat-peer">
        <div className="agent-logo"><img id="adminLogo" src="/logo/maanwin-logo-dark.webp" alt="Support" /></div>
        <div className="peer-meta">
          <b>maanwin Support</b>
          <span id="presenceText"><span className="dot"></span>Connecting...</span>
        </div>
      </div>
    </div>
  </header>

  <main className="chat-wrap">
    <div className="chat-card">
      <div className="chat-meta" id="chatMeta" hidden>
        <span id="chatUserLabel"></span>
        <span id="chatProblemLabel"></span>
      </div>
      <div className="chat-msgs" id="chatMsgs" aria-live="polite">
        <p className="empty">Start the conversation by sending a message.</p>
      </div>
      <div className="typing" id="typingIndicator" hidden>
        <span></span><span></span><span></span>
        <em>Support is typing</em>
      </div>
      <div className="reply-bar" id="replyBar" hidden>
        <div className="reply-info">
          <b>Replying to <span id="replyAuthor">message</span></b>
          <span id="replyPreview"></span>
        </div>
        <button type="button" id="replyCancel" aria-label="Cancel reply">×</button>
      </div>
      <form className="composer" id="chatForm">
        <button type="button" className="icon-btn" id="imageBtn" title="Send image" aria-label="Send image">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><path d="m21 15-5-5L5 21"></path></svg>
        </button>
        <input type="text" id="chatInput" placeholder="Type a message" autoComplete="off" maxLength="2000" />
        <button type="submit" className="send-btn" id="sendBtn">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path></svg>
          <span>Send</span>
        </button>
      </form>
      <input type="file" id="imageInput" accept="image/*" hidden />
    </div>
  </main>

  <div className="modal-overlay" id="startModal" role="dialog" aria-modal="true" aria-labelledby="startTitle">
    <div className="modal-card">
      <div className="modal-icon">
        <img id="startLogo" src="/logo/maanwin-logo-dark.webp" alt="Support logo" />
      </div>
      <h2 id="startTitle">Live Chat</h2>
      <p className="modal-sub">Tell us who you are and how we can help. Our support team will reply shortly.</p>
      <form id="startForm" noValidate>
        <label className="field" htmlFor="userNameInput">
          <span>Enter user name</span>
          <input type="text" id="userNameInput" placeholder="Your name" autoComplete="name" maxLength="60" />
        </label>
        <label className="field" htmlFor="problemInput">
          <span>Select problem</span>
          <select id="problemInput">
            <option value="">Choose a problem</option>
            <option value="Deposit Problem">Deposit Problem</option>
            <option value="Withdrawal Problem">Withdrawal Problem</option>
            <option value="Account Problem">Account Problem</option>
            <option value="Other Problem">Other Problem</option>
          </select>
        </label>
        <p className="modal-error" id="startError" role="alert"></p>
        <button type="submit" className="btn-primary" id="startChatBtn">Start Chat</button>
      </form>

      <div className="chat-history" id="chatHistory" hidden>
        <div className="history-head">
          <b>Your chat sessions</b>
          <span id="historyCount"></span>
        </div>
        <p className="history-note">Tap an old session to continue that conversation.</p>
        <div className="history-list" id="chatHistoryList"></div>
      </div>

      <button type="button" className="modal-close" id="startCancel" aria-label="Close">×</button>
    </div>
  </div>

  <div className="toast" id="toast" role="status" aria-live="polite"></div>

  <div className="img-overlay" id="imgOverlay">
    <button type="button" className="img-close" id="imgClose" aria-label="Close image">×</button>
    <img id="imgView" alt="Attachment preview" />
  </div>
</>
);

export default function ChatPage() {
  useEffect(() => {
    const cleanup = mountChat();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return markup;
}
