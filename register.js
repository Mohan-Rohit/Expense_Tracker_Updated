function registerUser() {

    // Get input values
    let username = document.getElementById("username").value.trim();
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();
    let confirmPassword = document.getElementById("confirmPassword").value.trim();

    // Get error elements
    let userError = document.getElementById("userError");
    let emailError = document.getElementById("emailError");
    let passwordError = document.getElementById("passwordError");
    let confirmError = document.getElementById("confirmError");

    // Clear previous error messages
    userError.textContent = "";
    emailError.textContent = "";
    passwordError.textContent = "";
    confirmError.textContent = "";

    let isValid = true;

    // =========================
    // Username Validation
    // =========================

    if (username === "") {
        userError.textContent = "Username is required.";
        isValid = false;
    }
    else if (username.length < 4) {
        userError.textContent = "Username must be at least 4 characters.";
        isValid = false;
    }
    else if (username.length > 20) {
        userError.textContent = "Username cannot exceed 20 characters.";
        isValid = false;
    }
    else if (!/^[a-zA-Z0-9]+$/.test(username)) {
        userError.textContent = "Username can contain only letters and numbers.";
        isValid = false;
    }

    // =========================
    // Email Validation
    // =========================

    if (email === "") {
        emailError.textContent = "Email is required.";
        isValid = false;
    }
    else if (!email.includes("@") || !email.includes(".")) {
        emailError.textContent = "Enter a valid email.";
        isValid = false;
    }

    // =========================
    // Password Validation
    // =========================

    if (password === "") {
        passwordError.textContent = "Password is required.";
        isValid = false;
    }
    else if (password.length < 8) {
        passwordError.textContent = "Password must be at least 8 characters.";
        isValid = false;
    }

    // =========================
    // Confirm Password
    // =========================

    if (confirmPassword === "") {
        confirmError.textContent = "Please confirm your password.";
        isValid = false;
    }
    else if (password !== confirmPassword) {
        confirmError.textContent = "Passwords do not match.";
        isValid = false;
    }

    // Stop if any validation fails
    if (!isValid) {
        return;
    }

    // Get users from Local Storage
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Check if username already exists
    for (let i = 0; i < users.length; i++) {

        if (users[i].username === username) {
            alert("Username already exists.");
            return;
        }

    }

    // Create user object
    let user = {
        username: username,
        email: email,
        password: password
    };

    // Add new user
    users.push(user);

    // Save user details
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration Successful!");

    // Redirect to Login Page
    window.location.href = "login.html";
}

function showPassword() {

    let password = document.getElementById("password");

    if (password.type === "password") {
        password.type = "text";
    } else {
        password.type = "password";
    }

}

function showConfirmPassword() {

    let confirmPassword = document.getElementById("confirmPassword");

    if (confirmPassword.type === "password") {
        confirmPassword.type = "text";
    } else {
        confirmPassword.type = "password";
    }

}