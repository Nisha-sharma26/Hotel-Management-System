let isAdminViewOpen = false;
let loggedInCustomer = null;
let pendingRoomToBook = null; 

// Mock Bookings Data
const bookings = [
    { id: "VNS-001", name: "Aarav Sharma", room: "Ganges View Suite", checkIn: "2026-03-01", checkOut: "2026-03-03", amount: 11000, status: "Accepted" },
    { id: "VNS-002", name: "Priya Patel", room: "Heritage Deluxe", checkIn: "2026-03-02", checkOut: "2026-03-04", amount: 7000, status: "Pending" },
    { id: "VNS-003", name: "Rohan Gupta", room: "Pilgrim Standard", checkIn: "2026-03-05", checkOut: "2026-03-06", amount: 2000, status: "Accepted" }
];

// --- Modal Logic ---
function openModal(modalId) { document.getElementById(modalId).style.display = 'flex'; }
function closeModal(modalId) { 
    document.getElementById(modalId).style.display = 'none'; 
    document.getElementById('admin-error').style.display = 'none';
}

// --- Admin Logic ---
function handleAdminButtonClick() {
    if (isAdminViewOpen) {
        isAdminViewOpen = false;
        toggleViews();
    } else {
        openModal('admin-modal');
    }
}

function verifyAdmin() {
    const id = document.getElementById('admin-id').value;
    const pass = document.getElementById('admin-pass').value;

    if (id === 'admin' && pass === '12345') {
        closeModal('admin-modal');
        isAdminViewOpen = true;
        toggleViews();
        document.getElementById('admin-id').value = '';
        document.getElementById('admin-pass').value = '';
    } else {
        document.getElementById('admin-error').style.display = 'block';
    }
}

function toggleViews() {
    document.getElementById('public-view').style.display = isAdminViewOpen ? 'none' : 'block';
    document.getElementById('admin-view').style.display = isAdminViewOpen ? 'block' : 'none';
    document.getElementById('admin-toggle-btn').innerText = isAdminViewOpen ? 'Logout & View Website' : 'Admin Login';
    
    // Hide nav links in admin mode for a cleaner dashboard
    const navLinks = document.querySelector('.nav-links');
    if(navLinks) navLinks.style.display = isAdminViewOpen ? 'none' : 'flex';

    if(isAdminViewOpen) loadBookings();
}

// --- Customer & Booking Logic ---
function initiateBooking(roomName, price) {
    if (!loggedInCustomer) {
        pendingRoomToBook = { name: roomName, price: price };
        openModal('customer-modal');
    } else {
        processBooking(roomName, price);
    }
}

function loginCustomer() {
    const name = document.getElementById('cust-name').value;
    if (name.trim() === '') {
        alert("Please enter your name.");
        return;
    }
    
    loggedInCustomer = name;
    document.getElementById('user-greeting').innerText = `Namaste, ${name}`;
    document.getElementById('user-greeting').style.display = 'inline-block';
    closeModal('customer-modal');

    if (pendingRoomToBook) {
        processBooking(pendingRoomToBook.name, pendingRoomToBook.price);
        pendingRoomToBook = null; 
    }
}

function processBooking(roomName, price) {
    const randomId = "VNS-" + Math.floor(Math.random() * 900 + 100);
    
    bookings.push({
        id: randomId,
        name: loggedInCustomer,
        room: roomName,
        checkIn: "2026-03-10", 
        checkOut: "2026-03-12",
        amount: price * 2,
        status: "Pending" 
    });

    alert(`Booking Request Sent!\nRoom: ${roomName}\nYour request is pending admin approval.`);
}

// --- Dashboard Actions & Render Logic ---
function updateBookingStatus(id, newStatus) {
    const bookingIndex = bookings.findIndex(b => b.id === id);
    if (bookingIndex !== -1) {
        bookings[bookingIndex].status = newStatus;
        loadBookings(); 
    }
}

function loadBookings() {
    const tbody = document.getElementById('bookings-body');
    tbody.innerHTML = '';
    
    const reversedBookings = [...bookings].reverse();
    
    reversedBookings.forEach(booking => {
        let statusClass = '';
        if(booking.status === 'Pending') statusClass = 'status-pending';
        if(booking.status === 'Accepted') statusClass = 'status-accepted';
        if(booking.status === 'Rejected') statusClass = 'status-rejected';

        let actionButtons = '';
        if (booking.status === 'Pending') {
            actionButtons = `
                <button class="btn-accept" onclick="updateBookingStatus('${booking.id}', 'Accepted')">Accept</button>
                <button class="btn-reject" onclick="updateBookingStatus('${booking.id}', 'Rejected')">Reject</button>
            `;
        } else if (booking.status === 'Accepted') {
            actionButtons = `<button class="btn-bill" onclick="generatePDF('${booking.id}', '${booking.name}', '${booking.room}', '${booking.checkIn}', '${booking.checkOut}', ${booking.amount})">Generate Bill</button>`;
        } else {
            actionButtons = `<span style="color: #721c24; font-weight: 600;">Declined</span>`;
        }

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${booking.id}</strong></td>
            <td>${booking.name}</td>
            <td>${booking.room}</td>
            <td>${booking.checkIn}</td>
            <td>${booking.checkOut}</td>
            <td>₹${booking.amount}</td>
            <td><span class="status-badge ${statusClass}">${booking.status}</span></td>
            <td>${actionButtons}</td>
        `;
        tbody.appendChild(row);
    });
}

// --- PDF Logic ---
function generatePDF(id, name, room, checkIn, checkOut, amount) {
    const invoiceHTML = `
        <div style="padding: 40px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333;">
            <div style="text-align: center; border-bottom: 2px solid #8B0000; padding-bottom: 20px; margin-bottom: 30px;">
                <h1 style="color: #8B0000; margin: 0; font-size: 28px;">Kashi Heritage Inn</h1>
                <p style="margin: 5px 0 0; color: #666;">Dashashwamedh Ghat Road, Varanasi, UP 221001</p>
            </div>
            
            <div style="display: flex; justify-content: space-between; margin-bottom: 40px;">
                <div>
                    <h3 style="margin: 0 0 10px; color: #8B0000;">Billed To:</h3>
                    <p style="margin: 0;"><strong>${name}</strong></p>
                </div>
                <div style="text-align: right;">
                    <h3 style="margin: 0 0 10px; color: #8B0000;">Invoice Details:</h3>
                    <p style="margin: 0;"><strong>Invoice No:</strong> ${id}</p>
                    <p style="margin: 0;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                </div>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                <thead>
                    <tr style="background-color: #8B0000; color: white;">
                        <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Description</th>
                        <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Check-In</th>
                        <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Check-Out</th>
                        <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="padding: 12px; border: 1px solid #ddd;">Room: ${room}</td>
                        <td style="padding: 12px; border: 1px solid #ddd;">${checkIn}</td>
                        <td style="padding: 12px; border: 1px solid #ddd;">${checkOut}</td>
                        <td style="padding: 12px; text-align: right; border: 1px solid #ddd;">₹${amount}</td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" style="padding: 12px; text-align: right; font-weight: bold; border: 1px solid #ddd;">Total Amount:</td>
                        <td style="padding: 12px; text-align: right; font-weight: bold; font-size: 1.1em; color: #8B0000; border: 1px solid #ddd;">₹${amount}</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    `;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = invoiceHTML;

    const opt = {
        margin:       0,
        filename:     `Invoice_${id}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(wrapper).save();
}