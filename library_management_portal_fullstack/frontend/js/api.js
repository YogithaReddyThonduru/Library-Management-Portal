/* Shared frontend helpers for the Digital Library Portal. */
const API_BASE = "/api";
const TOKEN_KEY = "dlp_access_token";
const USER_KEY = "dlp_user";

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function getSavedUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); }
    catch { return null; }
}

function saveSession(data) {
    localStorage.setItem(TOKEN_KEY, data.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

async function apiFetch(path, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let body = options.body;
    if (body !== undefined && body !== null && !(body instanceof FormData) && typeof body !== "string") {
        headers.set("Content-Type", "application/json");
        body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, { ...options, headers, body });
    } catch (error) {
        throw new Error("Unable to reach the API. Start the FastAPI server and check that MongoDB is running.");
    }

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await response.json() : await response.text();
    if (!response.ok) {
        const message = (data && typeof data === "object" && data.detail) ? data.detail : `Request failed (${response.status}).`;
        if (response.status === 401 && !path.startsWith("/auth/login") && !path.startsWith("/auth/register")) {
            clearSession();
        }
        throw new Error(message);
    }
    return data;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function formatDate(value, includeTime = false) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    const options = includeTime
        ? { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
        : { day: "2-digit", month: "short", year: "numeric" };
    return date.toLocaleString("en-IN", options);
}

function showMessage(message, type = "info") {
    let toast = document.getElementById("appToast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "appToast";
        toast.style.cssText = "position:fixed;right:20px;bottom:20px;z-index:99999;max-width:360px;padding:14px 18px;border-radius:12px;background:#1f2937;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.2);font:500 14px Poppins,Arial,sans-serif;";
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.background = type === "error" ? "#b91c1c" : type === "success" ? "#166534" : "#1f2937";
    toast.style.display = "block";
    clearTimeout(showMessage._timer);
    showMessage._timer = setTimeout(() => { toast.style.display = "none"; }, 3500);
}

async function requireAuth(role = null) {
    if (!getToken()) {
        window.location.href = "login.html";
        return null;
    }
    try {
        const user = await apiFetch("/auth/me");
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        if (role && user.role !== role) {
            window.location.href = user.role === "admin" ? "admin_dashboard.html" : "user_dashboard.html";
            return null;
        }
        return user;
    } catch (error) {
        clearSession();
        window.location.href = "login.html";
        return null;
    }
}

function bindThemeButton() {
    const button = document.getElementById("themeBtn");
    if (!button) return;
    const apply = () => {
        const dark = localStorage.getItem("theme") === "dark";
        document.body.classList.toggle("dark-mode", dark);
        button.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        if (!button.querySelector("i")) button.textContent = dark ? "☀️" : "🌙";
    };
    apply();
    button.addEventListener("click", () => {
        const dark = !document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", dark ? "dark" : "light");
        apply();
    });
}

function logout() {
    clearSession();
    window.location.href = "landing.html";
}

document.addEventListener("DOMContentLoaded", () => {
    bindThemeButton();
    document.getElementById("logoutBtn")?.addEventListener("click", logout);
});
