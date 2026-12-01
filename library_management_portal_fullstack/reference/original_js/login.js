/*====================================================
                PASSWORD TOGGLE
====================================================*/

const password = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {

    if(password.type === "password"){

        password.type = "text";

        togglePassword.classList.remove("fa-eye");
        togglePassword.classList.add("fa-eye-slash");

    }

    else{

        password.type = "password";

        togglePassword.classList.remove("fa-eye-slash");
        togglePassword.classList.add("fa-eye");

    }

});

/*====================================================
                REMEMBER ME
====================================================*/

const rememberMe =
document.querySelector(".options input[type='checkbox']");

window.addEventListener("load", () => {

    const savedEmail = localStorage.getItem("rememberEmail");

    if(savedEmail){

        document.getElementById("email").value = savedEmail;

        rememberMe.checked = true;

    }

});

rememberMe.addEventListener("change", () => {

    const email = document.getElementById("email").value;

    if(rememberMe.checked){

        localStorage.setItem("rememberEmail", email);

    }

    else{

        localStorage.removeItem("rememberEmail");

    }

});

document.getElementById("email")
.addEventListener("input", () => {

    if(rememberMe.checked){

        localStorage.setItem(

            "rememberEmail",

            document.getElementById("email").value

        );

    }

});

/*====================================================
                LOGIN VALIDATION
====================================================*/

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(e){

    e.preventDefault();

    const email =
    document.getElementById("email").value.trim();

    const pass =
    password.value.trim();

    const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(email === ""){

        alert("Please enter your email address.");

        return;

    }

    if(!emailPattern.test(email)){

        alert("Please enter a valid email address.");

        return;

    }

    if(pass.length < 8){

        alert("Password must contain at least 8 characters.");

        return;

    }

    /*================================================
                DEMO LOGIN CREDENTIALS
    =================================================*/

    if(

        email === "admin@gmail.com"

        &&

        pass === "Admin@123"

    ){

        alert("Welcome Admin!");

        window.location.href = "admin_dashboard.html";

        return;

    }

    if(

        email === "user@gmail.com"

        &&

        pass === "User@123"

    ){

        alert("Welcome User!");

        window.location.href = "user_dashboard.html";

        return;

    }

    alert("Invalid Email or Password.");

});

/*====================================================
                GOOGLE LOGIN
====================================================*/

const googleBtn =
document.querySelector(".google-btn");

googleBtn.addEventListener("click", () => {

    alert("Google Login will be integrated later.");

});

/*====================================================
                FORGOT PASSWORD
====================================================*/

const forgotPassword =
document.querySelector(".options a");

forgotPassword.addEventListener("click", function(e){

    e.preventDefault();

    alert("Forgot Password feature will be added later.");

});