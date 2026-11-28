
import { useState } from 'react';

function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSignup(event) {
        event.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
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
            window.location.href = '/profile';
        } catch (error) {
            alert('Could not connect to the server.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <header>
                <h2>PinGo</h2>
                <nav>
                    <a href="/">Home</a>
                    <a href="/login">Login</a>
                </nav>
            </header>

            <main className="auth-page">
                <section className="auth-card">
                    <img
                        src="/pingo-logo.png"
                        alt="PinGo logo"
                        className="auth-logo"
                    />

                    <span className="hero-label">
                        YOUR NEXT CHAPTER STARTS HERE
                    </span>

                    <h1>Create Your Account</h1>

                    <p className="auth-description">
                        Meet new people. Discover new plans. Make memories.
                    </p>

                    <form onSubmit={handleSignup}>
                        <div className="form-group">
                            <label htmlFor="name">Full name</label>
                            <input
                                type="text"
                                id="name"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email address</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Create password</label>
                            <input
                                type="password"
                                id="password"
                                placeholder="At least 6 characters"
                                minLength={6}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? 'Creating Account...' : 'Create Account →'}
                        </button>
                    </form>

                    <p className="auth-footer">
                        Already have an account? <a href="/login">Login</a>
                    </p>
        </section>
    </main>
        </>
    );
}

export default Signup;
