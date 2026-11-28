function loginUser() {

    // Get input values
    let username = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value.trim();

    // Get error elements
    let userError = document.getElementById("userError");
    let passwordError = document.getElementById("passwordError");

    // Clear previous errors
    userError.textContent = "";
    passwordError.textContent = "";

    let isValid = true;

    // =========================
    // Username Validation
    // =========================

    if (username === "") {
        userError.textContent = "Username is required.";
        isValid = false;
    }

    // =========================
    // Password Validation
    // =========================

    if (password === "") {
        passwordError.textContent = "Password is required.";
        isValid = false;
    }

    // Stop if validation fails
    if (!isValid) {
        return;
    }

    // Get all users
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Check if any user exists
    if (users.length === 0) {
        alert("No account found. Please register first.");
        return;
    }

    let found = false;

    // Check username and password
    for (let i = 0; i < users.length; i++) {

        if (users[i].username === username &&
            users[i].password === password) {

            found = true;

            // Save current logged-in user
            localStorage.setItem("currentUser", JSON.stringify(users[i]));

            alert("Login Successful!");

            window.location.href = "dashboard.html";

            break;
        }

    }

    if (!found) {
        alert("Invalid Username or Password.");
    }


}

function showPassword() {

    let password = document.getElementById("password");

    if (password.type === "password") {
        password.type = "text";
    } else {
        password.type = "password";
    }

}