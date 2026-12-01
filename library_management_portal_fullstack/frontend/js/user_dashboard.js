document.addEventListener("DOMContentLoaded", async () => {
    const user = await requireAuth("user");
    if (!user) return;

    const booksContainer = document.getElementById("booksContainer");
    const activeLoansContainer = document.getElementById("activeLoans");
    const searchInput = document.getElementById("searchBook");
    const categorySelect = document.getElementById("categoryFilter");
    let wishlistIds = new Set();
    let searchTimer;

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value ?? "—";
    }

    function renderUser(profile) {
        setText("welcomeHeading", `Welcome Back, ${profile.name} 👋`);
        setText("profileName", profile.name);
        setText("libraryCard", profile.library_card_id);
        setText("profileEmail", profile.email);
        setText("profilePhone", profile.phone);
        setText("profileDepartment", profile.department);
        setText("memberSince", formatDate(profile.created_at));
        const avatar = document.getElementById("profileImage");
        if (avatar) avatar.src = profile.avatar || "../images/default-avatar.svg";
    }

    async function loadSummary() {
        const [profile, loans, wishlist] = await Promise.all([
            apiFetch("/auth/me"), apiFetch("/loans/mine"), apiFetch("/wishlist")
        ]);
        renderUser(profile);
        wishlistIds = new Set(wishlist.map(book => book.id));
        const active = loans.filter(loan => ["borrowed", "return_requested"].includes(loan.status));
        const total = loans.filter(loan => ["borrowed", "return_requested", "returned"].includes(loan.status)).length;
        const fine = loans.reduce((sum, loan) => sum + Number(loan.fine || 0), 0);
        setText("activeLoanCount", active.length);
        setText("totalBorrowedCount", total);
        setText("wishlistCount", wishlist.length);
        setText("fineAmount", `₹${fine}`);
        renderActiveLoans(active);
    }

    function renderActiveLoans(loans) {
        if (!activeLoansContainer) return;
        activeLoansContainer.innerHTML = "";
        if (!loans.length) {
            activeLoansContainer.innerHTML = '<p class="empty-state">You have no active borrowed books.</p>';
            return;
        }
        loans.forEach(loan => {
            const card = document.createElement("div");
            card.className = "history-card";
            const title = escapeHtml(loan.book?.title || "Book");
            const author = escapeHtml(loan.book?.author || "—");
            const status = loan.status === "return_requested" ? "Return Requested" : "Borrowed";
            const statusClass = loan.status === "return_requested" ? "return-requested" : "borrowed-status";
            card.innerHTML = `
                <h4>${title}</h4>
                <p><strong>Author :</strong> ${author}</p>
                <p><strong>Borrowed Date :</strong> ${formatDate(loan.borrowed_at)}</p>
                <p><strong>Due Date :</strong> ${formatDate(loan.due_at)}</p>
                <p><strong>Status :</strong> <span class="${statusClass}">${status}</span></p>
                ${loan.status === "borrowed" ? `<button class="return-btn" data-loan-id="${loan.id}">Return Request</button>` : '<p class="request-message">Your return request is awaiting librarian approval.</p>'}
            `;
            activeLoansContainer.appendChild(card);
        });
        activeLoansContainer.querySelectorAll(".return-btn").forEach(button => {
            button.addEventListener("click", async () => {
                button.disabled = true;
                try {
                    await apiFetch(`/loans/${button.dataset.loanId}/return-request`, { method: "POST" });
                    showMessage("Return request submitted. Please wait for librarian approval.", "success");
                    await loadSummary();
                } catch (error) {
                    showMessage(error.message, "error");
                    button.disabled = false;
                }
            });
        });
    }

    async function loadBooks() {
        const query = encodeURIComponent(searchInput?.value.trim() || "");
        const category = encodeURIComponent(categorySelect?.value || "");
        try {
            const books = await apiFetch(`/books?q=${query}&category=${category}`);
            renderBooks(books);
        } catch (error) {
            showMessage(error.message, "error");
        }
    }

    function renderBooks(books) {
        booksContainer.innerHTML = "";
        if (!books.length) {
            booksContainer.innerHTML = '<p class="empty-state">No books match your search.</p>';
            return;
        }
        books.forEach(book => {
            const card = document.createElement("div");
            card.className = "book-card";
            card.innerHTML = `
                <div class="book-header"><h3>${escapeHtml(book.title)}</h3>
                    <span class="available-badge">${book.available_copies > 0 ? `Available (${book.available_copies})` : "Unavailable"}</span>
                </div>
                <p><strong>Author :</strong> ${escapeHtml(book.author)}</p>
                <p><strong>Category :</strong> ${escapeHtml(book.category)}</p>
                <p><strong>ISBN :</strong> ${escapeHtml(book.isbn)}</p>
                <p>${escapeHtml(book.description || "")}</p>
                <div class="buttons">
                    <button class="borrow" data-book-id="${book.id}" ${book.available_copies < 1 ? "disabled" : ""}>Borrow</button>
                    <button class="wish ${wishlistIds.has(book.id) ? "active" : ""}" data-book-id="${book.id}" title="Toggle wishlist"><i class="fa-solid fa-heart"></i></button>
                </div>`;
            booksContainer.appendChild(card);
        });

        booksContainer.querySelectorAll(".borrow").forEach(button => {
            button.addEventListener("click", async () => {
                button.disabled = true;
                try {
                    await apiFetch(`/loans/borrow/${button.dataset.bookId}`, { method: "POST" });
                    showMessage("Borrow request submitted. Please wait for librarian approval.", "success");
                    await loadBooks();
                    await loadSummary();
                } catch (error) {
                    showMessage(error.message, "error");
                    button.disabled = false;
                }
            });
        });
        booksContainer.querySelectorAll(".wish").forEach(button => {
            button.addEventListener("click", async () => {
                const id = button.dataset.bookId;
                try {
                    if (wishlistIds.has(id)) {
                        await apiFetch(`/wishlist/${id}`, { method: "DELETE" });
                        wishlistIds.delete(id);
                        showMessage("Book removed from wishlist.");
                    } else {
                        await apiFetch(`/wishlist/${id}`, { method: "POST" });
                        wishlistIds.add(id);
                        showMessage("Book added to wishlist.", "success");
                    }
                    button.classList.toggle("active", wishlistIds.has(id));
                    setText("wishlistCount", wishlistIds.size);
                } catch (error) {
                    showMessage(error.message, "error");
                }
            });
        });
    }

    searchInput?.addEventListener("input", () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(loadBooks, 250);
    });
    categorySelect?.addEventListener("change", loadBooks);

    try {
        await loadSummary();
        await loadBooks();
    } catch (error) {
        showMessage(error.message, "error");
    }
});
