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
                ADD BOOK
====================================================*/

const addBookBtn =
document.getElementById("addBookBtn");

if(addBookBtn){

    addBookBtn.addEventListener("click",()=>{

        alert(
        "Add Book Feature will be connected to the database."
        );

    });

}


/*====================================================
                EDIT BOOK
====================================================*/

document.querySelectorAll(".editBtn")
.forEach(button=>{

    button.addEventListener("click",()=>{

        alert(
        "Edit Book Feature"
        );

    });

});


/*====================================================
                DELETE BOOK
====================================================*/

document.querySelectorAll(".deleteBtn")
.forEach(button=>{

    button.addEventListener("click",()=>{

        if(confirm("Delete this book?")){

            button.closest("tr").remove();

        }

    });

});


/*====================================================
            BORROW REQUESTS
====================================================*/

document.querySelectorAll(".acceptBtn")
.forEach(button=>{

    button.addEventListener("click",function(){

        const row =
        this.closest("tr");

        alert(
        "Borrow Request Approved.\n\nBook is ready for pickup."
        );

        row.remove();

    });

});


document.querySelectorAll(".rejectBtn")
.forEach(button=>{

    button.addEventListener("click",function(){

        const row =
        this.closest("tr");

        alert(
        "Borrow Request Rejected."
        );

        row.remove();

    });

});


/*====================================================
            RETURN REQUESTS
====================================================*/

document.querySelectorAll(".accept-return")
.forEach(button=>{

    button.addEventListener("click",function(){

        const row =
        this.closest("tr");

        alert(
        "Return Request Approved.\n\nStudent can now return the book."
        );

        row.remove();

    });

});


document.querySelectorAll(".reject-return")
.forEach(button=>{

    button.addEventListener("click",function(){

        const row =
        this.closest("tr");

        alert(
        "Return Request Rejected."
        );

        row.remove();

    });

});


/*====================================================
            USER PROFILE
====================================================*/

document.querySelectorAll(".user-link")
.forEach(link=>{

    link.addEventListener("click",function(){

        window.location =
        "profile2.html";

    });

});


/*====================================================
            TABLE HOVER
====================================================*/

document.querySelectorAll("tbody tr")
.forEach(row=>{

    row.addEventListener("mouseenter",()=>{

        row.style.transition=".3s";

    });

});


/*====================================================
        DEMO NOTIFICATION
====================================================*/

console.log(
"Admin Dashboard Loaded Successfully."
);