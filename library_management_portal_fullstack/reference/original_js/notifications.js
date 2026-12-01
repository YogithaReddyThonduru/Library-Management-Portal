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
            MARK AS READ
====================================================*/

const notifications =
document.querySelectorAll(".notification-card");

notifications.forEach(card=>{

    card.addEventListener("click",()=>{

        card.style.opacity=".75";

        card.style.borderLeftWidth="10px";

    });

});


/*====================================================
        HOVER EFFECT
====================================================*/

notifications.forEach(card=>{

    card.addEventListener("mouseenter",()=>{

        card.style.transition=".3s";

    });

});


/*====================================================
        CLEAR NOTIFICATIONS
====================================================*/

const clearBtn =
document.getElementById("clearNotifications");

if(clearBtn){

    clearBtn.addEventListener("click",()=>{

        if(confirm("Clear all notifications?")){

            document.querySelector(".notification-list").innerHTML =

            "<h2 style='text-align:center;color:#666;'>No Notifications Available</h2>";

        }

    });

}


/*====================================================
            SHOW MESSAGE
====================================================*/

notifications.forEach(card=>{

    card.addEventListener("dblclick",()=>{

        alert("Notification marked as read.");

    });

});


/*====================================================
            PAGE LOADED
====================================================*/

window.addEventListener("load",()=>{

    console.log("Notifications Page Loaded Successfully.");

});