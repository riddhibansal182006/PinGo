
import { useEffect, useState } from 'react';

function Profile() {
    const [fullName, setFullName] = useState('');
    const [city, setCity] = useState('');
    const [interests, setInterests] = useState('');
    const [bio, setBio] = useState('');
    const [loading, setLoading] = useState(false);

    const userId = localStorage.getItem('userId');

    useEffect(() => {
        if (!userId) {
            return;
        }

        fetch(`/api/profile/${userId}`)
            .then(response => response.json())
            .then(data => {
                setFullName(data.fullName || '');
                setCity(data.city || '');
                setInterests(data.interests || '');
                setBio(data.bio || '');
            })
            .catch(() => {
                console.log('Could not load profile.');
            });
    }, [userId]);

    async function handleProfile(event) {
        event.preventDefault();

        const userId = localStorage.getItem('userId');

        setLoading(true);

        try {
            const response = await fetch('/api/profile', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId,
                    fullName,
                    city,
                    interests,
                    bio
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            window.location.href = '/';
        } catch (error) {
            alert('Could not connect to the server.');
        } finally {
            setLoading(false);
        }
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
            <header>
                <h2>PinGo</h2>
                <nav>
                    <a href="/">Home</a>
                    <a href="/events">Events</a>
                    <a href="#" onClick={handleLogout}>Logout</a>
                </nav>
            </header>

            <main className="auth-page">
                <section className="auth-card profile-card">
                    <img
                        src="/pingo-logo.png"
                        alt="PinGo logo"
                        className="auth-logo"
                    />

                    <span className="hero-label">
                        A LITTLE ABOUT YOU
                    </span>

                    <h1>Create Your Profile</h1>

                    <p className="auth-description">
                        Help your future meetup friends get to know you.
                    </p>

                    <form onSubmit={handleProfile}>
                        <div className="form-group">
                            <label htmlFor="fullName">Full name</label>
                            <input
                                type="text"
                                id="fullName"
                                placeholder="Enter your full name"
                                value={fullName}
                                onChange={event => setFullName(event.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="city">Your city</label>
                            <input
                                type="text"
                                id="city"
                                placeholder="Which city are you in?"
                                value={city}
                                onChange={event => setCity(event.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="interests">Interests</label>
                            <input
                                type="text"
                                id="interests"
                                placeholder="e.g. Shopping, music, cafés"
                                value={interests}
                                onChange={event => setInterests(event.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="bio">
                                About you <span className="optional-text">(optional)</span>
                            </label>
                            <textarea
                                id="bio"
                                placeholder="Tell people a little about yourself..."
                                value={bio}
                                onChange={event => setBio(event.target.value)}
                            />
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? 'Saving Profile...' : 'Save Profile →'}
                        </button>
                    </form>

                    <p className="auth-footer">
                        Your plans, your people, your PinGo.
                    </p>
                </section>
            </main>
        </>
    );
}

export default Profile;
