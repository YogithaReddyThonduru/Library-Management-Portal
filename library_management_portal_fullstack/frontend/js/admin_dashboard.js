document.addEventListener("DOMContentLoaded", async () => {
    const admin = await requireAuth("admin");
    if (!admin) return;

    const byId = id => document.getElementById(id);
    const money = value => `₹${Number(value || 0)}`;

    async function loadDashboard() {
        try {
            const [stats, books, borrowRequests, returnRequests, history] = await Promise.all([
                apiFetch("/admin/dashboard"), apiFetch("/books"),
                apiFetch("/admin/loans?kind=borrow"), apiFetch("/admin/loans?kind=return"),
                apiFetch("/admin/loans?kind=history")
            ]);
            byId("totalUsers").textContent = stats.total_users;
            byId("totalBooks").textContent = stats.total_books;
            byId("booksIssued").textContent = stats.books_issued;
            byId("pendingRequests").textContent = stats.pending_requests;
            renderBooks(books);
            renderBorrowRequests(borrowRequests);
            renderReturnRequests(returnRequests);
            renderHistory(history);
        } catch (error) { showMessage(error.message, "error"); }
    }

    function renderBooks(books) {
        const tbody = byId("bookRows"); tbody.innerHTML = "";
        books.forEach(book => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${escapeHtml(book.title)}</td><td>${escapeHtml(book.author)}</td>
                <td>${escapeHtml(book.category)}</td><td>${book.total_copies}</td>
                <td><span class="available">${book.available_copies}</span></td>
                <td><button class="editBtn" data-id="${book.id}">Edit</button>
                    <button class="deleteBtn" data-id="${book.id}">Delete</button></td>`;
            tbody.appendChild(row);
        });
        tbody.querySelectorAll(".editBtn").forEach(button => button.addEventListener("click", () => editBook(books.find(book => book.id === button.dataset.id))));
        tbody.querySelectorAll(".deleteBtn").forEach(button => button.addEventListener("click", () => deleteBook(button.dataset.id)));
    }

    async function addBook() {
        const title = prompt("Book title:"); if (!title?.trim()) return;
        const author = prompt("Author:"); if (!author?.trim()) return;
        const category = prompt("Category:"); if (!category?.trim()) return;
        const isbn = prompt("ISBN:"); if (!isbn?.trim()) return;
        const total = Number(prompt("Total copies:", "1"));
        if (!Number.isInteger(total) || total < 1) return showMessage("Enter a valid total copy count.", "error");
        const description = prompt("Short description (optional):", "") || "";
        try {
            await apiFetch("/books", { method: "POST", body: { title, author, category, isbn, total_copies: total, description } });
            showMessage("Book added successfully.", "success"); await loadDashboard();
        } catch (error) { showMessage(error.message, "error"); }
    }

    async function editBook(book) {
        if (!book) return;
        const title = prompt("Book title:", book.title); if (title === null) return;
        const author = prompt("Author:", book.author); if (author === null) return;
        const category = prompt("Category:", book.category); if (category === null) return;
        const isbn = prompt("ISBN:", book.isbn); if (isbn === null) return;
        const total = Number(prompt("Total copies:", String(book.total_copies)));
        if (!Number.isInteger(total) || total < 1) return showMessage("Enter a valid total copy count.", "error");
        const description = prompt("Short description:", book.description || "") ?? book.description ?? "";
        try {
            await apiFetch(`/books/${book.id}`, { method: "PUT", body: { title, author, category, isbn, total_copies: total, description } });
            showMessage("Book updated successfully.", "success"); await loadDashboard();
        } catch (error) { showMessage(error.message, "error"); }
    }

    async function deleteBook(id) {
        if (!confirm("Delete this book from the catalogue?")) return;
        try {
            await apiFetch(`/books/${id}`, { method: "DELETE" });
            showMessage("Book deleted.", "success"); await loadDashboard();
        } catch (error) { showMessage(error.message, "error"); }
    }

    function profileLink(loan) {
        return `<a class="user-link" href="profile2.html?user_id=${encodeURIComponent(loan.user_id)}">${escapeHtml(loan.user?.name || "Library user")}</a>`;
    }

    function renderBorrowRequests(items) {
        const tbody = byId("borrowRequestRows"); tbody.innerHTML = "";
        if (!items.length) { tbody.innerHTML = '<tr><td colspan="6">No pending borrow requests.</td></tr>'; return; }
        items.forEach(loan => {
            const row = document.createElement("tr");
            row.innerHTML = `<td>${profileLink(loan)}</td><td>${escapeHtml(loan.book?.title || "—")}</td>
                <td>${escapeHtml(loan.book?.category || "—")}</td><td>${formatDate(loan.requested_at)}</td>
                <td><span class="pending">Pending</span></td>
                <td><button class="acceptBtn" data-id="${loan.id}">Accept</button><button class="rejectBtn" data-id="${loan.id}">Reject</button></td>`;
            tbody.appendChild(row);
        });
        tbody.querySelectorAll(".acceptBtn").forEach(button => button.addEventListener("click", () => decideLoan(button.dataset.id, "approve")));
        tbody.querySelectorAll(".rejectBtn").forEach(button => button.addEventListener("click", () => decideLoan(button.dataset.id, "reject")));
    }

    function renderReturnRequests(items) {
        const tbody = byId("returnRequestRows"); tbody.innerHTML = "";
        if (!items.length) { tbody.innerHTML = '<tr><td colspan="7">No pending return requests.</td></tr>'; return; }
        items.forEach(loan => {
            const row = document.createElement("tr");
            row.innerHTML = `<td>${profileLink(loan)}</td><td>${escapeHtml(loan.book?.title || "—")}</td>
                <td>${formatDate(loan.return_requested_at)}</td><td>${formatDate(loan.due_at)}</td>
                <td>${money(loan.fine)}</td><td><span class="pending">Return Requested</span></td>
                <td><button class="accept-return" data-id="${loan.id}">Accept</button><button class="reject-return" data-id="${loan.id}">Reject</button></td>`;
            tbody.appendChild(row);
        });
        tbody.querySelectorAll(".accept-return").forEach(button => button.addEventListener("click", () => decideLoan(button.dataset.id, "approve")));
        tbody.querySelectorAll(".reject-return").forEach(button => button.addEventListener("click", () => decideLoan(button.dataset.id, "reject")));
    }

    function renderHistory(items) {
        const tbody = byId("adminHistoryRows"); tbody.innerHTML = "";
        if (!items.length) { tbody.innerHTML = '<tr><td colspan="6">No borrowing history yet.</td></tr>'; return; }
        items.forEach(loan => {
            const row = document.createElement("tr");
            const statusClass = loan.status === "returned" ? "returned" : loan.status === "borrowed" ? "borrowed" : "pending";
            row.innerHTML = `<td>${profileLink(loan)}</td><td>${escapeHtml(loan.book?.title || "—")}</td>
                <td>${escapeHtml(loan.book?.category || "—")}</td><td>${formatDate(loan.borrowed_at || loan.requested_at)}</td>
                <td>${formatDate(loan.returned_at)}</td><td><span class="${statusClass}">${escapeHtml(loan.status)}</span></td>`;
            tbody.appendChild(row);
        });
    }

    async function decideLoan(id, decision) {
        const message = decision === "approve" ? "Approve this request?" : "Reject this request?";
        if (!confirm(message)) return;
        try {
            const result = await apiFetch(`/admin/loans/${id}`, { method: "PATCH", body: { decision } });
            showMessage(result.message, "success"); await loadDashboard();
        } catch (error) { showMessage(error.message, "error"); }
    }

    byId("addBookBtn")?.addEventListener("click", addBook);
    await loadDashboard();
});
