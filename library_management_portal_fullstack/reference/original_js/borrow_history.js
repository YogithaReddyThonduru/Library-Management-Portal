/*====================================================
                DARK MODE
====================================================*/

const themeBtn = document.getElementById("themeBtn");

if(themeBtn){

    themeBtn.addEventListener("click",()=>{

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

}


/*====================================================
            USER PROFILE
====================================================*/

const userLinks =
document.querySelectorAll(".user-link");

userLinks.forEach(link=>{

    link.addEventListener("click",function(){

        window.location =
        "profile2.html";

    });

});


/*====================================================
            STATUS EFFECT
====================================================*/

const borrowedStatus =
document.querySelectorAll(".borrowed");

borrowedStatus.forEach(status=>{

    status.addEventListener("click",()=>{

        alert(
        "This book is currently borrowed by the user."
        );

    });

});


const returnedStatus =
document.querySelectorAll(".returned");

returnedStatus.forEach(status=>{

    status.addEventListener("click",()=>{

        alert(
        "This book has already been returned."
        );

    });

});


/*====================================================
            TABLE HOVER EFFECT
====================================================*/

const rows =
document.querySelectorAll("tbody tr");

rows.forEach(row=>{

    row.addEventListener("mouseenter",()=>{

        row.style.transition=".3s";

    });

});


/*====================================================
            PAGE LOADED
====================================================*/

window.addEventListener("load",()=>{

    console.log(
    "Borrow History Loaded Successfully."
    );

});