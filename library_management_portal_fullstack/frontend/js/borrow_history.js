document.addEventListener("DOMContentLoaded", async () => {
    const user = await requireAuth("user");
    if (!user) return;
    const tbody = document.getElementById("historyRows");
    try {
        const loans = await apiFetch("/loans/mine");
        tbody.innerHTML = "";
        if (!loans.length) {
            tbody.innerHTML = '<tr><td colspan="7">You have no borrowing history yet.</td></tr>';
            return;
        }
        loans.forEach(loan => {
            const row = document.createElement("tr");
            const status = loan.status.replaceAll("_", " ");
            const className = loan.status === "returned" ? "returned" : loan.status === "rejected" ? "pending" : "borrowed";
            row.innerHTML = `<td>${escapeHtml(user.name)}</td>
                <td>${escapeHtml(loan.book?.title || "Deleted book")}</td>
                <td>${escapeHtml(loan.book?.category || "—")}</td>
                <td>${formatDate(loan.borrowed_at || loan.requested_at)}</td>
                <td>${formatDate(loan.returned_at)}</td>
                <td>₹${Number(loan.fine || 0)}</td>
                <td><span class="${className}">${escapeHtml(status)}</span></td>`;
            tbody.appendChild(row);
        });
    } catch (error) { showMessage(error.message, "error"); }
});
