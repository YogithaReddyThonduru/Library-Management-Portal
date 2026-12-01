// search.js

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("searchBook");
    const bookCards = document.querySelectorAll(".book-card");

    searchInput.addEventListener("keyup", function () {

        const searchValue = searchInput.value.toLowerCase().trim();

        bookCards.forEach(function (card) {

            const title = card.querySelector("h3").textContent.toLowerCase();
            const details = card.querySelectorAll("p");

            const author = details[0].textContent.toLowerCase();
            const category = details[1].textContent.toLowerCase();

            if (
                title.includes(searchValue) ||
                author.includes(searchValue) ||
                category.includes(searchValue)
            ) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }

        });

    });

});