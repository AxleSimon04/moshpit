// ===== LOGIN PAGE =====

const loginForm = document.querySelector('#loginForm');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const errorMessage = document.querySelector('#errorMessage');
const togglePassword = document.querySelector('#togglePassword');

// Load saved accounts. If none are saved yet, start with the two default accounts.
let accounts = JSON.parse(localStorage.getItem('accounts')) || [
    { email: "admin@moshpit.com", password: "Admin123", role: "admin" },
    { email: "axle.pogi@email.com", password: "BSIS123", role: "customer" }
];

function saveAccounts() {
    localStorage.setItem('accounts', JSON.stringify(accounts));
}

function logIn(account) {
    // Remember who logged in
    localStorage.setItem('user', JSON.stringify({ email: account.email, role: account.role }));

    // Admins go to the admin page, customers go to the main page
    if (account.role === 'admin') {
        window.location.href = "admin.html";
    } else {
        window.location.href = "index.html";
    }
}

loginForm.addEventListener('submit', function(event) {

    event.preventDefault();

    // Look for an account that matches the email AND password
    const account = accounts.find(function(a) {
        return a.email.toLowerCase() === email.value.trim().toLowerCase() && a.password === password.value;
    });

    if (account) {

        logIn(account);

    } else {
        errorMessage.textContent = "Incorrect Email or Password! Please Try Again.";
        password.value = "";
        password.focus();
    }
});

// Show or Hide Password
togglePassword.addEventListener('click', function() {

    const icon = togglePassword.querySelector('i');

    if (password.type === 'password') {
        password.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        password.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
});


// ---------- Create a new account ----------
const signupForm = document.querySelector('#signupForm');
const newEmail = document.querySelector('#newEmail');
const newPassword = document.querySelector('#newPassword');
const confirmPassword = document.querySelector('#confirmPassword');
const signupMessage = document.querySelector('#signupMessage');
const toggleForm = document.querySelector('#toggleForm');

signupForm.addEventListener('submit', function(event) {

    event.preventDefault();

    const email = newEmail.value.trim().toLowerCase();

    // Is the email already used?
    const taken = accounts.find(function(a) {
        return a.email.toLowerCase() === email;
    });

    if (taken) {
        signupMessage.textContent = "That email already has an account.";
        return;
    }

    if (newPassword.value !== confirmPassword.value) {
        signupMessage.textContent = "Passwords do not match.";
        return;
    }

    // New accounts are always customers
    const newAccount = { email: email, password: newPassword.value, role: "customer" };

    accounts.push(newAccount);
    saveAccounts();

    // Log in right away
    logIn(newAccount);
});

// Switch between the log in form and the sign up form
toggleForm.addEventListener('click', function(event) {

    event.preventDefault();

    const showingSignup = !signupForm.hidden;

    signupForm.hidden = showingSignup;
    loginForm.hidden = !showingSignup;

    toggleForm.textContent = showingSignup ? "Create an account" : "Back to log in";
});
