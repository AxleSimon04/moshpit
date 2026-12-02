// ===== MAIN PAGE (index.html) =====

const bandList = document.querySelector('#bandList');
const searchInput = document.querySelector('#searchInput');
const seatSection = document.querySelector('#seatSection');
const seatTitle = document.querySelector('#seatTitle');
const map = document.querySelector('#map');
const seatSummary = document.querySelector('#seatSummary');
const payForm = document.querySelector('#payForm');
const payMethod = document.querySelector('#payMethod');
const closeSeats = document.querySelector('#closeSeats');
const ticketList = document.querySelector('#ticketList');
const lookupForm = document.querySelector('#lookupForm');
const lookupCode = document.querySelector('#lookupCode');
const lookupResult = document.querySelector('#lookupResult');
const ticketModal = document.querySelector('#ticketModal');
const newTicketBox = document.querySelector('#newTicket');
const closeModal = document.querySelector('#closeModal');

let selectedBand = null;   // the band the customer is looking at
let selectedSeats = [];    // seats the customer clicked, like ['F1-2', 'F1-3']

// Admins see a link to the admin page
if (currentUser && currentUser.role === 'admin') {
    document.querySelector('#adminLink').hidden = false;
}

// ---------- Band slideshow ----------
function displayBands() {

    bandList.innerHTML = '';

    const search = searchInput.value.toLowerCase();

    bands.forEach(function(band) {

        // Skip bands that do not match the search
        if (!band.name.toLowerCase().includes(search)) {
            return;
        }

        const left = seatsLeft(band);
        const date = toDate(band.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

        const slide = document.createElement('article');
        slide.classList.add('slide');
        slide.tabIndex = 0;

        // Background: the photo if there is one, otherwise the color gradient.
        // "--pic" is the normal background, "--hoverPic" is the one shown on hover.
        const shade = 'linear-gradient(transparent, rgba(0,0,0,0.5)), ';
        let pic = band.color;
        if (band.img) {
            pic = shade + 'url("' + band.img + '")';
        }

        let hoverPic = pic;
        if (band.hoverImg) {
            hoverPic = shade + 'url("' + band.hoverImg + '")';
        }

        slide.style.setProperty('--pic', pic);
        slide.style.setProperty('--hoverPic', hoverPic);

        // Name written sideways (shown when the box is small)
        const sideName = document.createElement('span');
        sideName.classList.add('vname');
        sideName.textContent = band.name;

        // Info (shown when the box grows)
        const info = document.createElement('div');
        info.classList.add('info');
        info.innerHTML = '<h3>' + band.name + '</h3>' +
                         '<p>' + band.genre + ' | ' + date + '</p>' +
                         '<p>' + band.venue + ' | From PHP ' + band.price + ' | ' + left + ' seats left</p>';

        const buyBtn = document.createElement('button');
        buyBtn.classList.add('buyBtn');
        buyBtn.type = 'button';
        buyBtn.textContent = left > 0 ? 'Choose Seats' : 'Sold Out';
        buyBtn.disabled = left === 0;

        buyBtn.addEventListener('click', function() {
            openSeats(band);
        });

        info.appendChild(buyBtn);
        slide.appendChild(sideName);
        slide.appendChild(info);
        bandList.appendChild(slide);
    });

    if (bandList.innerHTML === '') {
        bandList.textContent = 'No bands found.';
    }
}

// Search while typing
searchInput.addEventListener('input', displayBands);

// ---------- Seat plan (no login needed to look and choose) ----------
function openSeats(band) {

    selectedBand = band;
    selectedSeats = [];
    seatTitle.textContent = 'Choose seats: ' + band.name;
    seatSection.hidden = false;

    drawMap();
    seatSection.scrollIntoView();
}

// Price of a seat depends on its section (the first letter of the seat id)
function seatPrice(seat) {
    const section = sections.find(function(sec) {
        return sec.letter === seat[0];
    });
    return Math.round(selectedBand.price * section.mult);
}

function getTotal() {
    let total = 0;
    selectedSeats.forEach(function(seat) {
        total += seatPrice(seat);
    });
    return total;
}

function drawMap() {

    map.innerHTML = '';

    // Make one block for each section: Floor, Left, Right, Upper
    sections.forEach(function(sec) {

        const secDiv = document.createElement('div');
        secDiv.classList.add('sec', sec.letter);

        const title = document.createElement('h4');
        title.textContent = sec.name + ': PHP ' + Math.round(selectedBand.price * sec.mult);

        const grid = document.createElement('div');
        grid.classList.add('grid');
        grid.style.setProperty('--c', sec.cols);

        // Rows and seats inside the section. Seat id example: F2-5
        for (let r = 1; r <= sec.rows; r++) {
            for (let c = 1; c <= sec.cols; c++) {

                const seat = sec.letter + r + '-' + c;
                const seatBtn = document.createElement('button');

                seatBtn.type = 'button';
                seatBtn.title = seat;
                seatBtn.classList.add('seat');

                if (isTaken(selectedBand.id, seat)) {
                    seatBtn.classList.add('taken');
                    seatBtn.disabled = true;
                } else if (selectedSeats.includes(seat)) {
                    seatBtn.classList.add('chosen');
                }

                // Click to pick or un-pick a seat
                seatBtn.addEventListener('click', function() {

                    if (selectedSeats.includes(seat)) {
                        selectedSeats = selectedSeats.filter(function(s) {
                            return s !== seat;
                        });
                    } else if (selectedSeats.length >= 6) {
                        alert('You can pick up to 6 seats per purchase.');
                        return;
                    } else {
                        selectedSeats.push(seat);
                    }

                    drawMap();
                });

                grid.appendChild(seatBtn);
            }
        }

        secDiv.appendChild(title);
        secDiv.appendChild(grid);
        map.appendChild(secDiv);
    });

    // Update the summary text
    if (selectedSeats.length === 0) {
        seatSummary.textContent = 'No seats selected.';
    } else {
        seatSummary.textContent = 'Seats: ' + selectedSeats.join(', ') + ' | Total: PHP ' + getTotal();
    }
}

closeSeats.addEventListener('click', function() {
    seatSection.hidden = true;
});

// ---------- Pay (fake payment). Login is only needed here. ----------
payForm.addEventListener('submit', function(event) {

    event.preventDefault();

    if (selectedSeats.length === 0) {
        alert('Please choose at least one seat.');
        return;
    }

    if (!currentUser) {
        alert('Please log in first to buy your tickets.');
        window.location.href = 'login.html';
        return;
    }

    if (currentUser.role !== 'customer') {
        alert('Admin accounts cannot buy tickets. Please use the customer account.');
        return;
    }

    // Make a random ticket code like MP-4F9K2Q
    const code = 'MP-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const newTicket = {
        code: code,
        bandId: selectedBand.id,
        bandName: selectedBand.name,
        seats: selectedSeats,
        total: getTotal(),
        method: payMethod.value,
        email: currentUser.email,
        date: new Date().toLocaleDateString()
    };

    tickets.push(newTicket);
    saveTickets();

    // Show the ticket picture in a pop-up
    newTicketBox.innerHTML = '';
    newTicketBox.appendChild(makeTicketVisual(newTicket));
    ticketModal.showModal();

    seatSection.hidden = true;
    payForm.reset();
    displayBands();
    displayTickets();
});

