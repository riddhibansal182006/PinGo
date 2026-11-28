
import { useState } from 'react';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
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
            window.location.href = '/';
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
                    <a href="/signup">Sign Up</a>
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
                        YOUR PEOPLE ARE HERE
                    </span>

                    <h1>Welcome Back!</h1>

                    <p className="auth-description">
                        Your next plan is just around the corner.
                    </p>

                    <form onSubmit={handleLogin}>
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
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? 'Logging in...' : 'Login to PinGo →'}
                        </button>
                    </form>

                    <p className="auth-footer">
                        Don't have an account? <a href="/signup">Sign up</a>
                    </p>
                </section>
            </main>
        </>
    );
}

export default Login;
