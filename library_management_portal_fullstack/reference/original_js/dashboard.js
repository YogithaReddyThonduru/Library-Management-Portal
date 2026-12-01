// =======================================
// NOTIFICATION PANEL
// =======================================

const notificationBtn = document.getElementById("notificationBtn");
const notificationPanel = document.getElementById("notificationPanel");

notificationBtn.addEventListener("click", () => {

    if(notificationPanel.style.display === "block"){

        notificationPanel.style.display = "none";

    }

    else{

        notificationPanel.style.display = "block";

    }

});

// =======================================
// DARK / LIGHT MODE
// =======================================

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")){

        themeBtn.innerHTML="☀️";

        localStorage.setItem("theme","dark");

    }

    else{

        themeBtn.innerHTML="🌙";

        localStorage.setItem("theme","light");

    }

});

// Load Saved Theme

window.onload = () =>{

    let theme = localStorage.getItem("theme");

    if(theme==="dark"){

        document.body.classList.add("dark-mode");

        themeBtn.innerHTML="☀️";

    }

}

// =======================================
// SEARCH BOOK
// =======================================

const searchBook = document.getElementById("searchBook");

searchBook.addEventListener("keyup",()=>{

let filter = searchBook.value.toLowerCase();

let cards = document.querySelectorAll(".book-card");

cards.forEach(card=>{

let text = card.innerText.toLowerCase();

if(text.includes(filter)){

card.style.display="block";

}

else{

card.style.display="none";

}

});

});

// =======================================
// WISHLIST BUTTON
// =======================================

const wishButtons=document.querySelectorAll(".wish");

wishButtons.forEach(button=>{

button.addEventListener("click",()=>{

if(button.innerHTML=="❤️"){

button.innerHTML="💖";

button.style.background="red";
button.style.color="white";

alert("Added to Wishlist ❤️");

}

else{

button.innerHTML="❤️";

button.style.background="#ffebee";
button.style.color="red";

alert("Removed from Wishlist");

}

});

});

// =======================================
// BORROW BUTTON
// =======================================

const borrowButtons=document.querySelectorAll(".borrow");

borrowButtons.forEach(button=>{

button.addEventListener("click",()=>{

alert("Borrow Request Sent Successfully!");

button.innerHTML="Requested";

button.disabled=true;

button.style.background="green";

});

});

// =======================================
// RETURN BUTTON
// =======================================

const returnButtons=document.querySelectorAll(".borrow-card button");

returnButtons.forEach(button=>{

button.addEventListener("click",()=>{

let confirmReturn=confirm("Return this book?");

if(confirmReturn){

alert("Book Returned Successfully!");

button.innerHTML="Returned";

button.disabled=true;

button.style.background="gray";

}

});

});

// =======================================
// WISHLIST PAGE
// =======================================

document.getElementById("wishlistBtn").addEventListener("click",()=>{

window.location.href="wishlist.html";

});

// =======================================
// CLOSE NOTIFICATION WHEN CLICK OUTSIDE
// =======================================

window.onclick=function(event){

if(event.target!=notificationBtn){

if(notificationPanel.style.display=="block"){

notificationPanel.style.display="none";

}

}

}