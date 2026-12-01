document.addEventListener("DOMContentLoaded", async () => {
    const user = await requireAuth("user");
    if (!user) return;
    const list = document.getElementById("notificationList");
    const clearButton = document.getElementById("clearNotifications");
    const icons = { info: "fa-circle-info", success: "fa-circle-check", warning: "fa-triangle-exclamation", danger: "fa-circle-xmark", reminder: "fa-clock" };

    async function loadNotifications() {
        try {
            const items = await apiFetch("/notifications");
            list.innerHTML = "";
            if (!items.length) { list.innerHTML = '<p class="empty-state">No notifications available.</p>'; return; }
            items.forEach(item => {
                const card = document.createElement("div");
                card.className = `notification-card ${item.kind || "info"}`;
                card.style.opacity = item.read ? "0.72" : "1";
                card.innerHTML = `<div class="icon"><i class="fa-solid ${icons[item.kind] || icons.info}"></i></div>
                    <div class="content"><h3>${escapeHtml(item.title)}</h3>
                    <p>${escapeHtml(item.message)}</p>
                    <span>${formatDate(item.created_at, true)}${item.read ? " · Read" : " · Unread"}</span></div>`;
                card.addEventListener("click", async () => {
                    if (item.read) return;
                    try { await apiFetch(`/notifications/${item.id}/read`, { method: "PATCH" }); await loadNotifications(); }
                    catch (error) { showMessage(error.message, "error"); }
                });
                list.appendChild(card);
            });
        } catch (error) { showMessage(error.message, "error"); }
    }

    clearButton?.addEventListener("click", async () => {
        if (!confirm("Clear all notifications?")) return;
        try { await apiFetch("/notifications", { method: "DELETE" }); await loadNotifications(); showMessage("Notifications cleared.", "success"); }
        catch (error) { showMessage(error.message, "error"); }
    });
    await loadNotifications();
});
