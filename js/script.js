const eventForm = document.getElementById("eventForm");
const messageContainer = document.getElementById("messageContainer");
const eventsContainer = document.getElementById("eventsContainer");
const searchInput = document.getElementById("searchInput");
const EVENTS_KEY = "events";

function getStoredEvents() {
    return JSON.parse(localStorage.getItem(EVENTS_KEY)) || [];
}

function setStoredEvents(events) {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

function sortEvents(events) {
    return [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
}

function showMessage(message, type = "success") {
    if (!messageContainer) return;
    messageContainer.innerHTML = `<div class="alert alert-${type} text-dark">${message}</div>`;
    setTimeout(() => {
        if (messageContainer.innerHTML.includes(message)) {
            messageContainer.innerHTML = "";
        }
    }, 4000);
}

function getDaysUntil(dateString) {
    const eventDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(eventDate)) return "Date not set";
    const diff = eventDate - today;
    if (diff < 0) return "Past event";
    const days = Math.ceil(diff / 86400000);
    return `${days} day${days === 1 ? "" : "s"} away`;
}

function formatDate(value) {
    const date = new Date(value);
    return isNaN(date)
        ? value
        : date.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
          });
}

function displayEvents(events) {
    if (!eventsContainer) return;
    eventsContainer.innerHTML = "";

    if (!events.length) {
        eventsContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info text-dark">No events found.</div>
            </div>
        `;
        return;
    }

    events.forEach((event) => {
        eventsContainer.innerHTML += `
        <div class="col-md-4 mb-4">
            <div class="event-card">
                <div id="view-${event.id}">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h3>${event.name}</h3>
                        <span class="event-tag">${event.category}</span>
                    </div>
                    <p class="event-meta"><strong>Date:</strong> ${formatDate(event.date)}</p>
                    <p class="event-meta"><strong>Location:</strong> ${event.location}</p>
                    <p class="event-meta"><strong>Budget:</strong> ${event.budget ? event.budget : "Not set"}</p>
                    <p class="event-meta"><strong>Description:</strong> ${event.description || "No description"}</p>
                    <p class="event-meta"><strong>Status:</strong> ${getDaysUntil(event.date)}</p>
                    <p class="event-meta"><strong>Attendees:</strong> ${(event.attendees || []).length}</p>
                    ${((event.attendees || []).length ? `<div class="attendee-list mb-3"><strong>Registered:</strong><ul>${(event.attendees || []).map(a => `<li>${a.name} (${a.email})</li>`).join("")}</ul></div>` : "")}
                    <div class="d-flex gap-2 flex-wrap mt-3">
                        <button class="btn btn-primary" onclick="toggleRegisterForm(${event.id})">Register</button>
                        <button class="btn btn-warning" onclick="enableEdit(${event.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteEvent(${event.id})">Delete</button>
                    </div>
                </div>
                <div id="register-${event.id}" style="display:none; margin-top:15px;">
                    <div class="mb-2">
                        <input type="text" id="regName-${event.id}" class="form-control" placeholder="Attendee name">
                    </div>
                    <div class="mb-2">
                        <input type="email" id="regEmail-${event.id}" class="form-control" placeholder="Attendee email">
                    </div>
                    <div class="d-flex gap-2 flex-wrap mb-3">
                        <button class="btn btn-success" onclick="registerAttendee(${event.id})">Submit</button>
                        <button class="btn btn-secondary" onclick="toggleRegisterForm(${event.id})">Cancel</button>
                    </div>
                </div>
                <div id="edit-${event.id}" style="display:none;">
                    <div class="mb-2">
                        <input type="text" id="name-${event.id}" class="form-control" value="${event.name}">
                    </div>
                    <div class="mb-2">
                        <select id="category-${event.id}" class="form-control">
                            <option ${event.category === "Music" ? "selected" : ""}>Music</option>
                            <option ${event.category === "Wedding" ? "selected" : ""}>Wedding</option>
                            <option ${event.category === "Birthday" ? "selected" : ""}>Birthday</option>
                            <option ${event.category === "Corporate" ? "selected" : ""}>Corporate</option>
                        </select>
                    </div>
                    <div class="mb-2">
                        <input type="date" id="date-${event.id}" class="form-control" value="${event.date}">
                    </div>
                    <div class="mb-2">
                        <input type="text" id="location-${event.id}" class="form-control" value="${event.location}">
                    </div>
                    <div class="mb-3">
                        <textarea id="description-${event.id}" class="form-control" rows="3">${event.description || ""}</textarea>
                    </div>
                    <div class="d-flex gap-2 flex-wrap">
                        <button class="btn btn-success" onclick="saveEvent(${event.id})">Save</button>
                        <button class="btn btn-secondary" onclick="cancelEdit(${event.id})">Cancel</button>
                    </div>
                </div>
            </div>
        </div>
        `;
    });
}

function enableEdit(id) {
    document.getElementById(`view-${id}`).style.display = "none";
    document.getElementById(`register-${id}`).style.display = "none";
    document.getElementById(`edit-${id}`).style.display = "block";
}

function toggleRegisterForm(id) {
    const registerSection = document.getElementById(`register-${id}`);
    const viewSection = document.getElementById(`view-${id}`);
    if (!registerSection || !viewSection) return;

    if (registerSection.style.display === "none") {
        registerSection.style.display = "block";
        viewSection.style.display = "none";
    } else {
        registerSection.style.display = "none";
        viewSection.style.display = "block";
    }
}

function cancelEdit(id) {
    document.getElementById(`edit-${id}`).style.display = "none";
    document.getElementById(`view-${id}`).style.display = "block";
}

function registerAttendee(id) {
    const events = getStoredEvents();
    const event = events.find((e) => e.id === id);
    if (!event) return;

    const name = document.getElementById(`regName-${id}`).value.trim();
    const email = document.getElementById(`regEmail-${id}`).value.trim();

    if (!name || !email) {
        showMessage("Please enter attendee name and email.", "danger");
        return;
    }

    event.attendees = event.attendees || [];
    event.attendees.push({ name, email, registeredAt: new Date().toISOString() });
    setStoredEvents(sortEvents(events));
    displayEvents(sortEvents(events));
    showMessage(`${name} has been registered.`);
}

function saveEvent(id) {
    const events = getStoredEvents();
    const event = events.find((e) => e.id === id);
    if (!event) return;

    event.name = document.getElementById(`name-${id}`).value;
    event.category = document.getElementById(`category-${id}`).value;
    event.date = document.getElementById(`date-${id}`).value;
    event.location = document.getElementById(`location-${id}`).value;
    event.budget = document.getElementById(`budget-${id}`).value.trim();
    event.description = document.getElementById(`description-${id}`).value;

    setStoredEvents(sortEvents(events));
    displayEvents(sortEvents(events));
    showMessage("Event updated successfully.");
}

function deleteEvent(id) {
    const events = getStoredEvents().filter((event) => event.id !== id);
    setStoredEvents(events);
    displayEvents(sortEvents(events));
    showMessage("Event deleted successfully.", "warning");
}

if (eventForm) {
    eventForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const event = {
            id: Date.now(),
            name: document.getElementById("eventName").value,
            category: document.getElementById("eventCategory").value,
            date: document.getElementById("eventDate").value,
            location: document.getElementById("eventLocation").value,
            budget: document.getElementById("eventBudget").value.trim(),
            description: document.getElementById("eventDescription").value,
            attendees: [],
        };

        const events = sortEvents([...getStoredEvents(), event]);
        setStoredEvents(events);
        showMessage("Event created successfully.");
        eventForm.reset();
    });
}

if (eventsContainer) {
    const events = sortEvents(getStoredEvents());
    displayEvents(events);

    if (searchInput) {
        searchInput.addEventListener("keyup", () => {
            const keyword = searchInput.value.toLowerCase();
            const filtered = events.filter((event) =>
                event.name.toLowerCase().includes(keyword) ||
                event.category.toLowerCase().includes(keyword) ||
                event.location.toLowerCase().includes(keyword) ||
                event.description.toLowerCase().includes(keyword)
            );
            displayEvents(filtered);
        });
    }
}
