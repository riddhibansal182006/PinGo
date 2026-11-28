
import { useEffect } from "react";

function Home() {
    useEffect(() => {
        const userId = localStorage.getItem("userId");

        const profileLink = document.getElementById("profileLink");
        const loginLink = document.getElementById("loginLink");
        const signupLink = document.getElementById("signupLink");
        const logoutButton = document.getElementById("logoutButton");

        if (userId) {
            loginLink.style.display = "none";
            signupLink.style.display = "none";
        } else {
            profileLink.style.display = "none";
            logoutButton.style.display = "none";
        }

        logoutButton.addEventListener("click", () => {
            localStorage.removeItem("userId");
            localStorage.removeItem("userName");
            window.location.href = "/";
        });

        return () => {
            logoutButton.removeEventListener("click", () => {});
        };
    }, []);

    return (
        <>
            <header>
                <h2>PinGo</h2>

                <nav>
                    <a href="/">Home</a>
                    <a href="/events">Events</a>
                    <a href="/profile" id="profileLink">My Profile</a>
                    <a href="/login" id="loginLink">Login</a>
                    <a href="/signup" id="signupLink">Sign Up</a>
                    <a href="#" id="logoutButton">Logout</a>
                    <a href="/chats">My Chats</a>
                </nav>
            </header>

            <main className="hero">
                <div className="hero-logo">
                    <img
                        src="/pingo-logo.png"
                        alt="PinGo — Pin it, find it, go!"
                    />
                </div>

                <div className="hero-content">
                    <span className="hero-label">
                        YOUR PEOPLE. YOUR PLANS.
                    </span>

                    <h1>
                        Find Your People.
                        <br />
                        Make Your Plans.
                    </h1>

                    <p>
                        Discover new places, meet like-minded people and turn
                        your everyday plans into memorable experiences.
                    </p>

                    <div className="hero-buttons">
                        <button onClick={() => window.location.href = "/events"}>
                            Explore Events →
                        </button>

                        <button
                            className="secondary-button"
                            onClick={() => window.location.href = "/signup"}
                        >
                            Join PinGo
                        </button>
                    </div>

                    <div className="hero-note">
                        Less scrolling. More living.
                    </div>
                </div>
            </main>
        </>
    );
}

export default Home;
