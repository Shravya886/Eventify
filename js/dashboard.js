const events = JSON.parse(localStorage.getItem("events")) || [];
const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

const totalEvents = sortedEvents.length;
const music = sortedEvents.filter((event) => event.category === "Music").length;
const wedding = sortedEvents.filter((event) => event.category === "Wedding").length;
const birthday = sortedEvents.filter((event) => event.category === "Birthday").length;
const corporate = sortedEvents.filter((event) => event.category === "Corporate").length;

const today = new Date();
today.setHours(0, 0, 0, 0);
const upcomingEvents = sortedEvents.filter((event) => new Date(event.date) >= today).length;
const pastEvents = totalEvents - upcomingEvents;
const totalAttendees = sortedEvents.reduce((sum, event) => sum + ((event.attendees || []).length), 0);
const nextEvent = sortedEvents.find((event) => new Date(event.date) >= today);

const totalEventsEl = document.getElementById("totalEvents");
const musicEventsEl = document.getElementById("musicEvents");
const weddingEventsEl = document.getElementById("weddingEvents");
const birthdayEventsEl = document.getElementById("BirthdayEvents");
const corporateEventsEl = document.getElementById("CorporateEvents");
const upcomingEventsEl = document.getElementById("upcomingEvents");
const pastEventsEl = document.getElementById("pastEvents");
const totalAttendeesEl = document.getElementById("totalAttendees");
const nextEventEl = document.getElementById("nextEvent");

if (totalEventsEl) totalEventsEl.innerText = totalEvents;
if (musicEventsEl) musicEventsEl.innerText = music;
if (weddingEventsEl) weddingEventsEl.innerText = wedding;
if (birthdayEventsEl) birthdayEventsEl.innerText = birthday;
if (corporateEventsEl) corporateEventsEl.innerText = corporate;
if (upcomingEventsEl) upcomingEventsEl.innerText = upcomingEvents;
if (pastEventsEl) pastEventsEl.innerText = pastEvents;
if (totalAttendeesEl) totalAttendeesEl.innerText = totalAttendees;
if (nextEventEl) nextEventEl.innerText = nextEvent ? `${nextEvent.name} (${new Date(nextEvent.date).toLocaleDateString()})` : "None";

const darkModeBtn = document.getElementById("darkModeBtn");
if (darkModeBtn) {
    darkModeBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
    });
}
