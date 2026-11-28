// Details of the resources available in the neighborhood
const resources = [
    {
        name: "Community Hall",
        description: "A large hall for meetings, functions and events.",
        available: true
    },
    {
        name: "Sports Ground",
        description: "An open ground for cricket, football and other games.",
        available: true
    },
    {
        name: "Gym",
        description: "A room with exercise machines and other fitness equipment.",
        available: true
    },
    {
        name: "Guest Room",
        description: "A furnished room for guests visiting the neighborhood.",
        available: true
    },
    {
        name: "Library Room",
        description: "A quiet place for reading and group study.",
        available: true
    },
    {
        name: "Sports Equipment",
        description: "Bats, balls, rackets and nets for community use.",
        available: false
    }
];

// This array will store all booking requests
let bookings = [];
let nextBookingId = 1;


// Display the resource cards on the page
function showResources() {
    let cards = "";

    for (let resource of resources) {
        let statusText = resource.available ? "Available" : "Not Available";
        let statusClass = resource.available ? "available" : "not-available";

        cards += `
            <div class="card">
                <h3>${resource.name}</h3>
                <p>${resource.description}</p>
                <p class="${statusClass}">${statusText}</p>
                <button class="btn"
                    onclick="bookNow('${resource.name}', ${resource.available})">
                    Book Now
                </button>
            </div>
        `;
    }

    document.getElementById("resourceList").innerHTML = cards;
}


// When someone clicks Book Now, select that resource in the form
function bookNow(resourceName, isAvailable) {
    if (isAvailable === false) {
        showMessage("Sorry, this resource is not available right now.", "error");
        return;
    }

    document.getElementById("resource").value = resourceName;
    document.getElementById("book").scrollIntoView({ behavior: "smooth" });
}


// Add the available resources to the dropdown list
function fillResourceDropdown() {
    let options = '<option value="">-- Select a resource --</option>';

    for (let resource of resources) {
        if (resource.available) {
            options += `
                <option value="${resource.name}">${resource.name}</option>
            `;
        }
    }

    document.getElementById("resource").innerHTML = options;
}


// Show a message below the booking form
function showMessage(message, messageType) {
    let messageBox = document.getElementById("message");

    messageBox.textContent = message;
    messageBox.className = messageType;
}


// Check whether the selected time is already booked
function isTimeAlreadyBooked(resourceName, bookingDate, startTime, endTime) {
    for (let booking of bookings) {
        let bookingIsActive =
            booking.status === "Pending" || booking.status === "Approved";

        if (
            bookingIsActive &&
            booking.resource === resourceName &&
            booking.date === bookingDate &&
            startTime < booking.end &&
            booking.start < endTime
        ) {
            return true;
        }
    }

    return false;
}


// Get the details from the form and save a booking request
function submitBooking(event) {
    event.preventDefault();

    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let resource = document.getElementById("resource").value;
    let date = document.getElementById("date").value;
    let startTime = document.getElementById("startTime").value;
    let endTime = document.getElementById("endTime").value;

    // Use today's date so that users cannot book an earlier date
    let today = new Date();
    let todayDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    if (
        name === "" ||
        email === "" ||
        resource === "" ||
        date === "" ||
        startTime === "" ||
        endTime === ""
    ) {
        showMessage("Please fill in all the fields.", "error");
    } else if (!email.includes("@")) {
        showMessage("Please enter a valid email address.", "error");
    } else if (date < todayDate) {
        showMessage("Booking date cannot be in the past.", "error");
    } else if (startTime >= endTime) {
        showMessage("End time must be after start time.", "error");
    } else if (
        isTimeAlreadyBooked(resource, date, startTime, endTime)
    ) {
        showMessage(
            resource + " is already booked at this time. Please choose another time.",
            "error"
        );
    } else {
        let newBooking = {
            id: nextBookingId,
            name: name,
            email: email,
            resource: resource,
            date: date,
            start: startTime,
            end: endTime,
            status: "Pending"
        };

        bookings.push(newBooking);
        nextBookingId++;

        showMessage("Booking submitted successfully! Status: Pending.", "success");
        document.getElementById("bookingForm").reset();
        showTables();
    }
}


// Change the status of a booking
function changeBookingStatus(bookingId, newStatus) {
    for (let booking of bookings) {
        if (booking.id === bookingId) {
            booking.status = newStatus;
            break;
        }
    }

    showTables();
}


// Ask before cancelling a booking
function cancelBooking(bookingId) {
    let answer = confirm("Do you want to cancel this booking?");

    if (answer) {
        changeBookingStatus(bookingId, "Cancelled");
    }
}


// Show the bookings made by the users
function showMyBookings() {
    let rows = "";

    for (let booking of bookings) {
        let actionButton = "-";

        if (booking.status === "Pending" || booking.status === "Approved") {
            actionButton = `
                <button class="small-btn cancel"
                    onclick="cancelBooking(${booking.id})">
                    Cancel
                </button>
            `;
        }

        rows += `
            <tr>
                <td>${booking.resource}</td>
                <td>${booking.date}</td>
                <td>${booking.start} - ${booking.end}</td>
                <td class="status-${booking.status}">${booking.status}</td>
                <td>${actionButton}</td>
            </tr>
        `;
    }

    if (rows === "") {
        rows = '<tr><td colspan="5">No bookings yet.</td></tr>';
    }

    document.getElementById("myBookingsTable").innerHTML = rows;
}


// Show all booking requests in the admin section
function showAdminTable() {
    let rows = "";

    for (let booking of bookings) {
        let actionButtons = "-";

        if (booking.status === "Pending") {
            actionButtons = `
                <button class="small-btn approve"
                    onclick="changeBookingStatus(${booking.id}, 'Approved')">
                    Approve
                </button>

                <button class="small-btn reject"
                    onclick="changeBookingStatus(${booking.id}, 'Rejected')">
                    Reject
                </button>
            `;
        }

        rows += `
            <tr>
                <td>${booking.name}</td>
                <td>${booking.email}</td>
                <td>${booking.resource}</td>
                <td>${booking.date}</td>
                <td>${booking.start} - ${booking.end}</td>
                <td class="status-${booking.status}">${booking.status}</td>
                <td>${actionButtons}</td>
            </tr>
        `;
    }

    if (rows === "") {
        rows = '<tr><td colspan="7">No booking requests.</td></tr>';
    }

    document.getElementById("adminTable").innerHTML = rows;
}


// Refresh both tables after a booking is changed
function showTables() {
    showMyBookings();
    showAdminTable();
}


// These functions run when the website first opens
showResources();
fillResourceDropdown();
showTables();

document.getElementById("bookingForm").addEventListener("submit", submitBooking);