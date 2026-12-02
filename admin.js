// ===== ADMIN PAGE (admin.html) =====

// Only admins can stay on this page
if (!currentUser || currentUser.role !== 'admin') {
    alert('Admins only!');
    window.location.href = 'login.html';
}

const bandForm = document.querySelector('#bandForm');
const bandName = document.querySelector('#bandName');
const bandGenre = document.querySelector('#bandGenre');
const bandDate = document.querySelector('#bandDate');
const bandPrice = document.querySelector('#bandPrice');
const bandImg = document.querySelector('#bandImg');
const bandHoverImg = document.querySelector('#bandHoverImg');
const submitBtn = document.querySelector('#submitBtn');
const cancelBtn = document.querySelector('#cancelBtn');
const bandTable = document.querySelector('#bandTable');
const salesTable = document.querySelector('#salesTable');
const salesTotal = document.querySelector('#salesTotal');

let editingId = null;

// Colors for newly added bands
const colors = [
    "linear-gradient(135deg, #a855f7, #3b0764)",
    "linear-gradient(135deg, #22c55e, #052e16)",
    "linear-gradient(135deg, #ec4899, #500724)"
];

// ---------- Show bands ----------
function displayBands() {

    bandTable.innerHTML = '';

    bands.forEach(function(band) {

        const row = document.createElement('tr');
        row.innerHTML = '<td>' + band.name + '</td><td>' + band.genre + '</td><td>' +
                        band.date + '</td><td>PHP ' + band.price + '</td>';

        const actionCell = document.createElement('td');

        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.type = 'button';
        editBtn.classList.add('editBtn');

        // Put the band's info back in the form
        editBtn.addEventListener('click', function() {
            editingId = band.id;
            bandName.value = band.name;
            bandGenre.value = band.genre;
            bandDate.value = band.date;
            bandPrice.value = band.price;
            bandImg.value = band.img || '';
            bandHoverImg.value = band.hoverImg || '';
            submitBtn.textContent = 'Update Band';
            cancelBtn.hidden = false;
            bandName.focus();
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.type = 'button';
        deleteBtn.classList.add('deleteBtn');

        deleteBtn.addEventListener('click', function() {

            if (!confirm('Remove ' + band.name + '?')) {
                return;
            }

            bands = bands.filter(function(b) {
                return b.id !== band.id;
            });

            saveBands();
            displayBands();
        });

        actionCell.appendChild(editBtn);
        actionCell.appendChild(deleteBtn);
        row.appendChild(actionCell);
        bandTable.appendChild(row);
    });
}

// ---------- Add or update a band ----------
bandForm.addEventListener('submit', function(event) {

    event.preventDefault();

    if (editingId !== null) {

        const band = bands.find(function(b) {
            return b.id === editingId;
        });

        band.name = bandName.value.trim();
        band.genre = bandGenre.value.trim();
        band.date = bandDate.value;
        band.price = Number(bandPrice.value);
        band.img = bandImg.value.trim();
        band.hoverImg = bandHoverImg.value.trim();

    } else {

        bands.push({
            id: Date.now(),
            name: bandName.value.trim(),
            genre: bandGenre.value.trim(),
            date: bandDate.value,
            venue: 'Moshpit Arena',
            price: Number(bandPrice.value),
            img: bandImg.value.trim(),
            hoverImg: bandHoverImg.value.trim(),
            color: colors[bands.length % colors.length]
        });
    }

    saveBands();
    displayBands();
    resetForm();
});

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    bandForm.reset();
    editingId = null;
    submitBtn.textContent = 'Add Band';
    cancelBtn.hidden = true;
}

// ---------- Sales ----------
function displaySales() {

    salesTable.innerHTML = '';

    let revenue = 0;

    tickets.forEach(function(t) {
        revenue += t.total;

        const row = document.createElement('tr');
        row.innerHTML = '<td>' + t.code + '</td><td>' + t.email + '</td><td>' +
                        t.bandName + '</td><td>' + t.seats.join(', ') + '</td><td>PHP ' + t.total + '</td>';
        salesTable.appendChild(row);
    });

    salesTotal.textContent = tickets.length + ' orders | Total sales: PHP ' + revenue;
}

displayBands();
displaySales();
