document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("signupForm");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");
    const profileInput = document.getElementById("profile");
    const phoneInput = document.getElementById("phone");

    function bindToggle(input, icon) {
        if (!input || !icon) return;
        icon.addEventListener("click", () => {
            const visible = input.type === "password";
            input.type = visible ? "text" : "password";
            icon.classList.toggle("fa-eye", !visible);
            icon.classList.toggle("fa-eye-slash", visible);
        });
    }
    bindToggle(password, document.getElementById("togglePassword"));
    bindToggle(confirmPassword, document.getElementById("toggleConfirmPassword"));

    phoneInput?.addEventListener("input", () => { phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10); });

    async function readAvatar() {
        const file = profileInput?.files?.[0];
        if (!file) return null;
        if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
        if (file.size > 1024 * 1024) throw new Error("Profile picture must be smaller than 1 MB.");
        return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error("Could not read the selected image."));
            reader.readAsDataURL(file);
        });
    }

    form?.addEventListener("submit", async event => {
        event.preventDefault();
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = phoneInput.value.trim();
        const pass = password.value;
        const confirm = confirmPassword.value;
        if (name.length < 3) return showMessage("Name should contain at least 3 characters.", "error");
        if (!/^\d{10}$/.test(phone)) return showMessage("Phone number must contain exactly 10 digits.", "error");
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(pass)) {
            return showMessage("Password needs 8+ characters, uppercase, lowercase, a number and a special character.", "error");
        }
        if (pass !== confirm) return showMessage("Passwords do not match.", "error");

        const button = form.querySelector("button[type='submit']");
        button.disabled = true;
        try {
            const avatar = await readAvatar();
            const result = await apiFetch("/auth/register", {
                method: "POST",
                body: { name, email, phone, password: pass, avatar }
            });
            saveSession(result);
            showMessage("Your account was created successfully.", "success");
            window.location.href = "user_dashboard.html";
        } catch (error) {
            showMessage(error.message, "error");
        } finally {
            button.disabled = false;
        }
    });

    document.querySelector(".google-btn")?.addEventListener("click", () => {
        showMessage("Google sign-up is not configured. Create an account using the form.");
    });
});