// ---------- Ticket picture (looks like a real concert ticket) ----------
const SHOW_TIME = '7:30 PM';

function makeTicketVisual(ticket) {

    // Find the band to get the show date and venue
    const band = bands.find(function(b) {
        return b.id === ticket.bandId;
    });

    let eventDate = 'TBA';
    let venue = 'Moshpit Arena';

    if (band) {
        eventDate = toDate(band.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
        venue = band.venue;
    }

    const wrap = document.createElement('div');
    wrap.classList.add('ticketWrap');

    // Front of the ticket + back of the ticket
    wrap.innerHTML =
        '<div class="tFront">' +
            '<div class="stripe"></div>' +
            '<div class="tBody">' +
                '<span class="label">Ticket Code</span><strong class="tCode">' + ticket.code + '</strong>' +
                '<span class="label">Event</span><strong>' + ticket.bandName + '</strong>' +
                '<div class="tRow">' +
                    '<div><span class="label">Date</span><strong>' + eventDate + '</strong></div>' +
                    '<div><span class="label">Time</span><strong>' + SHOW_TIME + '</strong></div>' +
                '</div>' +
                '<span class="label">Seats</span><strong>' + ticket.seats.join(', ') + '</strong>' +
                '<span class="label">Place</span><strong>' + venue + '</strong>' +
                '<div class="tScan"><span>SCAN</span><div class="qr"></div><span>ME!</span></div>' +
            '</div>' +
            '<div class="stripe"></div>' +
        '</div>' +
        '<div class="tBack">' +
            '<p class="tSmall">MOSHPIT TICKETING</p>' +
            '<div class="hand">&#129304;</div>' +
            '<h3>' + ticket.bandName + '</h3>' +
            '<p class="tSmall">LIVE IN CONCERT</p>' +
            '<p class="tPaid">' + ticket.seats.length + ' seat(s) | PHP ' + ticket.total + '</p>' +
            '<p class="tSmall">PAID VIA ' + ticket.method.toUpperCase() + '</p>' +
        '</div>';

    // Draw the QR code from the ticket code (only if the QR library loaded)
    const qrBox = wrap.querySelector('.qr');

    if (typeof QRCode !== 'undefined') {
        new QRCode(qrBox, { text: ticket.code, width: 80, height: 80 });
    } else {
        qrBox.textContent = 'QR';
    }

    return wrap;
}

closeModal.addEventListener('click', function() {
    ticketModal.close();
});

// ---------- My tickets (purchase history) ----------
function displayTickets() {

    ticketList.innerHTML = '';

    if (!currentUser) {
        ticketList.textContent = 'Log in to see your tickets.';
        return;
    }

    const mine = tickets.filter(function(t) {
        return t.email === currentUser.email;
    });

    if (mine.length === 0) {
        ticketList.textContent = 'No tickets yet.';
        return;
    }

    mine.forEach(function(ticket) {

        const item = document.createElement('div');
        item.classList.add('ticketItem');
        item.appendChild(makeTicketVisual(ticket));

        const printBtn = document.createElement('button');
        printBtn.type = 'button';
        printBtn.textContent = 'Print';
        printBtn.addEventListener('click', function() {
            window.print();
        });

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.textContent = 'Cancel Ticket';
        cancelBtn.classList.add('deleteBtn');

        cancelBtn.addEventListener('click', function() {

            // Remove this ticket (the seats become free again)
            tickets = tickets.filter(function(t) {
                return t.code !== ticket.code;
            });

            saveTickets();
            displayBands();
            displayTickets();
        });

        const buttons = document.createElement('div');
        buttons.classList.add('ticketButtons');
        buttons.appendChild(printBtn);
        buttons.appendChild(cancelBtn);
        item.appendChild(buttons);

        ticketList.appendChild(item);
    });
}

// ---------- Ticket lookup ----------
lookupForm.addEventListener('submit', function(event) {

    event.preventDefault();

    const found = tickets.find(function(t) {
        return t.code === lookupCode.value.trim().toUpperCase();
    });

    if (found) {
        lookupResult.textContent = 'VALID: ' + found.bandName + ', seats ' + found.seats.join(', ');
    } else {
        lookupResult.textContent = 'Ticket code not found.';
    }
});

// Run when the page opens
displayBands();
displayTickets();
