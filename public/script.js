const signupForm = document.getElementById('signupForm');
const profileForm = document.getElementById('profileForm');
const loginForm = document.getElementById('loginForm');
const eventForm = document.getElementById('eventForm');
const eventsList = document.getElementById('eventsList');
const mapElement = document.getElementById('map');
const eventDateInput = document.getElementById('date');
const searchButton = document.getElementById('searchButton');
const showAllButton = document.getElementById('showAllButton');
const searchCity = document.getElementById('searchCity');
const logoutButton = document.getElementById('logoutButton');
const loginLink = document.getElementById('loginLink');
const signupLink = document.getElementById('signupLink');
const profileLink = document.getElementById('profileLink');

let pingoMap;
let eventMarkers;

if (mapElement && typeof L !== 'undefined') {
    pingoMap = L.map('map').setView([30.5161, 76.6597], 12);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(pingoMap);

    eventMarkers = L.layerGroup().addTo(pingoMap);
}

async function checkProfile(userId) {
    const response = await fetch(`/api/profile/${userId}`);

    if (!response.ok) {
        return false;
    }

    const profile = await response.json();
    return profile.profileCompleted === true;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const characters = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return characters[character];
    });
}

async function loadEvents(city = '') {
    if (!eventsList) return;

    try {
        const response = await fetch(`/api/events?city=${encodeURIComponent(city)}`);
        const events = await response.json();

        if (!response.ok) {
            throw new Error('Could not load events.');
        }

        const eventCount = document.getElementById('eventCount');

        if (eventCount) {
            eventCount.textContent = `${events.length} ${events.length === 1 ? 'event' : 'events'} found`;
        }

        eventsList.innerHTML = '';

        if (eventMarkers) {
            eventMarkers.clearLayers();
        }

        const markerPositions = [];

        events.forEach(event => {
            const card = document.createElement('div');
            const title = document.createElement('h3');
            const details = document.createElement('p');
            const description = document.createElement('p');
            const locationDetails = document.createElement('p');
            const joinButton = document.createElement('button');

            title.textContent = event.title;
            details.textContent = `${event.city} | ${event.date} | Created by ${event.createdByName} | ${(event.attendees || []).length} attending`;
            description.textContent = event.description || '';
            locationDetails.textContent = `📍 ${event.location || event.city}`;
            joinButton.textContent = 'Join Event';

            if (
                eventMarkers &&
                event.latitude != null &&
                event.longitude != null &&
                Number.isFinite(Number(event.latitude)) &&
                Number.isFinite(Number(event.longitude))
            ) {
                const latitude = Number(event.latitude);
                const longitude = Number(event.longitude);

                const marker = L.marker([latitude, longitude]).addTo(eventMarkers);

const popup = document.createElement('div');

const title = document.createElement('strong');
title.textContent = event.title;

const location = document.createElement('p');
location.textContent = event.location || event.city;

const date = document.createElement('p');
date.textContent = event.date;

const joinButton = document.createElement('button');
joinButton.textContent = 'Join Event';
joinButton.className = 'primary-button';

joinButton.addEventListener('click', async function () {
    const userId = localStorage.getItem('userId');

    if (!userId) {
        alert('Please log in first.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const profileComplete = await checkProfile(userId);

        if (!profileComplete) {
            alert('Please complete your profile first.');
            window.location.href = 'profile.html';
            return;
        }

        const response = await fetch(`/api/events/${event.id}/join`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId })
        });

        const data = await response.json();

        alert(data.message);

        if (response.ok) {
            loadEvents(city);
        }
    } catch (error) {
        alert('Could not connect to the server.');
    }
});

popup.append(title, location, date, joinButton);
marker.bindPopup(popup);

                markerPositions.push([latitude, longitude]);
            }

            joinButton.addEventListener('click', async function() {
                const userId = localStorage.getItem('userId');

                if (!userId) {
                    alert('Please log in first.');
                    window.location.href = 'login.html';
                    return;
                }

                try {
                    if (!await checkProfile(userId)) {
                        alert('Please complete your profile first.');
                        window.location.href = 'profile.html';
                        return;
                    }

                    const response = await fetch(`/api/events/${event.id}/join`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ userId })
                    });

                    const data = await response.json();
                    alert(data.message);

                    if (response.ok) {
                        loadEvents(city);
                    }
                } catch (error) {
                    alert('Could not connect to the server.');
                }
            });

            card.appendChild(title);
            card.appendChild(details);
            card.appendChild(locationDetails);
            card.appendChild(description);
            card.appendChild(joinButton);

            const userId = localStorage.getItem('userId');

            if (event.createdBy === userId) {
                const editButton = document.createElement('button');
                const deleteButton = document.createElement('button');

                editButton.textContent = 'Edit Event';
                deleteButton.textContent = 'Delete Event';

                editButton.addEventListener('click', async function() {
                    const title = prompt('Event name:', event.title);
                    if (title === null) return;

                    const updatedCity = prompt('City:', event.city);
                    if (updatedCity === null) return;

                    const location = prompt('Event location:', event.location || event.city);
                    if (location === null) return;

                    const date = prompt('Event date (YYYY-MM-DD):', event.date);
                    if (date === null) return;

                    const description = prompt('Description:', event.description || '');
                    if (description === null) return;

                    try {
                        const response = await fetch(`/api/events/${event.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                userId,
                                title,
                                city: updatedCity,
                                location,
                                date,
                                description
                            })
                        });

                        const data = await response.json();
                        alert(data.message);

                        if (response.ok) {
                            loadEvents(city);
                        }
                    } catch (error) {
                        alert('Could not update event.');
                    }
                });

                deleteButton.addEventListener('click', async function() {
                    if (!confirm('Are you sure you want to delete this event?')) return;

                    try {
                        const response = await fetch(`/api/events/${event.id}`, {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ userId })
                        });

                        const data = await response.json();
                        alert(data.message);

                        if (response.ok) {
                            loadEvents(city);
                        }
                    } catch (error) {
                        alert('Could not delete event.');
                    }
                });

                card.appendChild(editButton);
                card.appendChild(deleteButton);
            }

            if (event.latitude != null && event.longitude != null) {
                const directionsButton = document.createElement('button');
                directionsButton.textContent = 'Get Directions';

                directionsButton.addEventListener('click', function() {
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${event.latitude},${event.longitude}`;
                    window.open(url, '_blank', 'noopener,noreferrer');
                });

                card.appendChild(directionsButton);
            }

            eventsList.appendChild(card);
        });

        if (events.length === 0) {
            eventsList.textContent = city
                ? 'No events found in this city.'
                : 'No events yet. Be the first to create one!';
        }

        if (pingoMap) {
            if (markerPositions.length === 1) {
                pingoMap.setView(markerPositions[0], 14);
            } else if (markerPositions.length > 1) {
                pingoMap.fitBounds(markerPositions, { padding: [40, 40] });
            } else if (city.trim()) {
                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(city)}`
                    );

                    const places = await response.json();

                    if (places.length > 0) {
                        pingoMap.setView(
                            [Number(places[0].lat), Number(places[0].lon)],
                            12
                        );
                    }
                } catch (error) {
                    console.log('Could not find the city on the map.');
                }
            } else {
                pingoMap.setView([30.5161, 76.6597], 12);
            }
        }
    } catch (error) {
        eventsList.textContent = 'Could not load events.';
        console.error(error);
    }
}

if (signupForm) {
    signupForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            localStorage.setItem('userId', data.userId);
            localStorage.setItem('userName', name);

            alert(data.message);
            window.location.href = 'profile.html';
        } catch (error) {
            alert('Could not connect to the server.');
        }
    });
}

if (profileForm) {
    profileForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const userId = localStorage.getItem('userId');
        const fullName = document.getElementById('fullName').value;
        const city = document.getElementById('city').value;
        const interests = document.getElementById('interests').value;
        const bio = document.getElementById('bio').value;

        try {
            const response = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, fullName, city, interests, bio })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            window.location.href = 'index.html';
        } catch (error) {
            alert('Could not connect to the server.');
        }
    });

    const userId = localStorage.getItem('userId');

    if (userId) {
        fetch(`/api/profile/${userId}`)
            .then(response => response.json())
            .then(data => {
                document.getElementById('fullName').value = data.fullName || '';
                document.getElementById('city').value = data.city || '';
                document.getElementById('interests').value = data.interests || '';
                document.getElementById('bio').value = data.bio || '';
            })
            .catch(() => {
                console.log('Could not load profile.');
            });
    }
}

if (loginForm) {
    loginForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            localStorage.setItem('userId', data.userId);
            localStorage.setItem('userName', data.name);

            alert(data.message);
            window.location.href = 'index.html';
        } catch (error) {
            alert('Could not connect to the server.');
        }
    });
}

if (eventForm) {
    eventForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const userId = localStorage.getItem('userId');

        if (!userId) {
            alert('Please log in before creating an event.');
            window.location.href = 'login.html';
            return;
        }

        try {
            if (!await checkProfile(userId)) {
                alert('Please complete your profile first.');
                window.location.href = 'profile.html';
                return;
            }

            const title = document.getElementById('title').value.trim();
            const city = document.getElementById('city').value.trim();
            const location = document.getElementById('location').value.trim();
            const date = document.getElementById('date').value;
            const description = document.getElementById('description').value.trim();

            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    city,
                    location,
                    date,
                    description,
                    userId
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            eventForm.reset();

            if (eventDateInput) {
                eventDateInput.min = new Date().toISOString().split('T')[0];
            }

            loadEvents();
        } catch (error) {
            alert('Could not connect to the server.');
        }
    });
}

if (logoutButton) {
    logoutButton.addEventListener('click', function(event) {
        event.preventDefault();

        localStorage.removeItem('userId');
        localStorage.removeItem('userName');

        alert('Logged out successfully!');
        window.location.href = 'index.html';
    });
}

if (localStorage.getItem('userId')) {
    if (loginLink) loginLink.style.display = 'none';
    if (signupLink) signupLink.style.display = 'none';
} else {
    if (logoutButton) logoutButton.style.display = 'none';
    if (profileLink) profileLink.style.display = 'none';
}

if (searchButton) {
    searchButton.addEventListener('click', function() {
        loadEvents(searchCity ? searchCity.value.trim() : '');
    });
}

if (searchCity) {
    searchCity.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            loadEvents(searchCity.value.trim());
        }
    });
}

if (showAllButton) {
    showAllButton.addEventListener('click', function() {
        if (searchCity) {
            searchCity.value = '';
        }

        loadEvents();
    });
}

if (eventDateInput) {
    eventDateInput.min = new Date().toISOString().split('T')[0];
}

document.addEventListener('DOMContentLoaded', async function() {
    const userId = localStorage.getItem('userId');
    const currentPage = window.location.pathname;

    const isHome = currentPage === '/' || currentPage.endsWith('/index.html');
    const isEvents = currentPage.endsWith('/events.html');
    const isLogin = currentPage.endsWith('/login.html');
    const isSignup = currentPage.endsWith('/signup.html');
    const isProfile = currentPage.endsWith('/profile.html');

    if (!userId) {
        if (isEvents) {
            window.location.href = 'login.html';
        }
        return;
    }

    try {
        const response = await fetch(`/api/profile/${userId}`);

        if (!response.ok) {
            localStorage.removeItem('userId');
            localStorage.removeItem('userName');
            window.location.href = 'login.html';
            return;
        }

        const profile = await response.json();

        if (!profile.profileCompleted) {
            if (!isProfile && !isLogin && !isSignup) {
                window.location.href = 'profile.html';
            }
            return;
        }

        if (isHome || isLogin || isSignup) {
            window.location.href = 'events.html';
        }
    } catch (error) {
        console.log('Could not check profile.');
    }
});

loadEvents();
