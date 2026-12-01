document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const passwordInput = document.getElementById("password");
    const toggle = document.getElementById("togglePassword");
    const emailInput = document.getElementById("email");
    const remember = document.querySelector(".options input[type='checkbox']");

    const rememberedEmail = localStorage.getItem("rememberEmail");
    if (rememberedEmail && emailInput && remember) {
        emailInput.value = rememberedEmail;
        remember.checked = true;
    }

    if (toggle && passwordInput) {
        toggle.addEventListener("click", () => {
            const visible = passwordInput.type === "password";
            passwordInput.type = visible ? "text" : "password";
            toggle.classList.toggle("fa-eye", !visible);
            toggle.classList.toggle("fa-eye-slash", visible);
        });
    }

    remember?.addEventListener("change", () => {
        if (remember.checked) localStorage.setItem("rememberEmail", emailInput.value.trim());
        else localStorage.removeItem("rememberEmail");
    });
    emailInput?.addEventListener("input", () => {
        if (remember?.checked) localStorage.setItem("rememberEmail", emailInput.value.trim());
    });

    form?.addEventListener("submit", async event => {
        event.preventDefault();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        if (password.length < 8) return showMessage("Password must contain at least 8 characters.", "error");
        const button = form.querySelector("button[type='submit']");
        button.disabled = true;
        try {
            const result = await apiFetch("/auth/login", { method: "POST", body: { email, password } });
            saveSession(result);
            showMessage("Login successful. Redirecting…", "success");
            window.location.href = result.user.role === "admin" ? "admin_dashboard.html" : "user_dashboard.html";
        } catch (error) {
            showMessage(error.message, "error");
        } finally {
            button.disabled = false;
        }
    });

    document.querySelector(".google-btn")?.addEventListener("click", () => {
        showMessage("Google sign-in is not configured. Use your email and password.");
    });
    document.querySelector(".options a")?.addEventListener("click", event => {
        event.preventDefault();
        showMessage("Password reset is not configured yet. Contact your library administrator.");
    });
});
