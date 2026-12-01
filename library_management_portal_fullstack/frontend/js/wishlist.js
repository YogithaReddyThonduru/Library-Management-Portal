document.addEventListener("DOMContentLoaded", async () => {
    const user = await requireAuth("user");
    if (!user) return;
    const grid = document.getElementById("wishlistGrid");

    async function loadWishlist() {
        try {
            const books = await apiFetch("/wishlist");
            grid.innerHTML = "";
            if (!books.length) {
                grid.innerHTML = '<p class="empty-state">❤️ Your wishlist is empty.</p>';
                return;
            }
            books.forEach(book => {
                const card = document.createElement("div");
                card.className = "book-card";
                card.innerHTML = `
                    <div class="book-header"><h3>${escapeHtml(book.title)}</h3>
                    <span class="available">${book.available_copies > 0 ? `Available (${book.available_copies})` : "Unavailable"}</span></div>
                    <p><strong>Author :</strong> ${escapeHtml(book.author)}</p>
                    <p><strong>Category :</strong> ${escapeHtml(book.category)}</p>
                    <p><strong>ISBN :</strong> ${escapeHtml(book.isbn)}</p>
                    <div class="button-group">
                        <button class="borrow" data-book-id="${book.id}" ${book.available_copies < 1 ? "disabled" : ""}>Borrow</button>
                        <button class="remove" data-book-id="${book.id}">Remove</button>
                    </div>`;
                grid.appendChild(card);
            });
            grid.querySelectorAll(".remove").forEach(button => button.addEventListener("click", async () => {
                if (!confirm("Remove this book from your wishlist?")) return;
                try {
                    await apiFetch(`/wishlist/${button.dataset.bookId}`, { method: "DELETE" });
                    showMessage("Book removed from wishlist.", "success");
                    await loadWishlist();
                } catch (error) { showMessage(error.message, "error"); }
            }));
            grid.querySelectorAll(".borrow").forEach(button => button.addEventListener("click", async () => {
                button.disabled = true;
                try {
                    await apiFetch(`/loans/borrow/${button.dataset.bookId}`, { method: "POST" });
                    showMessage("Borrow request submitted.", "success");
                    button.textContent = "Requested";
                } catch (error) { showMessage(error.message, "error"); button.disabled = false; }
            }));
        } catch (error) { showMessage(error.message, "error"); }
    }
    await loadWishlist();
});
