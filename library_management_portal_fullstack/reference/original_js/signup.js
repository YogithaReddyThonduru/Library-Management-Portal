/*=========================================
        PASSWORD TOGGLE
=========================================*/

const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const togglePassword = document.getElementById("togglePassword");
const toggleConfirmPassword = document.getElementById("toggleConfirmPassword");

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

toggleConfirmPassword.addEventListener("click", () => {

    if(confirmPassword.type === "password"){

        confirmPassword.type = "text";

        toggleConfirmPassword.classList.remove("fa-eye");

        toggleConfirmPassword.classList.add("fa-eye-slash");

    }

    else{

        confirmPassword.type = "password";

        toggleConfirmPassword.classList.remove("fa-eye-slash");

        toggleConfirmPassword.classList.add("fa-eye");

    }

});

/*=========================================
        PROFILE IMAGE PREVIEW
=========================================*/

const profileInput = document.getElementById("profile");

profileInput.addEventListener("change", function(){

    if(this.files.length > 0){

        alert("Profile picture selected successfully.");

    }

});

/*=========================================
        FORM VALIDATION
=========================================*/

const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", function(e){

    e.preventDefault();

    const name = document.getElementById("name").value.trim();

    const email = document.getElementById("email").value.trim();

    const phone = document.getElementById("phone").value.trim();

    const pass = password.value.trim();

    const confirm = confirmPassword.value.trim();

    /*========================
            NAME
    ========================*/

    if(name.length < 3){

        alert("Name should contain at least 3 characters.");

        return;

    }

    /*========================
            EMAIL
    ========================*/

    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;

    if(!emailPattern.test(email)){

        alert("Enter a valid email address.");

        return;

    }

    /*========================
            PHONE
    ========================*/

    if(!/^[0-9]{10}$/.test(phone)){

        alert("Phone number must contain exactly 10 digits.");

        return;

    }

    /*========================
            PASSWORD
    ========================*/

    const passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if(!passwordPattern.test(pass)){

        alert(
            "Password must contain:\n\n" +
            "• Minimum 8 characters\n" +
            "• One uppercase letter\n" +
            "• One lowercase letter\n" +
            "• One number\n" +
            "• One special character"
        );

        return;

    }

    /*========================
        CONFIRM PASSWORD
    ========================*/

    if(pass !== confirm){

        alert("Passwords do not match.");

        return;

    }

    /*========================
            SUCCESS
    ========================*/

    alert("Account created successfully!");

    signupForm.reset();

    setTimeout(() => {

        window.location.href = "login.html";

    }, 2000);

});

/*=========================================
        GOOGLE BUTTON
=========================================*/

document.querySelector(".google-btn")
.addEventListener("click", () => {

    alert("Google Sign Up will be integrated later.");

});

/*=========================================
        PHONE INPUT
=========================================*/

document.getElementById("phone")
.addEventListener("input", function(){

    this.value = this.value.replace(/[^0-9]/g, "");

});

/*=========================================
        THEME BUTTON
=========================================*/

const themeBtn = document.getElementById("themeBtn");

if(themeBtn){

    themeBtn.addEventListener("click", () => {

        document.body.classList.toggle("dark-mode");

    });

}