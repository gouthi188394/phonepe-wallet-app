const STORAGE_KEY_SESSION = "photoGallery_session";
const STORAGE_KEY_UPLOADS = "photoGallery_uploads";
const DEFAULT_FOLDER_PHOTOS = [
    { id: "folder-1", name: "1st .jpg", src: "1st%20.jpg", reaction: "" },
    { id: "folder-2", name: "2nd.jpg", src: "2nd.jpg", reaction: "" },
    { id: "folder-3", name: "3rd.jpg", src: "3rd.jpg", reaction: "" },
    { id: "folder-4", name: "4th.jpg", src: "4th.jpg", reaction: "" },
    { id: "folder-5", name: "5th.jpg", src: "5th.jpg", reaction: "" },
];

const loginContainer = document.getElementById("loginContainer");
const galleryContainer = document.getElementById("galleryContainer");
const loginForm = document.getElementById("loginForm");
const logoutBtn = document.getElementById("logoutBtn");
const userName = document.getElementById("userName");
const loginError = document.getElementById("loginError");
const emptyState = document.getElementById("emptyState");
const selectedPhotoPanel = document.getElementById("selectedPhotoPanel");
const selectedPhotoImage = document.getElementById("selectedPhotoImage");
const selectedPhotoCount = document.getElementById("selectedPhotoCount");
const selectedPhotoName = document.getElementById("selectedPhotoName");
const selectedPhotoStatus = document.getElementById("selectedPhotoStatus");
const nextBtn = document.getElementById("nextBtn");
const loveBtn = document.getElementById("loveBtn");
const notInterestedBtn = document.getElementById("notInterestedBtn");

const VALID_EMAIL = "honey1178@gmail.com";
const VALID_PASSWORD = "Honey123@";

let uploads = [];
let currentPhotoIndex = 0;

function init() {
    attachEventListeners();
    loadUploads();
    restoreSession();
    renderViewer();
}

function attachEventListeners() {
    loginForm.addEventListener("submit", handleLogin);
    logoutBtn.addEventListener("click", logout);
    nextBtn.addEventListener("click", showNextPhoto);
    loveBtn.addEventListener("click", () => updatePhotoReaction("loved"));
    notInterestedBtn.addEventListener("click", () => updatePhotoReaction("not_interested"));
}

function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        setLoginError("Enter both email and password.");
        return;
    }

    if (!isValidLogin(email, password)) {
        setLoginError("Invalid email or password.");
        return;
    }

    clearLoginError();
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify({ email }));
    login(email);
}

function restoreSession() {
    const session = localStorage.getItem(STORAGE_KEY_SESSION);

    if (!session) {
        return;
    }

    try {
        const { email } = JSON.parse(session);
        if (email === VALID_EMAIL) {
            login(email);
        } else {
            localStorage.removeItem(STORAGE_KEY_SESSION);
        }
    } catch (error) {
        localStorage.removeItem(STORAGE_KEY_SESSION);
    }
}

function login(email) {
    clearLoginError();
    userName.textContent = `Welcome, ${email}`;
    loginContainer.classList.add("hidden");
    galleryContainer.classList.remove("hidden");
}

function logout() {
    localStorage.removeItem(STORAGE_KEY_SESSION);
    loginForm.reset();
    loginContainer.classList.remove("hidden");
    galleryContainer.classList.add("hidden");
    document.getElementById("email").focus();
}

function isValidLogin(email, password) {
    return email === VALID_EMAIL && password === VALID_PASSWORD;
}

function setLoginError(message) {
    loginError.textContent = message;
    loginError.classList.remove("hidden");
}

function clearLoginError() {
    loginError.textContent = "";
    loginError.classList.add("hidden");
}

function loadUploads() {
    const savedUploads = localStorage.getItem(STORAGE_KEY_UPLOADS);

    if (!savedUploads) {
        uploads = [...DEFAULT_FOLDER_PHOTOS];
        currentPhotoIndex = 0;
        return;
    }

    try {
        uploads = JSON.parse(savedUploads);
        mergeDefaultFolderPhotos();
        currentPhotoIndex = 0;
    } catch (error) {
        uploads = [...DEFAULT_FOLDER_PHOTOS];
        currentPhotoIndex = 0;
        localStorage.removeItem(STORAGE_KEY_UPLOADS);
    }
}

function saveUploads() {
    localStorage.setItem(STORAGE_KEY_UPLOADS, JSON.stringify(uploads));
}

function mergeDefaultFolderPhotos() {
    const existingIds = new Set(uploads.map((photo) => photo.id));
    const missingDefaults = DEFAULT_FOLDER_PHOTOS.filter((photo) => !existingIds.has(photo.id));
    if (missingDefaults.length) {
        uploads = [...uploads, ...missingDefaults];
    }
}

function renderViewer() {
    emptyState.classList.toggle("hidden", uploads.length > 0);
    renderSelectedPhoto();
}

function renderSelectedPhoto() {
    const selectedPhoto = uploads[currentPhotoIndex];

    if (!selectedPhoto) {
        selectedPhotoPanel.classList.add("hidden");
        return;
    }

    selectedPhotoPanel.classList.remove("hidden");
    selectedPhotoImage.src = selectedPhoto.src;
    selectedPhotoImage.alt = selectedPhoto.name;
    selectedPhotoCount.textContent = `Photo ${currentPhotoIndex + 1} of ${uploads.length}`;
    selectedPhotoName.textContent = selectedPhoto.name;
    selectedPhotoStatus.textContent = `Status: ${formatReaction(selectedPhoto.reaction)}`;
    selectedPhotoStatus.className = `selected-photo-status ${reactionClass(selectedPhoto.reaction)}`.trim();
}

function updatePhotoReaction(reaction) {
    if (!uploads[currentPhotoIndex]) {
        return;
    }

    uploads[currentPhotoIndex].reaction = reaction;
    saveUploads();
    renderViewer();
    showFeedback(reaction === "loved" ? "Marked as loved" : "Marked as not interested");
}

function showNextPhoto() {
    if (!uploads.length) {
        return;
    }

    currentPhotoIndex = (currentPhotoIndex + 1) % uploads.length;
    renderViewer();
}

function formatReaction(reaction) {
    if (reaction === "loved") {
        return "Loved";
    }

    if (reaction === "not_interested") {
        return "Not Interested";
    }

    return "No reaction yet";
}

function reactionClass(reaction) {
    if (reaction === "loved") {
        return "status-loved";
    }

    if (reaction === "not_interested") {
        return "status-skipped";
    }

    return "";
}

function escapeHtml(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function showFeedback(message) {
    const feedback = document.createElement("div");
    feedback.textContent = message;
    feedback.style.cssText = `
        position: fixed;
        top: 18px;
        right: 18px;
        padding: 12px 18px;
        border-radius: 12px;
        background: rgba(47, 42, 36, 0.92);
        color: #fff;
        font-weight: 700;
        z-index: 1000;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
    `;

    document.body.appendChild(feedback);
    setTimeout(() => feedback.remove(), 1800);
}

init();
