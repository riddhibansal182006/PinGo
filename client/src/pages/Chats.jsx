
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Chats() {
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            navigate("/login");
            return;
        }

        fetch(`/api/chats/${userId}`)
            .then(response => response.json())
            .then(data => {
                setChats(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                alert("Could not load your chats.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [navigate]);

    return (
        <main className="chats-page">
            <h1>My Group Chats</h1>
            <p>Connect with people from the events you've joined.</p>

            {loading ? (
                <p>Loading chats...</p>
            ) : chats.length === 0 ? (
                <p>You haven't joined any event chats yet.</p>
            ) : (
                <div className="chats-list">
                    {chats.map(chat => (
                        <div className="chat-card" key={chat._id}>
                            <h3>{chat.eventTitle}</h3>

                            <p>
                                {chat.members.length} members
                            </p>

                            <button
                                onClick={() => navigate(`/chats/${chat.eventId}`)}
                            >
                                Open Chat →
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
}

export default Chats;
