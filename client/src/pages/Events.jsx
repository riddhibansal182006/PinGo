
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';

function Events() {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [city, setCity] = useState('');
    const [searchCity, setSearchCity] = useState('');
    const [eventCount, setEventCount] = useState(0);

    const [title, setTitle] = useState('');
    const [eventCity, setEventCity] = useState('');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState('');
    const [description, setDescription] = useState('');

    const [loading, setLoading] = useState(false);

    const mapRef = useRef(null);
    const markersRef = useRef(null);

    const userId = localStorage.getItem('userId');

    const today = new Date().toISOString().split('T')[0];

    async function checkProfile(id) {
        const response = await fetch(`/api/profile/${id}`);

        if (!response.ok) {
            return false;
        }

        const profile = await response.json();
        return profile.profileCompleted === true;
    }

    async function loadEvents(search = '') {
        try {
            const response = await fetch(
                `/api/events?city=${encodeURIComponent(search)}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error('Could not load events.');
            }

            setEvents(data);
            setEventCount(data.length);
        } catch (error) {
            alert('Could not load events.');
            console.error(error);
        }
    }

    useEffect(() => {
        if (!userId) {
            window.location.href = '/login';
            return;
        }

        checkProfile(userId).then(profileComplete => {
            if (!profileComplete) {
                window.location.href = '/profile';
            }
        });

        loadEvents();
    }, []);

    useEffect(() => {
        if (!mapRef.current) {
            mapRef.current = L.map('map').setView(
                [30.5161, 76.6597],
                12
            );

            L.tileLayer(
                'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                {
                    attribution: '&copy; OpenStreetMap contributors'
                }
            ).addTo(mapRef.current);

            markersRef.current = L.layerGroup().addTo(mapRef.current);
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
                markersRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!mapRef.current || !markersRef.current) {
            return;
        }

        markersRef.current.clearLayers();

        const markerPositions = [];

        events.forEach(event => {
            if (
                event.latitude == null ||
                event.longitude == null ||
                !Number.isFinite(Number(event.latitude)) ||
                !Number.isFinite(Number(event.longitude))
            ) {
                return;
            }

            const latitude = Number(event.latitude);
            const longitude = Number(event.longitude);

            const marker = L.marker([latitude, longitude]).addTo(
                markersRef.current
            );

            const popup = document.createElement('div');

            const eventTitle = document.createElement('strong');
            eventTitle.textContent = event.title;

            const eventLocation = document.createElement('p');
            eventLocation.textContent = event.location || event.city;

            const eventDate = document.createElement('p');
            eventDate.textContent = event.date;

            const joinButton = document.createElement('button');
            joinButton.textContent = 'Join Event';
            joinButton.className = 'primary-button';

            joinButton.addEventListener('click', () => {
                joinEvent(event.id);
            });

            popup.append(
                eventTitle,
                eventLocation,
                eventDate,
                joinButton
            );

            marker.bindPopup(popup);

            markerPositions.push([latitude, longitude]);
        });

        if (markerPositions.length === 1) {
            mapRef.current.setView(markerPositions[0], 14);
        } else if (markerPositions.length > 1) {
            mapRef.current.fitBounds(markerPositions, {
                padding: [40, 40]
            });
        } else if (city.trim()) {
            fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(city)}`
            )
                .then(response => response.json())
                .then(places => {
                    if (places.length > 0 && mapRef.current) {
                        mapRef.current.setView(
                            [
                                Number(places[0].lat),
                                Number(places[0].lon)
                            ],
                            12
                        );
                    }
                })
                .catch(() => {
                    console.log('Could not find the city on the map.');
                });
        } else {
            mapRef.current.setView([30.5161, 76.6597], 12);
        }
    }, [events, city]);

    async function handleCreateEvent(event) {
        event.preventDefault();

        const userId = localStorage.getItem('userId');

        if (!userId) {
            alert('Please log in before creating an event.');
            window.location.href = '/login';
            return;
        }

        try {
            if (!await checkProfile(userId)) {
                alert('Please complete your profile first.');
                window.location.href = '/profile';
                return;
            }

            setLoading(true);

            const response = await fetch('/api/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: title.trim(),
                    city: eventCity.trim(),
                    location: location.trim(),
                    date,
                    description: description.trim(),
                    userId
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);

            setTitle('');
            setEventCity('');
            setLocation('');
            setDate('');
            setDescription('');

            loadEvents(city);
        } catch (error) {
            alert('Could not connect to the server.');
        } finally {
            setLoading(false);
        }
    }

    async function joinEvent(eventId) {
        const userId = localStorage.getItem('userId');

        if (!userId) {
            alert('Please log in first.');
            window.location.href = '/login';
            return;
        }

        try {
            if (!await checkProfile(userId)) {
                alert('Please complete your profile first.');
                window.location.href = '/profile';
                return;
            }

            const response = await fetch(`/api/events/${eventId}/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ userId })
            });

            const data = await response.json();

if (response.ok) {
    navigate(`/chats/${eventId}`);
} else {
    alert(data.message);
}
        } catch (error) {
            alert('Could not connect to the server.');
        }
    }

    async function editEvent(event) {
        const userId = localStorage.getItem('userId');

        const updatedTitle = prompt('Event name:', event.title);
        if (updatedTitle === null) return;

        const updatedCity = prompt('City:', event.city);
        if (updatedCity === null) return;

        const updatedLocation = prompt(
            'Event location:',
            event.location || event.city
        );
        if (updatedLocation === null) return;

        const updatedDate = prompt(
            'Event date (YYYY-MM-DD):',
            event.date
        );
        if (updatedDate === null) return;

        const updatedDescription = prompt(
            'Description:',
            event.description || ''
        );
        if (updatedDescription === null) return;

        try {
            const response = await fetch(`/api/events/${event.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId,
                    title: updatedTitle,
                    city: updatedCity,
                    location: updatedLocation,
                    date: updatedDate,
                    description: updatedDescription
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
    }

    async function deleteEvent(eventId) {
        if (!confirm('Are you sure you want to delete this event?')) {
            return;
        }

        const userId = localStorage.getItem('userId');

        try {
            const response = await fetch(`/api/events/${eventId}`, {
                method: 'DELETE',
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
            alert('Could not delete event.');
        }
    }

    function getDirections(event) {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${event.latitude},${event.longitude}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    function handleSearch() {
        setCity(searchCity.trim());
        loadEvents(searchCity.trim());
    }

    function handleShowAll() {
        setSearchCity('');
        setCity('');
        loadEvents();
    }

    function handleLogout(event) {
        event.preventDefault();

        localStorage.removeItem('userId');
        localStorage.removeItem('userName');

        alert('Logged out successfully!');
        window.location.href = '/';
    }

    return (
        <>
            <header className="events-header">
                <a href="/" className="events-brand">
                    <img src="/pingo-logo.png" alt="PinGo logo" />
                    <span>PinGo</span>
                </a>

                <nav>
                    <a href="/">Home</a>
                    <a href="/events">Events</a>
                    <a href="/chats">My Chats</a>

                    {userId ? (
                        <>
                            <a href="/profile">My Profile</a>
                            <a href="#" onClick={handleLogout}>Logout</a>
                        </>
                    ) : (
                        <>
                            <a href="/login">Login</a>
                            <a href="/signup">Sign Up</a>
                        </>
                    )}
                </nav>
            </header>

            <main>
                <section className="events-intro">
                    <span className="hero-label">GOOD PLANS START HERE</span>
                    <h1>Find your next <span>something.</span></h1>
                    <p>
                        Discover local plans, meet new people, and make your
                        free time more memorable.
                    </p>
                </section>

                <section className="create-event-section">
                    <div className="section-heading">
                        <div>
                            <span className="hero-label">GOT A PLAN?</span>
                            <h2>Create an Event</h2>
                            <p>Bring people together around something you love.</p>
                        </div>
                    </div>

                    <form
                        id="eventForm"
                        className="event-form"
                        onSubmit={handleCreateEvent}
                    >
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="title">Event name</label>
                                <input
                                    type="text"
                                    id="title"
                                    placeholder="e.g. Weekend shopping"
                                    value={title}
                                    onChange={event => setTitle(event.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="eventCity">City</label>
                                <input
                                    type="text"
                                    id="eventCity"
                                    placeholder="Enter city"
                                    value={eventCity}
                                    onChange={event => setEventCity(event.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="location">Event location</label>
                                <input
                                    type="text"
                                    id="location"
                                    placeholder="e.g. Elante Mall, Chandigarh"
                                    value={location}
                                    onChange={event => setLocation(event.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="date">Date</label>
                                <input
                                    type="date"
                                    id="date"
                                    min={today}
                                    value={date}
                                    onChange={event => setDate(event.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="description">
                                    Tell people about your plan
                                </label>
                                <textarea
                                    id="description"
                                    placeholder="What are you planning? Who can join?"
                                    value={description}
                                    onChange={event => setDescription(event.target.value)}
                                />
                            </div>

                            <button type="submit" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Event →'}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="explore-section">
                    <div className="section-heading explore-heading">
                        <div>
                            <span className="hero-label">YOUR NEXT ADVENTURE</span>
                            <h2>Explore Events</h2>
                            <p>
                                There might be someone looking for the same
                                plan as you.
                            </p>
                        </div>

                        <div className="event-count-box">
                            <strong>{eventCount}</strong>
                            <span>
                                {eventCount === 1 ? 'event found' : 'events found'}
                            </span>
                        </div>
                    </div>

                    <div className="event-search">
                        <input
                            type="text"
                            id="searchCity"
                            placeholder="Search by city..."
                            value={searchCity}
                            onChange={event => setSearchCity(event.target.value)}
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    handleSearch();
                                }
                            }}
                        />

                        <button type="button" onClick={handleSearch}>
                            Search
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={handleShowAll}
                        >
                            Show All
                        </button>
                    </div>

                    <div id="map"></div>

                    <div id="eventsList">
                        {events.length === 0 ? (
                            <p>
                                {city
                                    ? 'No events found in this city.'
                                    : 'No events yet. Be the first to create one!'}
                            </p>
                        ) : (
                            events.map(event => (
                                <div key={event.id}>
                                    <h3>{event.title}</h3>

                                    <p>
                                        {event.city} | {event.date} | Created by{' '}
                                        {event.createdByName} |{' '}
                                        {(event.attendees || []).length} attending
                                    </p>

                                    <p>📍 {event.location || event.city}</p>

                                    <p>{event.description || ''}</p>

                                    <button
                                        type="button"
                                        onClick={() => joinEvent(event.id)}
                                    >
                                        Join Event
                                    </button>

                                    {event.createdBy === userId && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => editEvent(event)}
                                            >
                                                Edit Event
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteEvent(event.id)}
                                            >
                                                Delete Event
                                            </button>
                                        </>
                                    )}

                                    {event.latitude != null &&
                                        event.longitude != null && (
                                            <button
                                                type="button"
                                                onClick={() => getDirections(event)}
                                            >
                                                Get Directions
                                            </button>
                                        )}
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </main>
        </>
    );
}

export default Events;
