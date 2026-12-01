/*====================================================
                DARK MODE
====================================================*/

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")){

        themeBtn.innerHTML =
        '<i class="fa-solid fa-sun"></i>';

    }

    else{

        themeBtn.innerHTML =
        '<i class="fa-solid fa-moon"></i>';

    }

});


/*====================================================
                BORROW BOOK
====================================================*/

const borrowButtons =
document.querySelectorAll(".borrow");

borrowButtons.forEach(button=>{

    button.addEventListener("click",function(){

        alert(
        "Borrow Request Sent Successfully!\n\nPlease wait for librarian approval.\nOnce approved, your book will be kept ready for pickup."
        );

    });

});


/*====================================================
                WISHLIST
====================================================*/

const wishButtons =
document.querySelectorAll(".wish");

wishButtons.forEach(button=>{

    button.addEventListener("click",function(){

        button.classList.toggle("active");

        if(button.classList.contains("active")){

            button.innerHTML =
            '<i class="fa-solid fa-heart"></i>';

            alert("Book Added to Wishlist ❤️");

        }

        else{

            alert("Book Removed from Wishlist");

        }

    });

});


/*====================================================
                SEARCH
====================================================*/

const searchInput =
document.querySelector(".search-box input");

const cards =
document.querySelectorAll(".book-card");

searchInput.addEventListener("keyup",function(){

    const value =
    this.value.toLowerCase();

    cards.forEach(card=>{

        const title =
        card.querySelector("h3")
        .innerText
        .toLowerCase();

        const author =
        card.innerText
        .toLowerCase();

        if(title.includes(value)
        || author.includes(value)){

            card.style.display="block";

        }

        else{

            card.style.display="none";

        }

    });

});


/*====================================================
            RETURN REQUEST
====================================================*/

const returnButtons =
document.querySelectorAll(".return-btn");

returnButtons.forEach(button=>{

    button.addEventListener("click",function(){

        const card =
        this.closest(".history-card");

        const status =
        card.querySelector(".borrowed-status");

        status.innerHTML =
        "Return Requested";

        status.classList.remove("borrowed-status");

        status.classList.add("return-requested");

        this.innerHTML =
        "Request Sent";

        this.disabled = true;

        const message =
        document.createElement("p");

        message.className =
        "request-message";

        message.innerHTML =
        "✔ Return request submitted successfully.<br>Please wait for librarian approval.";

        card.appendChild(message);

        alert(
        "Return Request Submitted Successfully!\n\nAfter approval, please visit the library and hand over the book."
        );

    });

});


/*====================================================
        VIEW BORROW HISTORY
====================================================*/

const historyBtn =
document.querySelector(".history-btn");

if(historyBtn){

    historyBtn.addEventListener("click",function(){

        window.location =
        "borrow_history.html";

    });

}