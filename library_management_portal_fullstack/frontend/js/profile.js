document.addEventListener("DOMContentLoaded", async () => {
    const user = await requireAuth("user");
    if (!user) return;
    const image = document.getElementById("profileImage");
    const upload = document.getElementById("uploadImage");
    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");
    const department = document.getElementById("department");
    const editButton = document.getElementById("editBtn");
    const saveButton = document.getElementById("saveBtn");
    let avatarData = user.avatar || null;

    function setEditing(editing) {
        name.readOnly = !editing;
        phone.readOnly = !editing;
        department.readOnly = !editing;
        saveButton.disabled = !editing;
        saveButton.style.opacity = editing ? "1" : ".55";
        saveButton.style.cursor = editing ? "pointer" : "not-allowed";
    }

    function displayProfile(profile) {
        name.value = profile.name || "";
        email.value = profile.email || "";
        phone.value = profile.phone || "";
        department.value = profile.department || "Not specified";
        image.src = profile.avatar || "../images/default-avatar.svg";
        avatarData = profile.avatar || null;
    }

    displayProfile(user);
    setEditing(false);
    saveButton.style.display = "none";

    editButton?.addEventListener("click", () => {
        setEditing(true);
        saveButton.style.display = "flex";
        name.focus();
    });

    upload?.addEventListener("change", async () => {
        const file = upload.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/") || file.size > 1024 * 1024) {
            showMessage("Choose an image smaller than 1 MB.", "error");
            upload.value = "";
            return;
        }
        try {
            avatarData = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error("Could not read image."));
                reader.readAsDataURL(file);
            });
            image.src = avatarData;
            setEditing(true);
            saveButton.style.display = "flex";
        } catch (error) { showMessage(error.message, "error"); }
    });

    saveButton?.addEventListener("click", async () => {
        if (name.value.trim().length < 3) return showMessage("Name must contain at least 3 characters.", "error");
        if (!/^\d{10}$/.test(phone.value.trim())) return showMessage("Phone number must contain exactly 10 digits.", "error");
        saveButton.disabled = true;
        try {
            const updated = await apiFetch("/auth/me", {
                method: "PUT",
                body: { name: name.value.trim(), phone: phone.value.trim(), department: department.value.trim(), avatar: avatarData }
            });
            localStorage.setItem("dlp_user", JSON.stringify(updated));
            displayProfile(updated);
            setEditing(false);
            saveButton.style.display = "none";
            showMessage("Profile updated successfully.", "success");
        } catch (error) {
            showMessage(error.message, "error");
            saveButton.disabled = false;
        }
    });

    try {
        const loans = await apiFetch("/loans/mine");
        const active = loans.filter(loan => ["borrowed", "return_requested"].includes(loan.status)).length;
        const total = loans.filter(loan => ["borrowed", "return_requested", "returned"].includes(loan.status)).length;
        const fine = loans.reduce((sum, loan) => sum + Number(loan.fine || 0), 0);
        const values = {
            totalBooksBorrowed: total, currentlyBorrowed: active, borrowLimit: `${Math.max(0, 5 - active)} / 5`,
            pendingFine: `₹${fine}`, memberSinceSummary: formatDate(user.created_at), accountStatus: "Active", lastLogin: formatDate(user.last_login, true)
        };
        Object.entries(values).forEach(([id, value]) => { const node = document.getElementById(id); if (node) node.textContent = value; });
        const activity = document.getElementById("profileActivities");
        if (activity) {
            activity.innerHTML = "";
            loans.slice(0, 4).forEach(loan => {
                const row = document.createElement("div"); row.className = "activity-item";
                row.innerHTML = `<i class="fa-solid fa-book-open"></i><span>${escapeHtml(loan.status.replaceAll("_", " "))}: <strong>${escapeHtml(loan.book?.title || "Book")}</strong></span>`;
                activity.appendChild(row);
            });
            if (!loans.length) activity.innerHTML = "<p>No recent activity.</p>";
        }
    } catch (error) { showMessage(error.message, "error"); }
});
