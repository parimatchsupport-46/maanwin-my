import "../styles/admin.css";
import { initAdminFirebase } from "../firebase/adminFirebase.js";
import { mountAdminPwa } from "./adminPwa.js";

// Auto-ported from admin/admin.js; runs inside React page effect.
export function mountAdmin() {
  const __cleanups = [];
  const __nativeAdd = EventTarget.prototype.addEventListener;
  const __nativeRemove = EventTarget.prototype.removeEventListener;
  const __tracked = [];
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    __tracked.push([this, type, listener, options]);
    return __nativeAdd.call(this, type, listener, options);
  };
  try {
    const AVATAR_DEFAULT =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'%3E%3Cpath d='M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4 0-9 2-9 5v1h18v-1c0-3-5-5-9-5Z'/%3E%3C/svg%3E";
    
    const listView = document.getElementById("listView");
    const detailView = document.getElementById("detailView");
    const settingsView = document.getElementById("settingsView");
    const visitorsView = document.getElementById("visitorsView");
    const visitorDetailView = document.getElementById("visitorDetailView");
    const complaintList = document.getElementById("complaintList");
    const detailContent = document.getElementById("detailContent");
    const visitorsList = document.getElementById("visitorsList");
    const visitorDetailContent = document.getElementById("visitorDetailContent");
    const errorBox = document.getElementById("errorBox");
    const imgOverlay = document.getElementById("imgOverlay");
    const imgView = document.getElementById("imgView");
    const settingsError = document.getElementById("settingsError");
    const setChatUrl = document.getElementById("setChatUrl");
    const setToken = document.getElementById("setToken");
    const setChatId = document.getElementById("setChatId");
    const setChatToken = document.getElementById("setChatToken");
    const setChatChatId = document.getElementById("setChatChatId");
    const setChatLogoUrl = document.getElementById("setChatLogoUrl");
    const complaintSearch = document.getElementById("complaintSearch");
    const statusFilter = document.getElementById("statusFilter");
    const resultSummary = document.getElementById("resultSummary");
    const chatUrlStatus = document.getElementById("chatUrlStatus");
    const visitorSearch = document.getElementById("visitorSearch");
    const visitorResultSummary = document.getElementById("visitorResultSummary");
    
    let docs = [];
    let visitorDocs = [];
    let complaintsLoaded = false;
    let chatsLoaded = false;
    let visitorsLoaded = false;
    let visitorsUnsub = null;
    let currentVisitorKey = null;
    let visitorTypeFilter = "all";
    let problemFilter = "all";
    let savedChatUrl = "";
    let currentId = null;
    let currentChatId = null;
    let roomUnsub = null;
    let chatsUnsub = null;
    let chatThreads = [];
    let presenceMap = {};
    let presenceUnsub = null;
    let roomThread = null;
    let currentChatDetailId = null;
    let statusSig = "";
    let chatStatusFilter = "all";
    let roomReplyTo = null;
    let roomTypingTimer = null;
    let roomLastTypingSent = 0;
    let roomThreadUnsub = null;
    const PRESENCE_WINDOW = 75000;
    
    const toastEl = document.getElementById("toast");
    let toastTimer = null;
    
    function showToast(message, type) {
      toastEl.textContent = message;
      toastEl.className = "toast show " + (type === "err" ? "err" : "ok");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
    }
    window.showToast = showToast;
    
    function avatarFallback(img) {
      if (img.dataset.stage !== "default") {
        img.dataset.stage = "default";
        img.src = "/admin/user-icons/user.png";
        return;
      }
      img.onerror = null;
      img.src = AVATAR_DEFAULT;
    }
    // Legacy markup uses inline onerror="avatarFallback(this)" which runs in
    // global scope; expose the handler exactly as the classic script did.
    window.avatarFallback = avatarFallback;
    
    function esc(value) {
      return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => {
        const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
        return map[ch];
      });
    }
    
    function ts(item) {
      if (typeof item.createdAt === "number") return item.createdAt;
      const parsed = Date.parse(item.date);
      return Number.isNaN(parsed) ? 0 : parsed;
    }
    
    function fmtDate(item) {
      const d = new Date(ts(item));
      if (!ts(item)) return esc(item.date || "-");
      return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
    }
    
    function fmtTime(item) {
      const d = new Date(ts(item));
      if (!ts(item)) return "";
      return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    }
    
    function fmtTimestamp(value) {
      const time = Number(value || 0);
      if (!time) return "-";
      const d = new Date(time);
      return (
        d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) +
        " · " +
        d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
      );
    }
    
    function isToday(item) {
      const d = new Date(ts(item));
      const now = new Date();
      return (
        ts(item) &&
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    }
    
    function problemType(problem) {
      if (/withdraw/i.test(problem || "")) return "withdrawal";
      if (/account/i.test(problem || "")) return "account";
      if (/deposit/i.test(problem || "")) return "deposit";
      return "other";
    }
    
    function problemLabel(problem) {
      const labels = {
        deposit: "Deposit Problem",
        withdrawal: "Withdrawal Problem",
        account: "Account Problem",
      };
      return labels[problemType(problem)] || problem || "Other Problem";
    }
    
    function problemTag(problem) {
      return `<span class="tag ${problemType(problem)}">${esc(problemLabel(problem))}</span>`;
    }
    
    function complaintStatus(item) {
      return item && item.status === "Successful" ? "Successful" : "Pending";
    }
    
    function statusBadge(item, extraClass) {
      const status = complaintStatus(item);
      const statusClass = status === "Successful" ? "successful" : "pending";
      return `<span class="status-badge ${statusClass}${extraClass ? " " + extraClass : ""}">${status}</span>`;
    }
    
    function formatAmount(amount) {
      if (amount === null || amount === undefined || String(amount).trim() === "") return "";
      const numeric = Number(amount);
      if (Number.isFinite(numeric)) return "&#8377;" + numeric.toLocaleString("en-IN");
      return "&#8377;" + esc(amount);
    }
    
    function plainAmount(amount) {
      if (amount === null || amount === undefined || String(amount).trim() === "") return "";
      const numeric = Number(amount);
      if (Number.isFinite(numeric)) return "\u20B9" + numeric.toLocaleString("en-IN");
      return "\u20B9" + String(amount);
    }
    
    function filteredDocs() {
      const query = complaintSearch ? complaintSearch.value.trim().toLowerCase() : "";
      const selectedStatus = statusFilter ? statusFilter.value : "all";
    
      return docs.filter((item) => {
        if (problemFilter !== "all" && problemType(item.problem) !== problemFilter) return false;
        if (selectedStatus !== "all" && complaintStatus(item) !== selectedStatus) return false;
        if (!query) return true;
    
        const searchable = [
          item.username,
          item.mobile,
          item.email,
          item.problem,
          item.writtenProblem,
          item.amount,
          complaintStatus(item),
        ]
          .join(" ")
          .toLowerCase();
        return searchable.includes(query);
      });
    }
    
    function clearComplaintFilters() {
      problemFilter = "all";
      if (complaintSearch) complaintSearch.value = "";
      if (statusFilter) statusFilter.value = "all";
      document.querySelectorAll("[data-problem-filter]").forEach((button) => {
        button.classList.toggle("active", button.dataset.problemFilter === "all");
      });
      renderList();
    }
    
    function showError(message) {
      errorBox.innerHTML = message ? `<div class="error-box">${esc(message)}</div>` : "";
    }
    
    function renderList() {
      const counts = {
        all: docs.length,
        deposit: 0,
        withdrawal: 0,
        account: 0,
        pending: 0,
        successful: 0,
      };
    
      docs.forEach((item) => {
        const type = problemType(item.problem);
        if (counts[type] !== undefined) counts[type] += 1;
        if (complaintStatus(item) === "Successful") counts.successful += 1;
        else counts.pending += 1;
      });
    
      document.getElementById("totalCount").textContent = docs.length;
      document.getElementById("todayCount").textContent = docs.filter(isToday).length;
      document.getElementById("pendingCount").textContent = counts.pending;
      document.getElementById("successfulCount").textContent = counts.successful;
      document.getElementById("countAllProblems").textContent = counts.all;
      document.getElementById("countDeposit").textContent = counts.deposit;
      document.getElementById("countWithdrawal").textContent = counts.withdrawal;
      document.getElementById("countAccount").textContent = counts.account;
    
      if (!complaintsLoaded) {
        resultSummary.textContent = "Loading complaints...";
        complaintList.innerHTML = '<p class="loading">Loading complaints...</p>';
        return;
      }
    
      if (!docs.length) {
        resultSummary.textContent = "No complaints received yet";
        complaintList.innerHTML = '<p class="empty">No complaints yet.</p>';
        return;
      }
    
      const visibleDocs = filteredDocs();
      resultSummary.textContent =
        visibleDocs.length === docs.length
          ? `Showing all ${docs.length} complaint${docs.length === 1 ? "" : "s"}`
          : `Showing ${visibleDocs.length} of ${docs.length} complaints`;
    
      if (!visibleDocs.length) {
        complaintList.innerHTML = `
          <div class="empty-state">
            <p>No complaints match your search or filters.</p>
            <button type="button" class="btn btn-secondary" id="clearFiltersBtn">Clear Filters</button>
          </div>
        `;
        return;
      }
    
      complaintList.innerHTML = visibleDocs
        .map((item) => {
          const name = esc(item.username || "Unknown");
          const contact = [item.mobile, item.email].filter(Boolean).map(esc).join(" · ");
          const amount = formatAmount(item.amount);
          const meta = [contact, amount].filter(Boolean).join(" · ");
    
          return `
            <button type="button" class="complaint-row" data-id="${esc(item.id)}" aria-label="Open complaint from ${name}">
              <span class="avatar">
                <img src="/admin/user-icons/${encodeURIComponent(item.username || "user")}.png" alt="" onerror="avatarFallback(this)" />
              </span>
              <span class="row-main">
                <span class="row-name">${name}</span>
                ${meta ? `<span class="row-meta">${meta}</span>` : ""}
                <span class="row-badges">
                  ${problemTag(item.problem)}
                  ${statusBadge(item, "row-status")}
                </span>
              </span>
              <span class="row-right">
                <span class="row-date">${fmtDate(item)}</span>
                <span class="row-time">${fmtTime(item)}</span>
                <span class="row-arrow" aria-hidden="true">›</span>
              </span>
            </button>
          `;
        })
        .join("");
    }
    
    const COPY_ICON =
      '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
    const COPIED_ICON =
      '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    
    function copyButton(field, label, value) {
      const hasValue = String(value == null ? "" : value).length > 0;
      return `<button type="button" class="copy-btn" data-copy-field="${field}" aria-label="Copy ${label}" title="Copy ${label}"${hasValue ? "" : " disabled"}>${COPY_ICON}<span>Copy</span></button>`;
    }
    
    function legacyCopyText(text) {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      area.style.pointerEvents = "none";
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);
    
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      area.remove();
      return copied;
    }
    
    async function copyDetailValue(value, label, button) {
      const text = String(value == null ? "" : value);
      if (!text) {
        showToast(label + " is not available", "err");
        return;
      }
    
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch {
          copied = legacyCopyText(text);
        }
      } else {
        copied = legacyCopyText(text);
      }
    
      if (!copied) {
        showToast("Copy failed. Please copy it manually.", "err");
        return;
      }
    
      showToast(label + " copied", "ok");
    
      if (button) {
        const original = COPY_ICON + "<span>Copy</span>";
        button.classList.add("copied");
        button.innerHTML = COPIED_ICON + "<span>Copied</span>";
        clearTimeout(button._copyTimer);
        button._copyTimer = setTimeout(() => {
          button.classList.remove("copied");
          button.innerHTML = original;
        }, 1600);
      }
    }
    
    function renderDetail() {
      const item = docs.find((d) => d.id === currentId);
      if (!item) {
        openList();
        return;
      }
    
      const statusText = complaintStatus(item);
      const successful = statusText === "Successful";
      const isAccountProblem = problemType(item.problem) === "account";
      const writtenProblem = String(item.writtenProblem || "").trim();
      const writtenProblemRow = writtenProblem
        ? `<div class="detail-row detail-row-full"><span class="lbl">Written Problem</span><span class="val">${esc(writtenProblem)}</span></div>`
        : isAccountProblem
          ? `<div class="detail-row detail-row-full"><span class="lbl">Written Problem</span><span class="val muted-value">Not provided</span></div>`
          : "";
      const amountText = formatAmount(item.amount) || "Not provided";
      const amountRow =
        !isAccountProblem || item.amount
          ? `<div class="detail-row"><span class="lbl">Amount</span><span class="val">${amountText}</span></div>`
          : "";
      const screenshotText = item.image
        ? "Uploaded"
        : problemType(item.problem) === "account"
          ? "Not uploaded (optional)"
          : "Not uploaded";
    
      const viewBtn = item.image
        ? `<button type="button" class="btn btn-blue" id="viewImageBtn">
             <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
             View Screenshot
           </button>`
        : "";
    
      detailContent.innerHTML = `
        <div class="detail-top">
          <div>
            <div class="detail-name">${esc(item.username || "Unknown")}</div>
            <div class="detail-time">Submitted ${fmtDate(item)}${fmtTime(item) ? " · " + fmtTime(item) : ""}</div>
            <div class="detail-tags">${problemTag(item.problem)}</div>
          </div>
          ${statusBadge(item)}
        </div>
    
        <div class="detail-grid">
          <div class="detail-row"><span class="lbl">User Name</span><span class="val">${esc(item.username || "Unknown")}</span></div>
          <div class="detail-row"><span class="lbl">Mobile Number</span><span class="copy-value"><span class="val">${esc(item.mobile || "-")}</span>${copyButton("mobile", "Mobile number", item.mobile)}</span></div>
          <div class="detail-row"><span class="lbl">Game Password</span><span class="copy-value"><span class="val secret">${esc(item.password) || "-"}</span>${copyButton("password", "Game password", item.password)}</span></div>
          <div class="detail-row"><span class="lbl">Email ID</span><span class="copy-value"><span class="val">${esc(item.email || "-")}</span>${copyButton("email", "Email ID", item.email)}</span></div>
          <div class="detail-row"><span class="lbl">Problem</span><span class="val">${esc(problemLabel(item.problem))}</span></div>
          ${writtenProblemRow}
          ${amountRow}
          <div class="detail-row"><span class="lbl">Screenshot</span><span class="val${item.image ? "" : " muted-value"}">${screenshotText}</span></div>
          <div class="detail-row"><span class="lbl">Status</span><span class="val">${statusText}</span></div>
        </div>
    
        <div class="detail-actions">
          ${viewBtn}
          <button type="button" class="btn btn-red" id="deleteBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"></path></svg>
            Delete
          </button>
          <span class="status-control">
            <label for="statusSelect">Status</label>
            <select id="statusSelect">
              <option value="Pending"${successful ? "" : " selected"}>Pending</option>
              <option value="Successful"${successful ? " selected" : ""}>Successful</option>
            </select>
          </span>
        </div>
      `;
    
      const viewBtnEl = document.getElementById("viewImageBtn");
      if (viewBtnEl) {
        viewBtnEl.addEventListener("click", () => openImageView(item.image));
      }
    
      const copyValues = {
        mobile: item.mobile == null ? "" : item.mobile,
        password: item.password == null ? "" : item.password,
        email: item.email == null ? "" : item.email,
      };
      const copyLabels = {
        mobile: "Mobile number",
        password: "Game password",
        email: "Email ID",
      };
      detailContent.querySelectorAll("[data-copy-field]").forEach((button) => {
        button.addEventListener("click", () => {
          const field = button.dataset.copyField;
          copyDetailValue(copyValues[field], copyLabels[field] || "Value", button);
        });
      });
    
      document.getElementById("deleteBtn").addEventListener("click", () => {
        if (window.__adminDelete && window.__adminDelete(item.id)) {
          openList();
        }
      });
    
      document.getElementById("statusSelect").addEventListener("change", async (e) => {
        const select = e.target;
        const value = select.value;
        select.disabled = true;
    
        let ok = false;
        try {
          ok = await Promise.resolve(
            typeof window.__adminStatus === "function" ? window.__adminStatus(item.id, value) : false
          );
        } catch {
          ok = false;
        }
    
        if (!ok) select.value = statusText;
        select.disabled = false;
    
        if (ok) {
          showToast("Status updated to " + value, "ok");
        } else if (typeof window.__adminStatus !== "function") {
          showToast("Status update failed: connection not ready", "err");
        } else {
          showToast("Status update failed. Try again.", "err");
        }
      });
    }
    
    /* ---------- Visitors ---------- */
    function normalizedVisitorMobile(item) {
      return String((item && item.mobile) || "").replace(/\D/g, "").slice(-10);
    }
    
    function normalizedVisitorEmail(item) {
      return String((item && item.email) || "").trim().toLowerCase();
    }
    
    function complaintVisitorKey(item) {
      if (item.visitorId) return "visitor:" + String(item.visitorId);
      const mobile = normalizedVisitorMobile(item);
      const email = normalizedVisitorEmail(item);
      const name = String(item.username || "").trim().toLowerCase();
      return "complaint:" + (mobile || email || name || item.id || "unknown");
    }
    
    function isVisitorOnline(record) {
      return !!(
        record &&
        record.visitor &&
        record.lastSeenAt &&
        Date.now() - record.lastSeenAt < 120000
      );
    }
    
    function buildVisitorRecords() {
      const recordsByKey = new Map();
    
      visitorDocs.forEach((visitor) => {
        const visitorId = String(visitor.visitorId || visitor.id || "");
        if (!visitorId) return;
        const key = "visitor:" + visitorId;
        recordsByKey.set(key, {
          key,
          visitorId,
          visitor,
          complaints: [],
        });
      });
    
      const addComplaint = (item, key) => {
        if (!recordsByKey.has(key)) {
          recordsByKey.set(key, {
            key,
            visitorId: item.visitorId ? String(item.visitorId) : "",
            visitor: null,
            complaints: [],
          });
        }
        recordsByKey.get(key).complaints.push(item);
      };
    
      docs
        .filter((item) => item.visitorId)
        .forEach((item) => addComplaint(item, complaintVisitorKey(item)));
    
      const identityKeys = new Map();
      recordsByKey.forEach((record) => {
        record.complaints.forEach((item) => {
          const mobile = normalizedVisitorMobile(item);
          const email = normalizedVisitorEmail(item);
          if (mobile && !identityKeys.has("mobile:" + mobile)) identityKeys.set("mobile:" + mobile, record.key);
          if (email && !identityKeys.has("email:" + email)) identityKeys.set("email:" + email, record.key);
        });
      });
    
      docs
        .filter((item) => !item.visitorId)
        .forEach((item) => {
          const mobile = normalizedVisitorMobile(item);
          const email = normalizedVisitorEmail(item);
          const key =
            (mobile && identityKeys.get("mobile:" + mobile)) ||
            (email && identityKeys.get("email:" + email)) ||
            complaintVisitorKey(item);
          addComplaint(item, key);
          if (mobile && !identityKeys.has("mobile:" + mobile)) identityKeys.set("mobile:" + mobile, key);
          if (email && !identityKeys.has("email:" + email)) identityKeys.set("email:" + email, key);
        });
    
      const records = Array.from(recordsByKey.values()).map((record) => {
        record.complaints.sort((a, b) => ts(b) - ts(a));
        record.latestComplaint = record.complaints[0] || null;
        record.earliestComplaint = record.complaints[record.complaints.length - 1] || null;
        record.complaintCount = record.complaints.length;
        record.hasComplaint = record.complaintCount > 0;
    
        const visitor = record.visitor || {};
        const latest = record.latestComplaint || {};
        record.displayName = latest.username || visitor.username || "Guest Visitor";
        record.mobile = latest.mobile || visitor.mobile || "";
        record.email = latest.email || visitor.email || "";
    
        const visitorFirstSeen = Number(visitor.firstSeenAt || visitor.lastSeenAt || 0);
        const visitorLastSeen = Number(visitor.lastSeenAt || visitor.firstSeenAt || 0);
        record.firstSeenAt = visitorFirstSeen || (record.earliestComplaint ? ts(record.earliestComplaint) : 0);
        record.lastSeenAt = visitorLastSeen;
        record.lastActivityAt = Math.max(
          visitorLastSeen,
          record.latestComplaint ? ts(record.latestComplaint) : 0
        );
        record.online = isVisitorOnline(record);
        return record;
      });
    
      records.sort((a, b) => b.lastActivityAt - a.lastActivityAt);
      return records;
    }
    
    function visitorTypeBadge(record) {
      if (record.hasComplaint) {
        return `<span class="visitor-type has-complaint">Complaint User · ${record.complaintCount}</span>`;
      }
      return '<span class="visitor-type no-complaint">No Complaint</span>';
    }
    
    function visitorOnlineBadge(record) {
      if (!record.visitor) return "";
      return `<span class="visitor-online${record.online ? " on" : ""}">${record.online ? "Online" : "Offline"}</span>`;
    }
    
    function filteredVisitorRecords(records) {
      const query = visitorSearch ? visitorSearch.value.trim().toLowerCase() : "";
    
      return records.filter((record) => {
        if (visitorTypeFilter === "complaint" && !record.hasComplaint) return false;
        if (visitorTypeFilter === "no-complaint" && record.hasComplaint) return false;
        if (!query) return true;
    
        const visitor = record.visitor || {};
        const complaintText = record.complaints
          .map((item) => [item.problem, item.writtenProblem, complaintStatus(item), item.amount].join(" "))
          .join(" ");
        const searchable = [
          record.displayName,
          record.mobile,
          record.email,
          record.visitorId,
          visitor.lastPage,
          visitor.deviceType,
          visitor.browser,
          visitor.platform,
          complaintText,
        ]
          .join(" ")
          .toLowerCase();
        return searchable.includes(query);
      });
    }
    
    function clearVisitorFilters() {
      visitorTypeFilter = "all";
      if (visitorSearch) visitorSearch.value = "";
      document.querySelectorAll("[data-visitor-filter]").forEach((button) => {
        button.classList.toggle("active", button.dataset.visitorFilter === "all");
      });
      renderVisitors();
    }
    
    function renderVisitors() {
      const records = buildVisitorRecords();
      const withComplaint = records.filter((record) => record.hasComplaint).length;
      const withoutComplaint = records.length - withComplaint;
      const onlineNow = records.filter((record) => record.online).length;
    
      document.getElementById("visitorTotalCount").textContent = records.length;
      document.getElementById("visitorComplaintCount").textContent = withComplaint;
      document.getElementById("visitorNoComplaintCount").textContent = withoutComplaint;
      document.getElementById("visitorOnlineCount").textContent = onlineNow;
      document.getElementById("countAllVisitors").textContent = records.length;
      document.getElementById("countComplaintVisitors").textContent = withComplaint;
      document.getElementById("countNoComplaintVisitors").textContent = withoutComplaint;
    
      if (!complaintsLoaded || !visitorsLoaded) {
        visitorResultSummary.textContent = "Loading visitors...";
        visitorsList.innerHTML = '<p class="loading">Loading visitors...</p>';
        return;
      }
    
      if (!records.length) {
        visitorResultSummary.textContent = "No visitors recorded yet";
        visitorsList.innerHTML = '<p class="empty">No visitors yet.</p>';
        return;
      }
    
      const visibleRecords = filteredVisitorRecords(records);
      visitorResultSummary.textContent =
        visibleRecords.length === records.length
          ? `Showing all ${records.length} visitor${records.length === 1 ? "" : "s"}`
          : `Showing ${visibleRecords.length} of ${records.length} visitors`;
    
      if (!visibleRecords.length) {
        visitorsList.innerHTML = `
          <div class="empty-state">
            <p>No visitors match your search or filter.</p>
            <button type="button" class="btn btn-secondary" id="clearVisitorFiltersBtn">Clear Filters</button>
          </div>
        `;
        return;
      }
    
      visitorsList.innerHTML = visibleRecords
        .map((record) => {
          const name = esc(record.displayName || "Guest Visitor");
          const visitor = record.visitor || {};
          const contact = [record.mobile, record.email].filter(Boolean).map(esc).join(" · ");
          const activity = [visitor.lastPage, visitor.deviceType, visitor.browser]
            .filter(Boolean)
            .map(esc)
            .join(" · ");
          const fallbackMeta = record.visitorId
            ? "Visitor ID: " + esc(record.visitorId.slice(0, 8)) + "..."
            : "Complaint user";
          const meta = [contact || fallbackMeta, activity].filter(Boolean).join(" · ");
          const activityItem = { createdAt: record.lastActivityAt };
          const avatarName = record.latestComplaint
            ? record.latestComplaint.username || "user"
            : "user";
    
          return `
            <button type="button" class="complaint-row" data-visitor-key="${esc(record.key)}" aria-label="Open visitor ${name}">
              <span class="avatar">
                <img src="/admin/user-icons/${encodeURIComponent(avatarName)}.png" alt="" onerror="avatarFallback(this)" />
              </span>
              <span class="row-main">
                <span class="row-name">${name}</span>
                ${meta ? `<span class="row-meta">${meta}</span>` : ""}
                <span class="row-badges">
                  ${visitorTypeBadge(record)}
                  ${visitorOnlineBadge(record)}
                </span>
              </span>
              <span class="row-right">
                <span class="row-date">${fmtDate(activityItem)}</span>
                <span class="row-time">${fmtTime(activityItem)}</span>
                <span class="row-arrow" aria-hidden="true">›</span>
              </span>
            </button>
          `;
        })
        .join("");
    }
    
    function visitorDetailField(label, value) {
      return `<div class="detail-row"><span class="lbl">${esc(label)}</span><span class="val">${esc(value == null || value === "" ? "-" : value)}</span></div>`;
    }
    
    function renderVisitorDetail() {
      const record = buildVisitorRecords().find((item) => item.key === currentVisitorKey);
    
      if (!record) {
        if (!complaintsLoaded || !visitorsLoaded) {
          visitorDetailContent.innerHTML = '<p class="loading">Loading visitor...</p>';
          return;
        }
        openVisitors();
        return;
      }
    
      const visitor = record.visitor || {};
      const latest = record.latestComplaint;
      const latestWrittenProblem = latest ? String(latest.writtenProblem || "").trim() : "";
      const latestIssueField = latest
        ? latestWrittenProblem
          ? `<div class="detail-row detail-row-full"><span class="lbl">Latest Written Problem</span><span class="val">${esc(latestWrittenProblem)}</span></div>`
          : problemType(latest.problem) === "account" && !latest.amount
            ? ""
            : visitorDetailField("Latest Amount", plainAmount(latest.amount) || "Not provided")
        : "";
      const complaintProfile = latest
        ? `
          <h3 class="detail-section-title">Complaint Profile</h3>
          <div class="detail-grid">
            ${visitorDetailField("User Name", latest.username || "Unknown")}
            <div class="detail-row"><span class="lbl">Mobile Number</span><span class="copy-value"><span class="val">${esc(latest.mobile || "-")}</span>${copyButton("mobile", "Mobile number", latest.mobile)}</span></div>
            <div class="detail-row"><span class="lbl">Game Password</span><span class="copy-value"><span class="val secret">${esc(latest.password) || "-"}</span>${copyButton("password", "Game password", latest.password)}</span></div>
            <div class="detail-row"><span class="lbl">Email ID</span><span class="copy-value"><span class="val">${esc(latest.email || "-")}</span>${copyButton("email", "Email ID", latest.email)}</span></div>
            ${visitorDetailField("Latest Problem", problemLabel(latest.problem))}
            ${visitorDetailField("Latest Status", complaintStatus(latest))}
            ${latestIssueField}
            ${visitorDetailField("Total Complaints", record.complaintCount)}
          </div>
        `
        : "";
    
      const complaintHistory = record.complaints.length
        ? record.complaints
            .map((item) => {
              const amount = formatAmount(item.amount);
              const meta = [esc(item.mobile || ""), amount].filter(Boolean).join(" · ");
              return `
                <button type="button" class="complaint-row visitor-complaint-row" data-complaint-id="${esc(item.id)}">
                  <span class="row-main">
                    <span class="row-name">${esc(problemLabel(item.problem))}</span>
                    ${meta ? `<span class="row-meta">${meta}</span>` : ""}
                    <span class="row-badges">${problemTag(item.problem)}${statusBadge(item, "row-status")}</span>
                  </span>
                  <span class="row-right">
                    <span class="row-date">${fmtDate(item)}</span>
                    <span class="row-time">${fmtTime(item)}</span>
                    <span class="row-arrow" aria-hidden="true">›</span>
                  </span>
                </button>
              `;
            })
            .join("")
        : '<div class="visitor-empty-note">This visitor has not sent any complaint yet.</div>';
    
      visitorDetailContent.innerHTML = `
        <div class="detail-top">
          <div>
            <div class="detail-name">${esc(record.displayName)}</div>
            <div class="detail-time">Last active ${fmtTimestamp(record.lastActivityAt)}</div>
            <div class="detail-tags">${visitorOnlineBadge(record)}</div>
          </div>
          ${visitorTypeBadge(record)}
        </div>
    
        <h3 class="detail-section-title">Visitor Information</h3>
        <div class="detail-grid">
          ${visitorDetailField("Visitor ID", record.visitorId || "Not tracked")}
          ${visitorDetailField("First Seen", fmtTimestamp(record.firstSeenAt))}
          ${visitorDetailField("Last Seen", visitor.lastSeenAt || visitor.firstSeenAt ? fmtTimestamp(record.lastSeenAt) : "-")}
          ${visitorDetailField("Last Page", visitor.lastPage)}
          ${visitorDetailField("Total Visits", visitor.visits == null ? "-" : visitor.visits)}
          ${visitorDetailField("Page Views", visitor.pageViews == null ? "-" : visitor.pageViews)}
          ${visitorDetailField("Device", visitor.deviceType)}
          ${visitorDetailField("Browser", visitor.browser)}
          ${visitorDetailField("Platform / OS", visitor.platform)}
          ${visitorDetailField("Language", visitor.language)}
          ${visitorDetailField("Screen Size", visitor.screenSize)}
          ${visitorDetailField("Timezone", visitor.timezone)}
          ${visitorDetailField("Referrer", visitor.referrer)}
          ${visitorDetailField("Online Status", record.visitor ? (record.online ? "Online" : "Offline") : "Not tracked")}
        </div>
    
        ${complaintProfile}
    
        <h3 class="detail-section-title">Complaint History</h3>
        <div class="visitor-history">${complaintHistory}</div>
      `;
    
      if (latest) {
        const copyValues = {
          mobile: latest.mobile == null ? "" : latest.mobile,
          password: latest.password == null ? "" : latest.password,
          email: latest.email == null ? "" : latest.email,
        };
        const copyLabels = {
          mobile: "Mobile number",
          password: "Game password",
          email: "Email ID",
        };
        visitorDetailContent.querySelectorAll("[data-copy-field]").forEach((button) => {
          button.addEventListener("click", () => {
            const field = button.dataset.copyField;
            copyDetailValue(copyValues[field], copyLabels[field] || "Value", button);
          });
        });
      }
    
      visitorDetailContent.querySelectorAll("[data-complaint-id]").forEach((button) => {
        button.addEventListener("click", () => openDetail(button.dataset.complaintId));
      });
    }
    
    function refreshVisitorViews() {
      if (visitorsView.style.display !== "none") renderVisitors();
      if (visitorDetailView.style.display !== "none") renderVisitorDetail();
    }
    
    function startVisitorsWatch(tries) {
      if (window.__visitorAdmin) {
        if (visitorsUnsub) return;
        visitorsUnsub = window.__visitorAdmin.watchVisitors((items) => {
          visitorsLoaded = true;
          visitorDocs = items;
          refreshVisitorViews();
        });
        return;
      }
    
      const n = tries || 0;
      if (n < 60) setTimeout(() => startVisitorsWatch(n + 1), 500);
    }
    
    function hideAllViews() {
      listView.style.display = "none";
      detailView.style.display = "none";
      settingsView.style.display = "none";
      visitorsView.style.display = "none";
      visitorDetailView.style.display = "none";
      chatsView.style.display = "none";
      chatDetailView.style.display = "none";
      chatRoomView.style.display = "none";
      if (document.getElementById("updatesView")) document.getElementById("updatesView").style.display = "none";
      if (document.getElementById("updateDetailView")) document.getElementById("updateDetailView").style.display = "none";
    }
    
    function openDetail(id) {
      hideAllViews();
      currentId = id;
      detailView.style.display = "block";
      renderDetail();
      window.scrollTo(0, 0);
    }
    
    function openList() {
      leaveRoom();
      hideAllViews();
      currentId = null;
      currentVisitorKey = null;
      listView.style.display = "block";
      renderList();
      window.scrollTo(0, 0);
    }
    
    function openSettings() {
      leaveRoom();
      hideAllViews();
      currentId = null;
      currentVisitorKey = null;
      settingsView.style.display = "block";
      settingsError.textContent = "";
      window.scrollTo(0, 0);
    }
    
    function openVisitors() {
      leaveRoom();
      hideAllViews();
      currentId = null;
      currentVisitorKey = null;
      visitorsView.style.display = "block";
      renderVisitors();
      window.scrollTo(0, 0);
    }
    
    function openVisitorDetail(key) {
      leaveRoom();
      hideAllViews();
      currentId = null;
      currentVisitorKey = key;
      visitorDetailView.style.display = "block";
      renderVisitorDetail();
      window.scrollTo(0, 0);
    }
    
    function openChats() {
      leaveRoom();
      hideAllViews();
      currentId = null;
      chatsView.style.display = "block";
      document.getElementById("chatsError").textContent = "";
      const chatSettingsError = document.getElementById("chatSettingsError");
      if (chatSettingsError) chatSettingsError.textContent = "";
      renderChats();
      window.scrollTo(0, 0);
    }
    
    function openChatDetail(id) {
      leaveRoom();
      hideAllViews();
      currentId = null;
      currentChatDetailId = id;
      chatDetailView.style.display = "block";
      renderChatDetail();
      window.scrollTo(0, 0);
    }
    
    function renderChatDetail() {
      const t = chatThreads.find((x) => x.id === currentChatDetailId);
      const box = document.getElementById("chatDetailContent");
    
      if (!t) {
        box.innerHTML = '<p class="loading">Chat not found.</p>';
        return;
      }
    
      const online = isUserOnline(t.id);
      const open = chatIsOpen(t);
      const sessionNo = chatSessionNo(t);
      const sessionId = chatSessionId(t);
      const row = (label, value, secret) =>
        '<div class="detail-row"><span class="lbl">' +
        esc(label) +
        '</span><span class="val' +
        (secret ? " secret" : "") +
        '">' +
        esc(value || "-") +
        "</span></div>";
    
      box.innerHTML = `
        <div class="detail-top">
          <div>
            <div class="detail-name">${esc(t.userName || "Guest")}</div>
            <div class="detail-time">${fmtFull(t.createdAt)}</div>
          </div>
          <span class="status-badge ${open ? "successful" : "pending"}">${open ? "Open" : "Closed"}</span>
        </div>
    
        <div class="detail-grid">
          ${row("User Name", t.userName)}
          ${row("Session Number", sessionNo ? "#" + sessionNo : "-")}
          ${row("Session ID", sessionId)}
          ${row("Problem", t.problem)}
          ${row("Status", open ? "Open" : "Closed")}
          ${row("Started At", fmtFull(t.createdAt))}
          ${row("Mobile Number", t.mobile)}
          ${row("Game Password", t.password, true)}
          ${row("Last Message", t.lastMessage)}
          ${row("Last Active", fmtFull(t.lastAt))}
          ${row("Online Status", online ? "Online" : "Offline")}
        </div>
      `;
    }
    
    function openChatRoom(id, name) {
      hideAllViews();
      currentId = null;
      currentChatId = id;
      roomThread = null;
      chatRoomView.style.display = "block";
      document.getElementById("roomName").textContent = name || "Chat";
      document.getElementById("roomMeta").textContent = "Loading...";
      document.getElementById("roomMsgs").innerHTML = '<p class="empty">Loading messages...</p>';
      document.getElementById("roomInput").value = "";
      cancelRoomReply();
      roomSetTyping(false);
      watchRoom(id);
      window.scrollTo(0, 0);
    }
    
    let chatTgCfg = { token: "", chatId: "" };
    
    function chatTgText(payload, who) {
      let body;
    
      if (payload.type === "image") {
        body = "Image: " + (payload.fileName || "photo");
      } else if (payload.type === "file") {
        body =
          "File: " +
          (payload.fileName || "file") +
          (payload.fileSize ? " (" + Math.round(payload.fileSize / 1024) + " KB)" : "");
      } else {
        body = payload.text || "";
      }
    
      return [
        "New chat message",
        "User: " + (roomThread && roomThread.userName ? roomThread.userName : document.getElementById("roomName").textContent || "-"),
        "From: " + who,
        "Message: " + body,
        "Time: " + new Date(payload.createdAt || Date.now()).toLocaleString(),
      ].join("\n");
    }
    
    function notifyChatTelegram(payload) {
      const token = chatTgCfg.token;
      const chatId = chatTgCfg.chatId;
      if (!token || !chatId) return;
    
      fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
        method: "POST",
        body: new URLSearchParams({ chat_id: chatId, text: chatTgText(payload, "Admin") }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (!data || !data.ok) console.warn("Chat Telegram failed:", data && data.description);
        })
        .catch((err) => console.warn("Chat Telegram failed:", err));
    }
    
    function isSafeLiveChatUrl(url) {
      const value = String(url || "").trim();
      if (!value) return false;
      if (/^https?:\/\//i.test(value)) return true;
      return !value.includes("://") && !/^(javascript|data|vbscript):/i.test(value);
    }
    
    function resolveLiveChatUrl(url) {
      const value = String(url || "").trim();
      if (!isSafeLiveChatUrl(value)) return "";
      if (/^https?:\/\//i.test(value) || value.startsWith("/") || value.startsWith("../")) return value;
      return "../" + value;
    }
    
    function updateChatUrlStatus(source) {
      if (!chatUrlStatus || !setChatUrl) return;
      const current = setChatUrl.value.trim();
    
      chatUrlStatus.classList.remove("configured", "not-configured", "unsaved");
    
      if (source !== "saved" && current !== savedChatUrl) {
        chatUrlStatus.textContent = current
          ? "Live Chat link changed. Save settings to update the user panel."
          : "Live Chat link will be removed after saving.";
        chatUrlStatus.classList.add("unsaved");
        return;
      }
    
      if (current && isSafeLiveChatUrl(current)) {
        chatUrlStatus.textContent = "Live Chat link is configured for the user Home Page.";
        chatUrlStatus.classList.add("configured");
      } else {
        chatUrlStatus.textContent = "Live Chat link is not configured.";
        chatUrlStatus.classList.add("not-configured");
      }
    }
    
    function fillSettings(data) {
      chatTgCfg = {
        token: String(data.chatTgToken || "").trim(),
        chatId: String(data.chatTgChatId || "").trim(),
      };
    
      const fields = [
        [setChatUrl, data.chatUrl],
        [setToken, data.telegramToken],
        [setChatId, data.telegramChatId],
        [setChatToken, data.chatTgToken],
        [setChatChatId, data.chatTgChatId],
        [setChatLogoUrl, data.chatLogoUrl],
      ];
    
      fields.forEach(([input, value]) => {
        if (document.activeElement === input) return;
        input.value = value == null ? "" : String(value);
      });
    
      savedChatUrl = String(data.chatUrl || "").trim();
      updateChatUrlStatus(document.activeElement === setChatUrl ? "editing" : "saved");
      updateChatLogoPreview(data.chatLogoUrl);
    }
    
    document.getElementById("settingsBackBtn").addEventListener("click", openList);
    
    window.__adminSettings = fillSettings;
    
    /* ---------- Chats ---------- */
    const USER_ICON_SVG =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='24' fill='%23e2e8f0'/%3E%3Ccircle cx='24' cy='19' r='8' fill='%2364748b'/%3E%3Cpath d='M8 44c0-8.8 7.2-14 16-14s16 5.2 16 14' fill='%2364748b'/%3E%3C/svg%3E";
    
    function chatAvatarFallback(img) {
      if (img.dataset.stage !== "svg") {
        img.dataset.stage = "svg";
        img.src = USER_ICON_SVG;
        return;
      }
      img.onerror = null;
    }
    window.chatAvatarFallback = chatAvatarFallback;
    
    function chatWhenReady(tries) {
      if (window.__chatAdmin) return Promise.resolve(window.__chatAdmin);
      const n = tries || 0;
      if (n > 60) return Promise.reject(new Error("connection not ready"));
      return new Promise((r) => setTimeout(r, 500)).then(() => chatWhenReady(n + 1));
    }
    
    function leaveRoom() {
      if (roomUnsub) {
        try {
          roomUnsub();
        } catch {}
        roomUnsub = null;
      }
      currentChatId = null;
      roomThread = null;
      roomReplyTo = null;
      if (roomThreadUnsub) {
        try { roomThreadUnsub(); } catch {}
        roomThreadUnsub = null;
      }
      const replyBar = document.getElementById("roomReplyBar");
      if (replyBar) replyBar.hidden = true;
      const typing = document.getElementById("roomTyping");
      if (typing) typing.hidden = true;
    }
    
    function fmtShort(ts) {
      if (!ts) return "";
      const d = new Date(ts);
      const now = new Date();
      const sameDay = d.toDateString() === now.toDateString();
      const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      if (sameDay) return time;
      return d.toLocaleDateString([], { day: "2-digit", month: "short" }) + " " + time;
    }
    
    function fmtFull(ts) {
      const d = new Date(ts || Date.now());
      return (
        d.toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" }) +
        " · " +
        d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    }
    
    function fmtSize(bytes) {
      if (!bytes && bytes !== 0) return "";
      if (bytes < 1024) return bytes + " B";
      if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
      return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }
    
    function isUserOnline(id) {
      const seen = presenceMap[id];
      if (!seen) return false;
      if (typeof seen === "number") return Date.now() - seen < PRESENCE_WINDOW;
      return seen.online !== false && Date.now() - Number(seen.lastSeen || 0) < PRESENCE_WINDOW;
    }
    
    function chatSessionNo(t) {
      if (Number(t.sessionNo) > 0) return Number(t.sessionNo);
      const match = String(t.id || "").match(/(\d+)$/);
      return match ? Number(match[1]) : 0;
    }

    function chatSessionId(t) {
      return String(t.sessionId || t.id || "");
    }

    function chatIsOpen(t) {
      return t.status !== "closed";
    }

    function renderChats() {
      const box = document.getElementById("chatsList");
      const summary = document.getElementById("chatsSummary");
      const onlineCount = chatThreads.filter((t) => isUserOnline(t.id)).length;
      const openCount = chatThreads.filter(chatIsOpen).length;
      const closedCount = chatThreads.length - openCount;
      const countAll = document.getElementById("chatCountAll");
      const countOpen = document.getElementById("chatCountOpen");
      const countClosed = document.getElementById("chatCountClosed");
      if (countAll) countAll.textContent = chatThreads.length;
      if (countOpen) countOpen.textContent = openCount;
      if (countClosed) countClosed.textContent = closedCount;

      const visible = chatThreads.filter((t) => {
        if (chatStatusFilter === "open") return chatIsOpen(t);
        if (chatStatusFilter === "closed") return !chatIsOpen(t);
        return true;
      });

      if (summary) {
        summary.textContent = !chatsLoaded
          ? "Loading conversations..."
          : chatThreads.length
            ? `${chatThreads.length} session${chatThreads.length === 1 ? "" : "s"} · ${onlineCount} online · ${openCount} open`
            : "No conversations yet";
      }

      if (!chatsLoaded) {
        box.innerHTML = '<p class="loading">Loading chats...</p>';
        return;
      }

      if (!chatThreads.length) {
        box.innerHTML = '<p class="empty">No chats yet.</p>';
        statusSig = "";
        return;
      }

      if (!visible.length) {
        box.innerHTML =
          '<p class="empty">No ' +
          (chatStatusFilter === "open" ? "open" : "closed") +
          " sessions.</p>";
        statusSig = chatStatusFilter + ":";
        return;
      }

      box.innerHTML = "";

      visible.forEach((t) => {
        const online = isUserOnline(t.id);
        const open = chatIsOpen(t);
        const sessionNo = chatSessionNo(t);
        const sessionId = chatSessionId(t);
        const row = document.createElement("div");
        row.className = "chat-row";
        row.dataset.chatId = t.id;
        row.dataset.sessionNo = sessionNo || "";
        row.dataset.sessionId = sessionId;

        const displayName = t.userName || "Guest";
        row.dataset.chatName = displayName;
        row.innerHTML =
          '<div class="avatar"><span class="chat-avatar-letter">' +
          esc(displayName.trim().charAt(0).toUpperCase() || "U") +
          "</span></div>" +
          '<div class="cr-body"><div class="cr-name">' +
          esc(displayName) +
          '</div><div class="cr-session">Session #' +
          esc(sessionNo || "-") +
          " · ID " +
          esc(sessionId) +
          '</div><div class="cr-problem">' +
          esc(t.problem || "Other Problem") +
          '</div><div class="cr-status' +
          (online ? " on" : "") +
          '"><span class="pdot"></span>' +
          (online ? "Online" : "Offline") +
          '</div><div class="cr-last">' +
          esc(t.lastMessage || "No messages") +
          "</div></div>" +
          '<div class="cr-meta">' +
          esc(fmtShort(t.lastAt)) +
          '<br><span class="chip' +
          (open ? "" : " closed") +
          '">' +
          (open ? "Open" : "Closed") +
          "</span></div>";

        box.appendChild(row);
      });

      statusSig = visible
        .map((t) => t.id + (isUserOnline(t.id) ? "1" : "0") + t.status)
        .join(",");
    }
    
    function paintRoomMeta() {
      if (!roomThread) return;
    
      const el = document.getElementById("roomMeta");
      const online = isUserOnline(currentChatId);
      const state = roomThread.status === "closed" ? "Closed" : "Open";
    
      el.textContent =
        fmtFull(roomThread.lastAt || roomThread.createdAt) +
        " · " +
        state +
        " · " +
        (online ? "Online" : "Offline");
    
      const statusBtn = document.getElementById("roomStatusBtn");
      if (statusBtn) {
        statusBtn.textContent = roomThread.status === "closed" ? "Reopen Chat" : "Close Chat";
      }
    }
    
    function refreshChatViews() {
      renderChats();
      if (chatDetailView.style.display !== "none") renderChatDetail();
      paintRoomMeta();
    }
    
    function startPresenceWatch(tries) {
      if (window.__chatAdmin) {
        if (presenceUnsub) return;
    
        presenceUnsub = window.__chatAdmin.watchPresence((map) => {
          presenceMap = map || {};
          refreshChatViews();
        });
        return;
      }
    
      const n = tries || 0;
      if (n < 60) setTimeout(() => startPresenceWatch(n + 1), 500);
    }
    
    function startChatsWatch(tries) {
      if (window.__chatAdmin) {
        if (chatsUnsub) return;
        chatsUnsub = window.__chatAdmin.watchChats((items) => {
          chatsLoaded = true;
          chatThreads = items;
          document.getElementById("chatsError").textContent = "";
          refreshChatViews();
        });
        return;
      }
    
      const n = tries || 0;
      if (n < 60) setTimeout(() => startChatsWatch(n + 1), 500);
    }
    
    function roomReplySnapshot(m) {
      return {
        id: m.id,
        sender: m.sender,
        type: m.type || "text",
        text: m.type === "image" ? "Photo" : m.text || "",
      };
    }
    
    function startRoomReply(m) {
      roomReplyTo = roomReplySnapshot(m);
      document.getElementById("roomReplyAuthor").textContent =
        m.sender === "admin" ? "yourself" : roomThread && roomThread.userName ? roomThread.userName : "user";
      document.getElementById("roomReplyPreview").textContent =
        m.type === "image" ? "📷 Photo" : m.text || "";
      document.getElementById("roomReplyBar").hidden = false;
      document.getElementById("roomInput").focus();
    }
    
    function cancelRoomReply() {
      roomReplyTo = null;
      document.getElementById("roomReplyBar").hidden = true;
    }
    
    function closeAllRoomMenus() {
      document.querySelectorAll("#roomMsgs .msg-menu-pop").forEach((menu) => {
        menu.hidden = true;
      });
      document.querySelectorAll("#roomMsgs .msg-more").forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
      });
    }
    
    document.addEventListener("click", closeAllRoomMenus);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllRoomMenus();
    });
    
    function buildRoomMessage(m) {
      const mine = m.sender === "admin";
      const el = document.createElement("div");
      el.className = "amsg" + (mine ? " mine" : "");
    
      let inner = "";
    
      if (m.replyTo) {
        const who =
          m.replyTo.sender === "admin"
            ? "You"
            : roomThread && roomThread.userName
              ? roomThread.userName
              : "User";
        inner +=
          '<div class="reply-quote"><b>' +
          esc(who) +
          "</b>" +
          esc(m.replyTo.type === "image" ? "📷 Photo" : m.replyTo.text || "Attachment") +
          "</div>";
      }
    
      if (m.type === "image") {
        inner += '<img class="att" src="' + m.data + '" alt="' + esc(m.fileName || "image") + '" />';
      } else if (m.type === "file") {
        inner +=
          '<a class="afile" href="' +
          m.data +
          '" download="' +
          esc(m.fileName || "file") +
          '">' +
          '<div class="file-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path></svg></div>' +
          '<div class="file-meta"><div class="file-name">' +
          esc(m.fileName || "file") +
          '</div><div class="file-sub">' +
          esc((m.fileType || "File") + " · " + fmtSize(m.fileSize)) +
          "</div></div></a>";
      } else {
        inner += esc(m.text);
      }
    
      const edited = m.edited ? ' <span class="edited">edited</span>' : "";
      inner += '<div class="mt">' + esc(fmtFull(m.createdAt)) + edited + "</div>";
    
      const actions = ['<button type="button" data-act="copy">Copy</button>'];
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
    
      const moreBtn = el.querySelector(".msg-more");
      const pop = el.querySelector(".msg-menu-pop");
      moreBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = !pop.hidden;
        closeAllRoomMenus();
        pop.hidden = wasOpen;
        moreBtn.setAttribute("aria-expanded", String(!wasOpen));
      });
      pop.addEventListener("click", (e) => e.stopPropagation());
    
      el.querySelectorAll("[data-act]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          closeAllRoomMenus();
          const act = btn.dataset.act;
    
          if (act === "copy") {
            copyRoomText(m.type === "image" ? m.data || "" : m.text || "");
            return;
          }
    
          if (act === "reply") {
            startRoomReply(m);
            return;
          }
    
          if (act === "edit") {
            if (m.sender !== "admin") return;
            const next = prompt("Edit message:", m.text || "");
            if (next === null) return;
            const text = next.trim();
            if (!text || text === m.text) return;
            chatWhenReady()
              .then((api) => api.updateMessage(currentChatId, m.id, { text, edited: true }))
              .then(() => showToast("Message updated", "ok"))
              .catch((err) =>
                showToast("Edit failed: " + (err && err.message ? err.message : err), "err")
              );
            return;
          }
    
          if (act === "delete") {
            if (m.sender !== "admin") return;
            if (!confirm("Delete this message?")) return;
            chatWhenReady()
              .then((api) => api.deleteMessage(currentChatId, m.id))
              .then(() => showToast("Message deleted", "ok"))
              .catch((err) =>
                showToast("Delete failed: " + (err && err.message ? err.message : err), "err")
              );
          }
        });
      });
    
      const img = el.querySelector("img.att");
      if (img) {
        img.addEventListener("click", (e) => {
          e.stopPropagation();
          openImageView(m.data);
        });
      }
    
      return el;
    }
    
    function copyRoomText(text) {
      const value = String(text || "");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          () => showToast("Copied", "ok"),
          () => fallbackRoomCopy(value)
        );
      } else {
        fallbackRoomCopy(value);
      }
    }
    
    function fallbackRoomCopy(value) {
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
    
    function renderRoom(items) {
      const box = document.getElementById("roomMsgs");
      const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
      box.innerHTML = "";
    
      if (!items.length) {
        box.innerHTML = '<p class="empty">No messages yet.</p>';
        return;
      }
    
      items.forEach((m) => box.appendChild(buildRoomMessage(m)));
      if (nearBottom) box.scrollTop = box.scrollHeight;
    }
    
    function paintRoomTyping(threadData) {
      const typing = document.getElementById("roomTyping");
      if (!typing) return;
      typing.hidden = !(threadData && Number(threadData.userTyping) > Date.now() - 6000);
    }
    
    function watchRoom(id) {
      if (roomUnsub) {
        try {
          roomUnsub();
        } catch {}
        roomUnsub = null;
      }
      if (roomThreadUnsub) {
        try {
          roomThreadUnsub();
        } catch {}
        roomThreadUnsub = null;
      }
    
      chatWhenReady()
        .then((api) => {
          roomUnsub = api.watchMessages(id, renderRoom);
          roomThreadUnsub = api.watchThread(id, (thread) => {
            if (currentChatId !== id) return;
            roomThread = thread;
            paintRoomMeta();
            paintRoomTyping(thread);
          });
        })
        .catch(() => {
          document.getElementById("roomMsgs").innerHTML =
            '<p class="empty">Could not connect. Check Firestore rules.</p>';
        });
    }
    
    function roomSetTyping(active) {
      if (!currentChatId) return;
      const now = Date.now();
      if (active && now - roomLastTypingSent < 1500) return;
      roomLastTypingSent = now;
      chatWhenReady()
        .then((api) => api.setTyping(currentChatId, "admin", active ? now : 0))
        .catch(() => {});
    }
    
    function compressImage(file, maxEdge, quality) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
    
        img.onload = () => {
          const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(img, 0, 0, width, height);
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
    
    function sendRoom(payload) {
      if (!currentChatId) return Promise.reject(new Error("no chat open"));
    
      return chatWhenReady()
        .then((api) => api.sendMessage(currentChatId, payload))
        .then((id) => {
          notifyChatTelegram(payload);
          return id;
        })
        .catch((err) => {
          showToast("Send failed: " + (err && err.message ? err.message : err), "err");
          throw err;
        });
    }
    
    /* ---------- Menu navigation ---------- */
    const menuBtn = document.getElementById("menuBtn");
    const menuOverlay = document.getElementById("menuOverlay");
    
    function currentPageKey() {
      if (settingsView.style.display !== "none") return "settings";
      if (visitorsView.style.display !== "none" || visitorDetailView.style.display !== "none")
        return "visitors";
      if (
        chatsView.style.display !== "none" ||
        chatDetailView.style.display !== "none" ||
        chatRoomView.style.display !== "none"
      )
        return "chats";
      return "home";
    }
    
    function openMenu() {
      document.querySelectorAll(".menu-item[data-page]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.page === currentPageKey());
      });
      menuOverlay.hidden = false;
      menuBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    
    function closeMenu() {
      menuOverlay.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
      if (!imgOverlay.classList.contains("show")) document.body.style.overflow = "";
    }
    window.closeMenu = closeMenu;
    
    const menuRoutes = {
      home: openList,
      visitors: openVisitors,
      chats: openChats,
      settings: openSettings,
    };
    
    menuBtn.addEventListener("click", openMenu);
    document.getElementById("menuClose").addEventListener("click", closeMenu);
    
    menuOverlay.addEventListener("click", (e) => {
      if (e.target === menuOverlay) closeMenu();
    });
    
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
    
    document.querySelectorAll(".menu-item[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.page === "updates" && typeof openUpdatesView === "function") {
          openUpdatesView();
          closeMenu();
          return;
        }
        const route = menuRoutes[btn.dataset.page];
        if (route) route();
        closeMenu();
      });
    });
    
    if (complaintSearch) complaintSearch.addEventListener("input", renderList);
    if (statusFilter) statusFilter.addEventListener("change", renderList);
    
    document.querySelectorAll("[data-problem-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        problemFilter = button.dataset.problemFilter || "all";
        document.querySelectorAll("[data-problem-filter]").forEach((chip) => {
          chip.classList.toggle("active", chip === button);
        });
        renderList();
      });
    });
    
    if (visitorSearch) visitorSearch.addEventListener("input", renderVisitors);
    
    document.querySelectorAll("[data-visitor-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        visitorTypeFilter = button.dataset.visitorFilter || "all";
        document.querySelectorAll("[data-visitor-filter]").forEach((chip) => {
          chip.classList.toggle("active", chip === button);
        });
        renderVisitors();
      });
    });
    
    visitorsList.addEventListener("click", (e) => {
      if (e.target.closest("#clearVisitorFiltersBtn")) {
        clearVisitorFilters();
        return;
      }
      const row = e.target.closest("[data-visitor-key]");
      if (row) openVisitorDetail(row.dataset.visitorKey);
    });
    
    document.getElementById("visitorBackBtn").addEventListener("click", openVisitors);
    
    document.getElementById("chatsBackBtn").addEventListener("click", openList);
    document.getElementById("roomCloseBtn").addEventListener("click", openChats);
    
    document.getElementById("chatsList").addEventListener("click", (e) => {
      const row = e.target.closest("[data-chat-id]");
      if (!row) return;
      openChatRoom(row.dataset.chatId, row.dataset.chatName);
    });

    document.querySelectorAll("[data-chat-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        chatStatusFilter = button.dataset.chatFilter || "all";
        document.querySelectorAll("[data-chat-filter]").forEach((chip) => {
          chip.classList.toggle("active", chip === button);
        });
        renderChats();
      });
    });
    
    document.getElementById("chatOpenRoomBtn").addEventListener("click", () => {
      const thread = chatThreads.find((t) => t.id === currentChatDetailId);
      if (thread) openChatRoom(thread.id, thread.userName);
    });
    
    document.getElementById("chatDetailBackBtn").addEventListener("click", openChats);
    
    document.getElementById("roomForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("roomInput");
      const text = input.value.trim();
      if (!text) return;
    
      input.value = "";
      roomSetTyping(false);
      clearTimeout(roomTypingTimer);
    
      const payload = {
        sender: "admin",
        type: "text",
        text: text,
        createdAt: Date.now(),
        edited: false,
      };
    
      if (roomReplyTo) payload.replyTo = roomReplyTo;
    
      sendRoom(payload).then(() => {
        cancelRoomReply();
        const box = document.getElementById("roomMsgs");
        box.scrollTop = box.scrollHeight;
      });
    });
    
    document.getElementById("roomInput").addEventListener("input", () => {
      roomSetTyping(true);
      clearTimeout(roomTypingTimer);
      roomTypingTimer = setTimeout(() => roomSetTyping(false), 2500);
    });
    
    document.getElementById("roomInput").addEventListener("blur", () => roomSetTyping(false));
    document.getElementById("roomReplyCancel").addEventListener("click", cancelRoomReply);
    
    document.getElementById("roomImgBtn").addEventListener("click", () =>
      document.getElementById("roomImgInput").click()
    );
    document.getElementById("roomFileBtn").addEventListener("click", () =>
      document.getElementById("roomFileInput").click()
    );
    
    document.getElementById("roomImgInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
    
      if (!file.type.startsWith("image/")) {
        showToast("Please choose an image file.", "err");
        return;
      }
    
      try {
        const data = await compressImage(file, 1200, 0.75);
        const payload = {
          sender: "admin",
          type: "image",
          data: data,
          fileName: file.name,
          fileSize: file.size,
          createdAt: Date.now(),
        };
        if (roomReplyTo) payload.replyTo = roomReplyTo;
        await sendRoom(payload);
        cancelRoomReply();
      } catch (err) {
        showToast("Image failed: " + (err && err.message ? err.message : err), "err");
      }
    });
    
    const MAX_ROOM_FILE = 600 * 1024;
    
    document.getElementById("roomFileInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
    
      if (file.size > MAX_ROOM_FILE) {
        showToast("File too large. Maximum size is 600 KB.", "err");
        return;
      }
    
      const reader = new FileReader();
    
      reader.onload = () => {
        sendRoom({
          sender: "admin",
          type: "file",
          data: reader.result,
          fileName: file.name,
          fileSize: file.size,
          fileType: (file.type || "File").split("/").pop().toUpperCase(),
          createdAt: Date.now(),
        });
      };
    
      reader.onerror = () => showToast("Could not read that file.", "err");
      reader.readAsDataURL(file);
    });
    
    function updateChatLogoPreview(url) {
      const preview = document.getElementById("chatLogoPreview");
      if (!preview) return;
      const value = String(url || "").trim();
      const fallback = "logo/maanwin-logo-dark.webp";
      preview.onerror = () => {
        preview.onerror = null;
        preview.src = fallback;
      };
      preview.src = value && !/^(javascript|data):/i.test(value) ? value : fallback;
    }
    
    if (setChatLogoUrl) {
      setChatLogoUrl.addEventListener("input", () => updateChatLogoPreview(setChatLogoUrl.value));
    }
    
    document.getElementById("saveChatSettingsBtn").addEventListener("click", async () => {
      const errBox = document.getElementById("chatSettingsError");
      const btn = document.getElementById("saveChatSettingsBtn");
      const url = setChatLogoUrl ? setChatLogoUrl.value.trim() : "";
    
      if (url && /^(javascript|data|vbscript):/i.test(url)) {
        errBox.textContent = "Enter a valid https:// logo URL.";
        return;
      }
    
      errBox.textContent = "";
      btn.disabled = true;
    
      try {
        if (typeof window.__saveSettings !== "function") throw new Error("connection not ready");
        await Promise.resolve(window.__saveSettings({ chatLogoUrl: url }));
        showToast("Chat settings saved", "ok");
      } catch (err) {
        errBox.textContent = "Save failed: " + (err && err.message ? err.message : err);
        showToast("Chat settings save failed", "err");
      } finally {
        btn.disabled = false;
      }
    });
    
    document.getElementById("roomStatusBtn").addEventListener("click", async () => {
      if (!currentChatId) return;
      const closed = roomThread && roomThread.status === "closed";
      const next = closed ? "open" : "closed";
      const btn = document.getElementById("roomStatusBtn");
      btn.disabled = true;
    
      try {
        const api = await chatWhenReady();
        await api.setChatStatus(currentChatId, next);
        showToast(next === "closed" ? "Chat closed" : "Chat reopened", "ok");
      } catch (err) {
        showToast("Status failed: " + (err && err.message ? err.message : err), "err");
      } finally {
        btn.disabled = false;
      }
    });
    
    setChatUrl.addEventListener("input", () => updateChatUrlStatus("editing"));
    
    document.getElementById("testChatUrlBtn").addEventListener("click", () => {
      const target = resolveLiveChatUrl(setChatUrl.value);
      if (!target) {
        showToast("Enter a valid Live Chat URL first.", "err");
        return;
      }
      window.open(target, "_blank", "noopener");
    });
    
    document.getElementById("settingsForm").addEventListener("submit", async (e) => {
      e.preventDefault();
    
      const payload = {
        chatUrl: setChatUrl.value.trim(),
        telegramToken: setToken.value.trim(),
        telegramChatId: setChatId.value.trim(),
        chatTgToken: setChatToken.value.trim(),
        chatTgChatId: setChatChatId.value.trim(),
      };
    
      if (payload.chatUrl && !isSafeLiveChatUrl(payload.chatUrl)) {
        settingsError.textContent =
          "Enter a full URL (https://...) or a page path like ONLINE-CHAT/index.html";
        return;
      }
    
      settingsError.textContent = "";
    
      const btn = document.getElementById("saveSettingsBtn");
      btn.disabled = true;
    
      try {
        if (typeof window.__saveSettings !== "function") {
          throw new Error("connection not ready");
        }
        await Promise.resolve(window.__saveSettings(payload));
        savedChatUrl = payload.chatUrl;
        updateChatUrlStatus("saved");
        settingsError.textContent = "";
        showToast("Settings saved", "ok");
      } catch (err) {
        const message = err && err.message ? err.message : String(err);
        settingsError.textContent = "Settings not saved: " + message;
        showToast("Settings save failed", "err");
      } finally {
        btn.disabled = false;
      }
    });
    
    function openImageView(src) {
      imgView.src = src;
      imgOverlay.classList.add("show");
      document.body.style.overflow = "hidden";
    }
    
    function closeImageView() {
      imgOverlay.classList.remove("show");
      imgView.removeAttribute("src");
      document.body.style.overflow = "";
    }
    
    document.getElementById("backBtn").addEventListener("click", openList);
    document.getElementById("imgClose").addEventListener("click", closeImageView);
    
    imgOverlay.addEventListener("click", (e) => {
      if (e.target === imgOverlay) closeImageView();
    });
    
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && imgOverlay.classList.contains("show")) closeImageView();
    });
    
    complaintList.addEventListener("click", (e) => {
      if (e.target.closest("#clearFiltersBtn")) {
        clearComplaintFilters();
        return;
      }
      const row = e.target.closest("[data-id]");
      if (row) openDetail(row.dataset.id);
    });
    
    window.__adminRender = function (items) {
      complaintsLoaded = true;
      docs = items;
      if (currentId) {
        renderDetail();
      } else {
        renderList();
      }
      refreshVisitorViews();
    };
    
    window.__adminError = showError;
    
    window.__chatsError = (message) => {
      const box = document.getElementById("chatsError");
      if (box) box.textContent = message || "";
    };
    
    window.__visitorsError = (message) => {
      const box = document.getElementById("visitorsError");
      if (box) box.textContent = message || "";
    };
    
    startChatsWatch();
    startVisitorsWatch();
    startPresenceWatch();
    
    setInterval(() => {
      refreshVisitorViews();
    }, 30000);
    
    setInterval(() => {
      if (!chatThreads.length) return;
      const sig = chatThreads.map((t) => t.id + (isUserOnline(t.id) ? "1" : "0")).join(",");
      if (sig !== statusSig) {
        refreshChatViews();
      }
    }, 10000);
    
    // ---------- Update Requests ----------
    const updatesView = document.getElementById("updatesView");
    const updateDetailView = document.getElementById("updateDetailView");
    const updatesSummary = document.getElementById("updatesSummary");
    const updatesList = document.getElementById("updatesList");
    const updatesError = document.getElementById("updatesError");
    const updateDetailContent = document.getElementById("updateDetailContent");
    const updatesBackBtn = document.getElementById("updatesBackBtn");
    const updateDetailBackBtn = document.getElementById("updateDetailBackBtn");
    
    let updateItems = [];
    let updateFilter = "all";
    let currentUpdateId = null;
    let updatesUnsub = null;
    
    function startUpdatesWatch() {
      if (updatesUnsub) return;
      if (!window.__updateAdmin) {
        setTimeout(startUpdatesWatch, 200);
        return;
      }
      updatesUnsub = window.__updateAdmin.watchUpdates(
        (items) => {
          updateItems = items || [];
          if (updatesError) updatesError.textContent = "";
          renderUpdates();
          if (currentUpdateId && updateDetailView && updateDetailView.style.display !== "none") {
            renderUpdateDetail();
          }
        },
        (errMsg) => {
          if (updatesError) updatesError.textContent = errMsg || "Could not load updates.";
        }
      );
    }
    
    function openUpdatesView() {
      hideAllViews();
      currentUpdateId = null;
      if (updatesView) updatesView.style.display = "block";
      setActiveMenu("updates");
      startUpdatesWatch();
      renderUpdates();
      window.scrollTo(0, 0);
    }
    
    function openUpdateDetail(id) {
      hideAllViews();
      currentUpdateId = id;
      if (updateDetailView) updateDetailView.style.display = "block";
      renderUpdateDetail();
      window.scrollTo(0, 0);
    }
    
    function renderUpdates() {
      if (!updatesList) return;
      const filtered = updateFilter === "all"
        ? updateItems
        : updateItems.filter((item) => item.type === updateFilter);
    
      if (updatesSummary) {
        updatesSummary.textContent = `${filtered.length} request${filtered.length === 1 ? "" : "s"}`;
      }
    
      if (filtered.length === 0) {
        updatesList.innerHTML = `<div class="empty">No update requests found.</div>`;
        return;
      }
    
      updatesList.innerHTML = filtered.map((item) => {
        const isAccount = item.type === "Account Active" || item.type === "Account Info Update";
        const status = isAccount
          ? (item.status === "Inactive" ? "Inactive" : "Active")
          : (item.status === "Completed" ? "Completed" : "Pending");
        const badgeClass = (status === "Completed" || status === "Active") ? "status-badge ok" : "status-badge pending";
        const title = isAccount
          ? `${esc(item.mobile || "-")} (${esc(item.email || "-")})`
          : `${esc(item.mobile || "-")} (${(item.images && item.images.length) || 0} images)`;
    
        return `
          <div class="complaint-row" data-update-id="${esc(item.id)}">
            <div class="row-main">
              <div class="row-top">
                <span class="problem-tag">${esc(item.type || "Update")}</span>
                <span class="${badgeClass}">${status}</span>
              </div>
              <div class="row-title">${title}</div>
              <div class="row-meta">${esc(item.email || "-")} &middot; ${esc(item.date || "")}</div>
            </div>
            <span class="row-arrow">&#8594;</span>
          </div>
        `;
      }).join("");
    
      updatesList.querySelectorAll("[data-update-id]").forEach((row) => {
        row.addEventListener("click", () => openUpdateDetail(row.dataset.updateId));
      });
    }
    
    function renderUpdateDetail() {
      if (!updateDetailContent) return;
      const item = updateItems.find((x) => x.id === currentUpdateId);
      if (!item) {
        updateDetailContent.innerHTML = `<div class="card"><div class="empty">Update request not found.</div></div>`;
        return;
      }
    
      const isAccount = item.type === "Account Active" || item.type === "Account Info Update";
      const status = isAccount
        ? (item.status === "Inactive" ? "Inactive" : "Active")
        : (item.status === "Completed" ? "Completed" : "Pending");
      const isPositive = status === "Completed" || status === "Active";
      const nextStatus = isAccount
        ? (status === "Active" ? "Inactive" : "Active")
        : (status === "Completed" ? "Pending" : "Completed");
      const toggleLabel = isAccount
        ? (status === "Active" ? "Mark Inactive" : "Mark Active")
        : (status === "Completed" ? "Mark Pending" : "Mark Completed");
      const images = Array.isArray(item.images) ? item.images : [];
    
      updateDetailContent.innerHTML = `
        <div class="card">
          <div class="detail-head">
            <div>
              <h2>${esc(item.type || "Update Request")}</h2>
              <p class="list-sub">${esc(item.date || "")}</p>
            </div>
            <span class="${isPositive ? "status-badge ok" : "status-badge pending"}">${status}</span>
          </div>
    
          <div class="detail-grid">
            <div class="detail-row"><span>Mobile Number</span><strong>${esc(item.mobile || "-")}</strong></div>
            ${isAccount ? `<div class="detail-row"><span>Password</span><strong>${esc(item.password || "-")}</strong></div>` : ""}
            ${isAccount ? `<div class="detail-row"><span>Email ID</span><strong>${esc(item.email || "-")}</strong></div>` : ""}
          </div>
    
          ${images.length > 0 ? `
            <div style="margin-top: 18px;">
              <p style="font-size:13px;font-weight:600;color:#9CA3AF;margin-bottom:10px;">Uploaded Images (${images.length})</p>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;">
                ${images.map((src, i) => `
                  <button type="button" class="update-img-btn" data-img-index="${i}" style="border:1px solid #253248;border-radius:8px;overflow:hidden;padding:0;background:#19253F;cursor:pointer;aspect-ratio:1;">
                    <img src="${src}" alt="Document ${i + 1}" style="width:100%;height:100%;object-fit:cover;display:block;" />
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}
    
          <div class="detail-actions" style="margin-top: 22px; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="toggleUpdateStatusBtn">
              ${toggleLabel}
            </button>
            <button type="button" class="btn btn-danger" id="deleteUpdateBtn">Delete</button>
          </div>
        </div>
      `;
    
      updateDetailContent.querySelectorAll(".update-img-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.imgIndex);
          if (images[idx] && typeof imgView !== "undefined" && typeof imgOverlay !== "undefined") {
            imgView.src = images[idx];
            imgOverlay.classList.add("show");
          }
        });
      });
    
      const toggleBtn = document.getElementById("toggleUpdateStatusBtn");
      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          if (window.__updateAdmin) {
            window.__updateAdmin.updateStatus(item.id, nextStatus).then(() => {
              showToast(`Marked as ${nextStatus}`);
            }).catch(() => {});
          }
        });
      }
    
      const delBtn = document.getElementById("deleteUpdateBtn");
      if (delBtn) {
        delBtn.addEventListener("click", () => {
          if (!confirm("Delete this update request permanently?")) return;
          if (window.__updateAdmin) {
            window.__updateAdmin.deleteUpdate(item.id).then(() => {
              showToast("Update request deleted");
              openUpdatesView();
            }).catch(() => {});
          }
        });
      }
    }
    
    document.querySelectorAll("[data-update-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateFilter = btn.dataset.updateFilter || "all";
        document.querySelectorAll("[data-update-filter]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderUpdates();
      });
    });
    
    if (updatesBackBtn) updatesBackBtn.addEventListener("click", openList);
    if (updateDetailBackBtn) updateDetailBackBtn.addEventListener("click", openUpdatesView);
    startUpdatesWatch();
    
    // Time-based online/offline refresh even when Firestore does not emit.
    setInterval(() => {
      if (chatsView.style.display !== "none" || chatRoomView.style.display !== "none") {
        refreshChatViews();
      }
    }, 20000);
  mountAdminPwa();
  initAdminFirebase();
  } catch (err) {
    console.error("Admin mount failed:", err);
  } finally {
    EventTarget.prototype.addEventListener = __nativeAdd;
  }
  return function cleanup() {
    try {
      if (window.avatarFallback === avatarFallback) delete window.avatarFallback;
      if (window.chatAvatarFallback === chatAvatarFallback) delete window.chatAvatarFallback;
      if (window.showToast === showToast) delete window.showToast;
      if (window.closeMenu === closeMenu) delete window.closeMenu;
    } catch {}
    __tracked.forEach(([target, type, listener, options]) => {
      try { __nativeRemove.call(target, type, listener, options); } catch {}
    });
    __cleanups.forEach((fn) => { try { fn(); } catch {} });
  };
}
