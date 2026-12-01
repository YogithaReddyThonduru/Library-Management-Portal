// ================================
// DARK / LIGHT MODE
// ================================

const themeBtn = document.getElementById("themeBtn");

// Load Saved Theme
window.onload = () => {

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");
        themeBtn.innerHTML = "☀️";

    }

};

// Toggle Theme
themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        themeBtn.innerHTML = "☀️";
        localStorage.setItem("theme", "dark");

    } else {

        themeBtn.innerHTML = "🌙";
        localStorage.setItem("theme", "light");

    }

});

// ================================
// REMOVE FROM WISHLIST
// ================================

const removeButtons = document.querySelectorAll(".remove");

removeButtons.forEach(button => {

    button.addEventListener("click", () => {

        const confirmRemove = confirm("Remove this book from your wishlist?");

        if (confirmRemove) {

            const card = button.parentElement;

            card.remove();

            alert("Book removed from wishlist.");

        }

    });

});

// ================================
// BORROW BOOK
// ================================

const borrowButtons = document.querySelectorAll(".borrow");

borrowButtons.forEach(button => {

    button.addEventListener("click", () => {

        alert("Borrow request sent successfully!");

        button.innerHTML = "Requested";
        button.disabled = true;
        button.style.background = "green";

    });

});

// ================================
// EMPTY WISHLIST MESSAGE
// ================================

function checkWishlist() {

    const cards = document.querySelectorAll(".book-card");

    const container = document.querySelector(".wishlist-grid");

    if (cards.length === 0) {

        container.innerHTML = `
            <div style="
                width:100%;
                text-align:center;
                padding:60px;
                font-size:22px;
                color:gray;
            ">
                ❤️ Your wishlist is empty.
            </div>
        `;

    }

}

document.querySelectorAll(".remove").forEach(button => {

    button.addEventListener("click", () => {

        setTimeout(checkWishlist, 100);

    });

});

// ================================
// BACK TO DASHBOARD
// ================================

const dashboardLink = document.querySelector("nav ul li");

dashboardLink.addEventListener("click", () => {

    window.location.href = "user_dashboard.html";

});