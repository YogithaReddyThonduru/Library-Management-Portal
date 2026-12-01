// profile.js

// Select HTML elements
const profileImage = document.getElementById("profileImage");
const uploadImage = document.getElementById("uploadImage");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");

const saveBtn = document.getElementById("saveBtn");


// Load saved profile data when page opens
window.onload = function () {

    let profileData = JSON.parse(localStorage.getItem("profileData"));

    if (profileData) {

        nameInput.value = profileData.name;
        emailInput.value = profileData.email;
        phoneInput.value = profileData.phone;

        if (profileData.image) {
            profileImage.src = profileData.image;
        }
    }

};



// Change profile image
uploadImage.addEventListener("change", function () {

    let file = uploadImage.files[0];

    if (file) {

        let reader = new FileReader();

        reader.onload = function (event) {

            profileImage.src = event.target.result;

        };

        reader.readAsDataURL(file);

    }

});



// Save profile details
saveBtn.addEventListener("click", function () {


    let profileData = {

        name: nameInput.value,
        email: emailInput.value,
        phone: phoneInput.value,
        image: profileImage.src

    };


    // Store data
    localStorage.setItem(
        "profileData",
        JSON.stringify(profileData)
    );


    alert("Profile Updated Successfully!");

});