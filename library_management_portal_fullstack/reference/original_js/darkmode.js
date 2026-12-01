
// darkmode.js

document.addEventListener("DOMContentLoaded", function () {

    const themeBtn = document.getElementById("themeBtn");

    // Load saved theme
    if (localStorage.getItem("theme") === "dark") {

        document.body.classList.add("dark-mode");
        themeBtn.textContent = "☀️";

    } else {

        themeBtn.textContent = "🌙";

    }

    // Toggle theme
    themeBtn.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        if (document.body.classList.contains("dark-mode")) {

            localStorage.setItem("theme", "dark");
            themeBtn.textContent = "☀️";

        } else {

            localStorage.setItem("theme", "light");
            themeBtn.textContent = "🌙";

        }

    });

});