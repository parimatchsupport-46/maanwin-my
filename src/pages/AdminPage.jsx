import { useEffect } from "react";
import { mountAdmin } from "../runtime/AdminRuntime";

const markup = (
<>
<header className="header">
    <div className="header-inner">
      <img src="/logo/maanwin-logo-dark.webp" alt="Logo" className="logo" />
      <span className="brand">COMPLAIN PAGE<small>Admin Panel</small></span>
      <div className="header-actions">
        <button type="button" className="install-btn js-admin-install" id="installAdminHeaderBtn" title="Install Admin App" aria-label="Install Admin App" hidden>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path><path d="M12 15V3"></path></svg>
          <span>Install</span>
        </button>
        <button type="button" className="menu-btn" id="menuBtn" title="Menu" aria-label="Open menu" aria-expanded="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
      </div>
    </div>
  </header>

  <div className="menu-overlay" id="menuOverlay" hidden>
    <nav className="menu-panel" aria-label="Main menu">
      <div className="menu-head">
        <span>Menu</span>
        <button type="button" className="menu-x" id="menuClose" aria-label="Close menu">×</button>
      </div>

      <button type="button" className="menu-item" data-page="home">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"></path><path d="M5 9.5V21h14V9.5"></path><path d="M9.5 21v-6h5v6"></path></svg>
        <span>Dashboard</span>
      </button>

      <button type="button" className="menu-item" data-page="chats">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"></path></svg>
        <span>Chat Manager</span>
      </button>

      <button type="button" className="menu-item" data-page="visitors">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"></path><circle cx="10" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
        <span>Visitors</span>
      </button>

      <button type="button" className="menu-item" data-page="updates">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
        <span>Update</span>
      </button>

      <button type="button" className="menu-item" data-page="settings">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.33.43.57.79.66H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"></path></svg>
        <span>Settings</span>
      </button>

      <a className="menu-item menu-link" href="/index.html" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path></svg>
        <span>Open User Website</span>
      </a>

      <button type="button" className="menu-item js-admin-install" id="installAdminMenuBtn" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path><path d="M12 15V3"></path></svg>
        <span>Install Admin App</span>
      </button>
    </nav>
  </div>

  <main className="container" id="listView">
    <section className="page-intro" aria-labelledby="dashboardTitle">
      <p className="eyebrow">maanwin Support</p>
      <h1 id="dashboardTitle">Admin Dashboard</h1>
      <p>Review complaints received from the Deposit, Withdrawal and Account pages.</p>
    </section>

    <div className="stats" aria-label="Complaint summary">
      <div className="stat-card">
        <span className="stat-label">Total Complaints</span>
        <span className="stat-num" id="totalCount">0</span>
      </div>
      <div className="stat-card">
        <span className="stat-label">Today Complaints</span>
        <span className="stat-num" id="todayCount">0</span>
      </div>
      <div className="stat-card stat-pending">
        <span className="stat-label">Pending</span>
        <span className="stat-num" id="pendingCount">0</span>
      </div>
      <div className="stat-card stat-successful">
        <span className="stat-label">Successful</span>
        <span className="stat-num" id="successfulCount">0</span>
      </div>
    </div>

    <div className="card">
      <div className="list-head">
        <div>
          <h2>All Complaints</h2>
          <p className="list-sub" id="resultSummary">Loading complaints...</p>
        </div>
      </div>

      <div className="complaint-tools">
        <label className="search-box" htmlFor="complaintSearch">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m21 21-4.3-4.3"></path></svg>
          <input type="search" id="complaintSearch" placeholder="Search name, mobile or email" autoComplete="off" />
        </label>

        <label className="filter-field" htmlFor="statusFilter">
          <span>Status</span>
          <select id="statusFilter">
            <option value="all">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Successful">Successful</option>
          </select>
        </label>
      </div>

      <div className="problem-filters" aria-label="Filter complaints by problem">
        <button type="button" className="filter-chip active" data-problem-filter="all">All Problems <span id="countAllProblems">0</span></button>
        <button type="button" className="filter-chip" data-problem-filter="deposit">Deposit <span id="countDeposit">0</span></button>
        <button type="button" className="filter-chip" data-problem-filter="withdrawal">Withdrawal <span id="countWithdrawal">0</span></button>
        <button type="button" className="filter-chip" data-problem-filter="account">Account <span id="countAccount">0</span></button>
      </div>

      <div id="errorBox"></div>
      <div id="complaintList"><p className="loading">Loading complaints...</p></div>
    </div>
  </main>

  <main className="container" id="detailView" style={{"display": "none"}}>
    <div className="card">
      <div id="detailContent"></div>
      <button type="button" className="back-btn" id="backBtn">← All Complaints</button>
    </div>
  </main>

  <main className="container" id="visitorsView" style={{"display": "none"}}>
    <section className="page-intro" aria-labelledby="visitorsTitle">
      <p className="eyebrow">Website Activity</p>
      <h1 id="visitorsTitle">Visitors</h1>
      <p>All website users, whether they sent a complaint or only visited the user panel.</p>
    </section>

    <div className="stats" aria-label="Visitor summary">
      <div className="stat-card">
        <span className="stat-label">Total Visitors</span>
        <span className="stat-num" id="visitorTotalCount">0</span>
      </div>
      <div className="stat-card stat-successful">
        <span className="stat-label">With Complaint</span>
        <span className="stat-num" id="visitorComplaintCount">0</span>
      </div>
      <div className="stat-card stat-pending">
        <span className="stat-label">Without Complaint</span>
        <span className="stat-num" id="visitorNoComplaintCount">0</span>
      </div>
      <div className="stat-card stat-successful">
        <span className="stat-label">Online Now</span>
        <span className="stat-num" id="visitorOnlineCount">0</span>
      </div>
    </div>

    <div className="card">
      <div className="list-head">
        <div>
          <h2>All Visitors</h2>
          <p className="list-sub" id="visitorResultSummary">Loading visitors...</p>
        </div>
      </div>

      <div className="visitor-tools">
        <label className="search-box" htmlFor="visitorSearch">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m21 21-4.3-4.3"></path></svg>
          <input type="search" id="visitorSearch" placeholder="Search name, mobile, email, device or page" autoComplete="off" />
        </label>
      </div>

      <div className="problem-filters" aria-label="Filter visitors by complaint status">
        <button type="button" className="filter-chip active" data-visitor-filter="all">All Visitors <span id="countAllVisitors">0</span></button>
        <button type="button" className="filter-chip" data-visitor-filter="complaint">With Complaint <span id="countComplaintVisitors">0</span></button>
        <button type="button" className="filter-chip" data-visitor-filter="no-complaint">Without Complaint <span id="countNoComplaintVisitors">0</span></button>
      </div>

      <div className="inline-error" id="visitorsError" role="alert"></div>
      <div id="visitorsList"><p className="loading">Loading visitors...</p></div>
    </div>
  </main>

  <main className="container" id="visitorDetailView" style={{"display": "none"}}>
    <div className="card">
      <div id="visitorDetailContent"></div>
      <button type="button" className="back-btn" id="visitorBackBtn">← Visitors</button>
    </div>
  </main>

  <main className="container" id="settingsView" style={{"display": "none"}}>
    <div className="card">
      <div className="list-head">
        <h2>Settings</h2>
      </div>

      <div className="inline-error" id="settingsError" role="alert"></div>

      <form id="settingsForm" noValidate>
        <p className="field-group">User Panel Live Chat</p>

        <label className="field" htmlFor="setChatUrl">
          <span>Live Chat URL</span>
          <input type="url" id="setChatUrl" placeholder="https://t.me/your_username" autoComplete="off" />
          <small>Ab Live Chat built-in chat page (chat/index.html) par khulta hai. Yeh URL optional fallback/external link ke liye save rehta hai. Chat logo Chat Manager me set karein.</small>
          <small className="setting-status" id="chatUrlStatus">Live Chat link is not configured.</small>
        </label>

        <p className="field-group">Chat Appearance</p>

        <div className="chat-settings-card">
          <div className="list-head">
            <div>
              <h2>Chat Logo</h2>
              <p className="list-sub">Yeh logo user chat header aur Live Chat popup dono me dikhega.</p>
            </div>
          </div>

          <div className="inline-error" id="chatSettingsError" role="alert"></div>

          <label className="field" htmlFor="setChatLogoUrl">
            <span>Support Logo URL</span>
            <input type="url" id="setChatLogoUrl" placeholder="https://example.com/logo.png" autoComplete="off" />
            <small>Chat Manager se settings alag kar di gayi hain: logo sirf yahan Settings page se badlega.</small>
          </label>

          <div className="chat-logo-preview">
            <span>Preview</span>
            <div className="chat-logo-box"><img id="chatLogoPreview" src="/logo/maanwin-logo-dark.webp" alt="Chat logo preview" /></div>
          </div>

          <div className="settings-actions">
            <button type="button" className="btn btn-blue" id="saveChatSettingsBtn">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Save Chat Settings
            </button>
            <a className="btn btn-secondary" href="/chat/index.html" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path></svg>
              Open User Chat
            </a>
          </div>
        </div>

        <p className="field-group">Complaint Telegram Alerts</p>

        <label className="field" htmlFor="setToken">
          <span>Telegram Bot Token</span>
          <input type="text" id="setToken" placeholder="123456789:AAH..." autoComplete="off" />
          <small>@BotFather se mila hua token. Har naye complaint par isi se alert bhejega.</small>
        </label>

        <label className="field" htmlFor="setChatId">
          <span>Telegram Chat ID</span>
          <input type="text" id="setChatId" placeholder="-100123456789" autoComplete="off" />
          <small>Group ka chat id (negative number) ya aapka personal user id.</small>
        </label>

        <p className="field-group">Live Chat Telegram Alerts</p>

        <label className="field" htmlFor="setChatToken">
          <span>Chat Bot Token</span>
          <input type="text" id="setChatToken" placeholder="987654321:AAH..." autoComplete="off" />
          <small>Chat ke liye alag bot banao. Har chat message (user + admin) isi se Telegram par jayega.</small>
        </label>

        <label className="field" htmlFor="setChatChatId">
          <span>Chat Bot Chat ID</span>
          <input type="text" id="setChatChatId" placeholder="-100123456789" autoComplete="off" />
          <small>Chat alerts wale bot ka group id ya personal id. Khali chhodoge to chat alert band ho jayega.</small>
        </label>

        <div className="settings-actions">
          <button type="submit" className="btn btn-blue" id="saveSettingsBtn">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Save Settings
          </button>
          <button type="button" className="btn btn-secondary" id="testChatUrlBtn">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path></svg>
            Test Live Chat Link
          </button>
        </div>
      </form>
    </div>

    <button type="button" className="back-btn" id="settingsBackBtn">← All Complaints</button>
  </main>

  <main className="container" id="updatesView" style={{"display": "none"}}>
    <div className="card">
      <div className="list-head">
        <div>
          <h2>Update Requests</h2>
          <p className="list-sub" id="updatesSummary">Loading update requests...</p>
        </div>
      </div>

      <div className="filter-bar">
        <button type="button" className="filter-chip active" data-update-filter="all">All</button>
        <button type="button" className="filter-chip" data-update-filter="Account Active">Account Active</button>
        <button type="button" className="filter-chip" data-update-filter="Documents Update">Documents</button>
      </div>

      <div className="inline-error" id="updatesError" role="alert"></div>
      <div id="updatesList"><p className="loading">Loading update requests...</p></div>
    </div>

    <button type="button" className="back-btn" id="updatesBackBtn">← All Complaints</button>
  </main>

  <main className="container" id="updateDetailView" style={{"display": "none"}}>
    <button type="button" className="back-btn" id="updateDetailBackBtn">← Update Requests</button>
    <div id="updateDetailContent"></div>
  </main>

  <main className="container" id="chatsView" style={{"display": "none"}}>
    <div className="card">
      <div className="list-head">
        <div>
          <h2>Chat Manager</h2>
          <p className="list-sub" id="chatsSummary">Loading conversations...</p>
        </div>
      </div>

      <div className="inline-error" id="chatsError" role="alert"></div>

      <div className="problem-filters" aria-label="Filter chat sessions">
        <button type="button" className="filter-chip active" data-chat-filter="all">All Sessions <span id="chatCountAll">0</span></button>
        <button type="button" className="filter-chip" data-chat-filter="open">Open <span id="chatCountOpen">0</span></button>
        <button type="button" className="filter-chip" data-chat-filter="closed">Closed <span id="chatCountClosed">0</span></button>
      </div>

      <p className="list-sub chat-session-help">Har row ek alag chat session hai. Session number aur ID se user ki nayi/purani chat pehchanein.</p>
      <div id="chatsList"><p className="loading">Loading chats...</p></div>
    </div>

    <button type="button" className="back-btn" id="chatsBackBtn">← All Complaints</button>
  </main>

  <main className="container" id="chatDetailView" style={{"display": "none"}}>
    <div className="card">
      <div id="chatDetailContent"></div>

      <div className="detail-actions">
        <button type="button" className="btn btn-blue" id="chatOpenRoomBtn">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"></path></svg>
          Open Chat
        </button>
      </div>
    </div>

    <button type="button" className="back-btn" id="chatDetailBackBtn">← Live Chats</button>
  </main>

  <main className="container" id="chatRoomView" style={{"display": "none"}}>
    <div className="card">
      <div className="room-head">
        <div className="room-title">
          <b id="roomName">Chat</b>
          <span id="roomMeta"></span>
        </div>
        <div className="room-head-actions">
          <button type="button" className="btn btn-secondary btn-small" id="roomStatusBtn">Close Chat</button>
          <button type="button" className="back-btn" id="roomCloseBtn">← Chats</button>
        </div>
      </div>

      <div className="room-msgs" id="roomMsgs"><p className="empty">Loading messages...</p></div>

      <div className="typing room-typing" id="roomTyping" hidden>
        <span></span><span></span><span></span>
        <em>User is typing</em>
      </div>

      <div className="room-reply" id="roomReplyBar" hidden>
        <div className="room-reply-info">
          <b>Replying to <span id="roomReplyAuthor">user</span></b>
          <span id="roomReplyPreview"></span>
        </div>
        <button type="button" id="roomReplyCancel" aria-label="Cancel reply">×</button>
      </div>

      <form className="room-composer" id="roomForm">
        <button type="button" className="icon-btn" id="roomImgBtn" title="Send image" aria-label="Send image">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><path d="m21 15-5-5L5 21"></path></svg>
        </button>
        <button type="button" className="icon-btn" id="roomFileBtn" title="Send file or PDF" aria-label="Send file or PDF">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path></svg>
        </button>
        <input type="text" id="roomInput" placeholder="Type a reply" autoComplete="off" maxLength="2000" />
        <button type="submit" className="btn btn-blue" id="roomSendBtn">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path></svg>
          Send
        </button>
      </form>

      <input type="file" id="roomImgInput" accept="image/*" hidden />
      <input type="file" id="roomFileInput" hidden />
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

export default function AdminPage() {
  useEffect(() => {
    const cleanup = mountAdmin();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return markup;
}
