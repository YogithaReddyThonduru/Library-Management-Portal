document.addEventListener("DOMContentLoaded", async () => {
    const admin = await requireAuth("admin");
    if (!admin) return;
    const userId = new URLSearchParams(window.location.search).get("user_id");
    if (!userId) { showMessage("User profile ID is missing.", "error"); return; }
    try {
        const result = await apiFetch(`/admin/users/${encodeURIComponent(userId)}`);
        const user = result.user;
        const values = {
            viewUserName: user.name, viewUserNameValue: user.name, viewUserEmail: user.email,
            viewUserPhone: user.phone, viewUserCard: user.library_card_id,
            viewUserDepartment: user.department, viewUserSince: formatDate(user.created_at),
            viewTotalBorrowed: result.total_borrowed, viewCurrentlyBorrowed: result.currently_borrowed,
            viewBorrowLimit: `${result.borrow_limit_left} / 5`, viewFine: `₹${result.pending_fine}`,
            viewLastBorrowed: result.last_borrowed_book, viewLastLogin: formatDate(user.last_login, true), viewAccountStatus: user.active ? "Active" : "Disabled"
        };
        Object.entries(values).forEach(([id, value]) => { const node = document.getElementById(id); if (node) node.textContent = value ?? "—"; });
        const image = document.getElementById("viewUserImage");
        if (image) image.src = user.avatar || "../images/default-avatar.svg";
        const activities = document.getElementById("viewActivities");
        activities.innerHTML = "";
        (result.activities || []).forEach(item => {
            const row = document.createElement("div"); row.className = "activity-item";
            row.innerHTML = `<i class="fa-solid fa-book-open"></i><span>${escapeHtml(item.status.replaceAll("_", " "))}: <strong>${escapeHtml(item.book_title)}</strong></span>`;
            activities.appendChild(row);
        });
        if (!result.activities?.length) activities.innerHTML = "<p>No recent activity.</p>";
    } catch (error) { showMessage(error.message, "error"); }
});
