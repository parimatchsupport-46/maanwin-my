import "../styles/other-request.css";
import { initOtherRequestFirebase } from "../firebase/otherRequestFirebase.js";
import { initVisitorTracker } from "../firebase/visitorTracker.js";

// Auto-ported from other-request/other-request.js; runs inside React page effect.
export function mountOtherRequest() {
  const __cleanups = [];
  const __nativeAdd = EventTarget.prototype.addEventListener;
  const __nativeRemove = EventTarget.prototype.removeEventListener;
  const __tracked = [];
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    __tracked.push([this, type, listener, options]);
    return __nativeAdd.call(this, type, listener, options);
  };
  try {
    const menuBtn = document.getElementById("menuBtn");
    const menuOverlay = document.getElementById("menuOverlay");
    const menuClose = document.getElementById("menuClose");
    
    const choiceView = document.getElementById("choiceView");
    const accountInfoView = document.getElementById("accountInfoView");
    const documentsView = document.getElementById("documentsView");
    
    const chooseAccountInfo = document.getElementById("chooseAccountInfo");
    const chooseDocuments = document.getElementById("chooseDocuments");
    const accountBackBtn = document.getElementById("accountBackBtn");
    const docBackBtn = document.getElementById("docBackBtn");
    
    const accountInfoForm = document.getElementById("accountInfoForm");
    const accUsername = document.getElementById("accUsername");
    const accMobile = document.getElementById("accMobile");
    const accPassword = document.getElementById("accPassword");
    const accEmail = document.getElementById("accEmail");
    const accFormError = document.getElementById("accFormError");
    const accSubmitBtn = document.getElementById("accSubmitBtn");
    
    const documentsForm = document.getElementById("documentsForm");
    const docMobile = document.getElementById("docMobile");
    const docImagesInput = document.getElementById("docImages");
    const docUploadBox = document.getElementById("docUploadBox");
    const docUploadText = document.getElementById("docUploadText");
    const docUploadAction = document.getElementById("docUploadAction");
    const docImageList = document.getElementById("docImageList");
    const docFormError = document.getElementById("docFormError");
    const docSubmitBtn = document.getElementById("docSubmitBtn");
    
    const popupOverlay = document.getElementById("popupOverlay");
    const closePopup = document.getElementById("closePopup");
    
    const MAX_IMAGES = 5;
    let selectedFiles = [];
    let settingsData = {};
    let settingsStarted = false;
    
    function startSettingsWatch() {
      if (settingsStarted) return;
      if (window.__watchSettings) {
        settingsStarted = true;
        window.__watchSettings((data) => {
          settingsData = data || {};
        });
      } else {
        setTimeout(startSettingsWatch, 200);
      }
    }
    startSettingsWatch();
    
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
    menuClose.addEventListener("click", closeMenu);
    menuOverlay.addEventListener("click", (e) => {
      if (e.target === menuOverlay) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
    
    function showView(view) {
      choiceView.style.display = "none";
      accountInfoView.style.display = "none";
      documentsView.style.display = "none";
      view.style.display = "block";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    
    chooseAccountInfo.addEventListener("click", () => showView(accountInfoView));
    chooseDocuments.addEventListener("click", () => showView(documentsView));
    accountBackBtn.addEventListener("click", () => showView(choiceView));
    docBackBtn.addEventListener("click", () => showView(choiceView));
    
    function isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    
    function isValidMobile(mobile) {
      return /^\d{10}$/.test(mobile);
    }
    
    function renderSelectedImages() {
      docImageList.innerHTML = "";
      if (selectedFiles.length === 0) {
        docUploadBox.classList.remove("has-file");
        docUploadText.textContent = "Select up to 5 images";
        docUploadAction.textContent = "Choose";
        return;
      }
    
      docUploadBox.classList.add("has-file");
      docUploadBox.classList.remove("upload-error");
      docUploadText.textContent = `${selectedFiles.length} of ${MAX_IMAGES} image${selectedFiles.length > 1 ? "s" : ""} selected`;
      docUploadAction.textContent = selectedFiles.length >= MAX_IMAGES ? "Max 5" : "Add More";
    
      selectedFiles.forEach((item, index) => {
        const wrap = document.createElement("div");
        wrap.className = "image-thumb";
    
        const img = document.createElement("img");
        img.src = item.previewUrl;
        img.alt = item.file.name;
    
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "image-remove";
        removeBtn.setAttribute("aria-label", "Remove image");
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => {
          URL.revokeObjectURL(item.previewUrl);
          selectedFiles.splice(index, 1);
          renderSelectedImages();
        });
    
        wrap.appendChild(img);
        wrap.appendChild(removeBtn);
        docImageList.appendChild(wrap);
      });
    }
    
    docImagesInput.addEventListener("change", () => {
      const incoming = Array.from(docImagesInput.files || []);
      docImagesInput.value = "";
      if (incoming.length === 0) return;
    
      docFormError.textContent = "";
      docUploadBox.classList.remove("upload-error");
    
      for (const file of incoming) {
        if (!file.type || !file.type.startsWith("image/")) {
          docFormError.textContent = "Please select image files only.";
          docUploadBox.classList.add("upload-error");
          continue;
        }
        if (selectedFiles.length >= MAX_IMAGES) {
          docFormError.textContent = "Maximum 5 images can be uploaded at once.";
          break;
        }
        selectedFiles.push({
          file,
          previewUrl: URL.createObjectURL(file),
        });
      }
    
      renderSelectedImages();
    });
    
    function compressImage(file) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const maxSide = 820;
            let { width, height } = img;
            if (width > maxSide || height > maxSide) {
              if (width > height) {
                height = Math.round((height * maxSide) / width);
                width = maxSide;
              } else {
                width = Math.round((width * maxSide) / height);
                height = maxSide;
              }
            }
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.7));
          };
          img.onerror = () => resolve(typeof reader.result === "string" ? reader.result : "");
          img.src = reader.result;
        };
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });
    }
    
    function saveLocalUpdate(entry) {
      try {
        const existing = JSON.parse(localStorage.getItem("sentUpdates") || "[]");
        existing.unshift(entry);
        localStorage.setItem("sentUpdates", JSON.stringify(existing.slice(0, 30)));
      } catch {}
    }
    
    function sendTelegramUpdateAlert(entry) {
      if (!settingsData.tgToken || !settingsData.tgChatId || !window.__sendTelegram) return;
      const lines = [
        `New ${entry.type}`,
        entry.username ? `Username: ${entry.username}` : "",
        `Mobile: ${entry.mobile}`,
        `Email: ${entry.email}`,
        entry.images && entry.images.length ? `Images: ${entry.images.length}` : "",
      ].filter(Boolean);
      window.__sendTelegram(settingsData.tgToken, settingsData.tgChatId, lines.join("\n"));
    }
    
    accountInfoForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      accFormError.textContent = "";
      [accMobile, accPassword, accEmail].forEach((el) => el.classList.remove("invalid"));
    
      const mobile = accMobile.value.trim();
      const password = accPassword.value;
      const email = accEmail.value.trim();
    
      let valid = true;
      if (!isValidMobile(mobile)) { accMobile.classList.add("invalid"); valid = false; }
      if (!password) { accPassword.classList.add("invalid"); valid = false; }
      if (!isValidEmail(email)) { accEmail.classList.add("invalid"); valid = false; }
    
      if (!valid) {
        accFormError.textContent = "Please fill all fields correctly (10-digit mobile and valid email).";
        return;
      }
    
      accSubmitBtn.disabled = true;
      accSubmitBtn.textContent = "Submitting...";
    
      const payload = {
        type: "Account Active",
        mobile,
        password,
        email,
        status: "Active",
        createdAt: Date.now(),
        date: new Date().toLocaleString("en-IN"),
      };
    
      saveLocalUpdate(payload);
      localStorage.setItem("maanwinAccountStatus", "active");
      const accountActiveDot = document.getElementById("accountActiveDot");
      if (accountActiveDot) accountActiveDot.hidden = true;
    
      if (window.__sendUpdateRequest) {
        window.__sendUpdateRequest(payload)
          .then((docId) => {
            if (docId) localStorage.setItem("maanwinAccountId", docId);
          })
          .catch(() => {});
      }
      sendTelegramUpdateAlert(payload);
    
      setTimeout(() => {
        accSubmitBtn.disabled = false;
        accSubmitBtn.textContent = "Active Account";
        accountInfoForm.reset();
        popupOverlay.classList.add("show");
      }, 1200);
    });
    
    documentsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      docFormError.textContent = "";
      docMobile.classList.remove("invalid");
      docUploadBox.classList.remove("upload-error");
    
      const mobile = docMobile.value.trim();
    
      let valid = true;
      if (!isValidMobile(mobile)) { docMobile.classList.add("invalid"); valid = false; }
      if (selectedFiles.length === 0) {
        docUploadBox.classList.add("upload-error");
        valid = false;
      }
    
      if (!valid) {
        docFormError.textContent = "Please enter a 10-digit mobile number and select 1 to 5 images.";
        return;
      }
    
      docSubmitBtn.disabled = true;
      docSubmitBtn.textContent = "Submitting...";
    
      const images = [];
      for (const item of selectedFiles) {
        const dataUrl = await compressImage(item.file);
        if (dataUrl) images.push(dataUrl);
      }
    
      const payload = {
        type: "Documents Update",
        mobile,
        images,
        status: "Pending",
        createdAt: Date.now(),
        date: new Date().toLocaleString("en-IN"),
      };
    
      saveLocalUpdate(payload);
      if (window.__sendUpdateRequest) {
        window.__sendUpdateRequest(payload).catch(() => {});
      }
      sendTelegramUpdateAlert(payload);
    
      setTimeout(() => {
        docSubmitBtn.disabled = false;
        docSubmitBtn.textContent = "Submit Request";
        documentsForm.reset();
        selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        selectedFiles = [];
        renderSelectedImages();
        popupOverlay.classList.add("show");
      }, 1200);
    });
    
    function dismissPopup() {
      popupOverlay.classList.remove("show");
      showView(choiceView);
    }
    
    closePopup.addEventListener("click", dismissPopup);
    popupOverlay.addEventListener("click", (e) => {
      if (e.target === popupOverlay) dismissPopup();
    });
    
    const accountActiveDotEl = document.getElementById("accountActiveDot");
    if (accountActiveDotEl) {
      accountActiveDotEl.hidden = localStorage.getItem("maanwinAccountStatus") === "active";
    }
  initOtherRequestFirebase();
  initVisitorTracker();
  } catch (err) {
    console.error("OtherRequest mount failed:", err);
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
