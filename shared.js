// ===== SHARED CODE (used by index.html and admin.html) =====

// Load saved data from the browser. If nothing is saved yet, use the default 3 bands.
let bands = JSON.parse(localStorage.getItem('bands')) || [
    { id: 1, name: "Pierce The Veil", genre: "Post-Hardcore", date: "2027-01-17", venue: "Moshpit Arena", price: 2500, color: "linear-gradient(135deg, #e11d48, #4c0519)", img: "images/piercetheveil.jpg", hoverImg: "images/ptv.jpg" },
    { id: 2, name: "Polyphia", genre: "Progressive Metal", date: "2027-02-14", venue: "Moshpit Arena", price: 2000, color: "linear-gradient(135deg, #f59e0b, #7c2d12)", img: "images/polyphia.jpg", hoverImg: "images/polyphia2.jpg" },
    { id: 3, name: "Gojira", genre: "Groove Metal", date: "2027-03-07", venue: "Moshpit Arena", price: 2200, color: "linear-gradient(135deg, #0ea5e9, #082f49)", img: "images/gojira.jpg", hoverImg: "images/gojira2.jpg" }
];
let tickets = JSON.parse(localStorage.getItem('tickets')) || [];

// Who is logged in? (null if nobody)
const currentUser = JSON.parse(localStorage.getItem('user'));

function saveBands() {
    localStorage.setItem('bands', JSON.stringify(bands));
}

function saveTickets() {
    localStorage.setItem('tickets', JSON.stringify(tickets));
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = "login.html";
}

// Show the user's email and Login/Logout button in the top bar
const userInfo = document.querySelector('#userInfo');
const authBtn = document.querySelector('#authBtn');

if (currentUser) {
    userInfo.textContent = currentUser.email + " (" + currentUser.role + ")";
    authBtn.textContent = "Log Out";
    authBtn.addEventListener('click', logout);
} else {
    authBtn.textContent = "Log In";
    authBtn.addEventListener('click', function() {
        window.location.href = "login.html";
    });
}

// Light / Dark mode
const themeBtn = document.querySelector('#themeBtn');

if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light');
}

themeBtn.addEventListener('click', function() {
    document.body.classList.toggle('light');
    localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
});

// Turn "2027-01-17" into a Date object
function toDate(text) {
    return new Date(text + "T00:00:00");
}

// Arena sections. "mult" multiplies the band's base price.
const sections = [
    { letter: 'F', name: 'Floor',       rows: 5, cols: 12, mult: 2 },
    { letter: 'L', name: 'Left stand',  rows: 6, cols: 4,  mult: 1.5 },
    { letter: 'R', name: 'Right stand', rows: 6, cols: 4,  mult: 1.5 },
    { letter: 'U', name: 'Upper tier',  rows: 4, cols: 20, mult: 1 }
];

// Seats that customers really bought for a band
function seatsTaken(bandId) {
    let taken = [];
    tickets.forEach(function(t) {
        if (t.bandId === bandId) {
            taken = taken.concat(t.seats);
        }
    });
    return taken;
}

// Some seats are "pretend sold" so the arena looks busy.
// The math turns the band id + seat id into a number. Every 6th number is sold.
function isPretendSold(bandId, seatId) {
    const text = bandId + seatId;
    let number = 7;
    for (let i = 0; i < text.length; i++) {
        number = (number * 31 + text.charCodeAt(i)) % 100000;
    }
    return number % 6 === 0;
}

function isTaken(bandId, seatId) {
    return isPretendSold(bandId, seatId) || seatsTaken(bandId).includes(seatId);
}

// Count the seats still free for a band
function seatsLeft(band) {
    let left = 0;
    sections.forEach(function(sec) {
        for (let r = 1; r <= sec.rows; r++) {
            for (let c = 1; c <= sec.cols; c++) {
                if (!isTaken(band.id, sec.letter + r + '-' + c)) {
                    left++;
                }
            }
        }
    });
    return left;
}
