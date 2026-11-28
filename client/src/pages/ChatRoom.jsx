
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function ChatRoom() {
    const { eventId } = useParams();
    const navigate = useNavigate();

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [chat, setChat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showEmoji, setShowEmoji] = useState(false);

    const messagesEndRef = useRef(null);
    const userId = localStorage.getItem("userId");

    const emojis = ["😊", "😂", "❤️", "🥰", "✨", "🔥", "🙌", "👀", "🎉", "🤍"];

    useEffect(() => {
        if (!userId) {
            navigate("/login");
            return;
        }

        async function loadChat() {
            try {
                const [messagesResponse, chatsResponse] = await Promise.all([
                    fetch(`/api/chats/${eventId}/messages`),
                    fetch(`/api/chats/${userId}`)
                ]);

                const messagesData = await messagesResponse.json();
                const chatsData = await chatsResponse.json();

                if (!messagesResponse.ok) {
                    throw new Error("Could not load messages.");
                }

                setMessages(Array.isArray(messagesData) ? messagesData : []);

                if (Array.isArray(chatsData)) {
                    const currentChat = chatsData.find(
                        item => item.eventId === eventId
                    );

                    setChat(currentChat || null);
                }
            } catch (error) {
                console.error(error);
                alert("Could not load your chat.");
            } finally {
                setLoading(false);
            }
        }

        loadChat();
    }, [eventId, userId, navigate]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    async function sendMessage(e) {
        e.preventDefault();

        if (!message.trim()) return;

        try {
            const response = await fetch(`/api/chats/${eventId}/messages`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId,
                    message
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            setMessages(prev => [...prev, data.chatMessage]);
            setMessage("");
            setShowEmoji(false);
        } catch {
            alert("Could not send message.");
        }
    }

    function addEmoji(emoji) {
        setMessage(prev => prev + emoji);
    }

    function formatTime(date) {
        if (!date) return "";

        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    return (
        <main className="pingo-chat-page">
            <div className="pingo-chat-container">

                <header className="pingo-chat-header">
                    <button
                        className="chat-back-button"
                        onClick={() => navigate("/chats")}
                        title="Back to chats"
                    >
                        ←
                    </button>

                    <div className="chat-group-avatar">
                        <span>✦</span>
                    </div>

                    <div className="chat-header-info">
                        <h2>{chat?.eventTitle || "PinGo Group"}</h2>
                        <p>
                            {chat?.members?.length || 0} members
                        </p>
                    </div>

                    <button
                        className="chat-info-button"
                        title="Group information"
                        onClick={() => alert("Group information coming next!")}
                    >
                        ⓘ
                    </button>
                </header>

                <section className="pingo-chat-body">

                    <div className="chat-welcome">
                        <div className="welcome-avatar">✦</div>
                        <h3>{chat?.eventTitle || "Your PinGo Group"}</h3>
                        <p>
                            You're here to make plans and meet new people.
                        </p>
                        <span className="chat-start-label">
                            ✨ This is the beginning of your conversation
                        </span>
                    </div>

                    <div className="pingo-messages">
                        {loading ? (
                            <div className="chat-loading">
                                Loading messages...
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="chat-empty">
                                <span>💬</span>
                                <p>No messages yet</p>
                                <small>Say hello and break the ice!</small>
                            </div>
                        ) : (
                            messages.map((msg, index) => {
                                const isMine = msg.userId === userId;

                                return (
                                    <div
                                        className={`message-row ${isMine ? "my-message-row" : "other-message-row"}`}
                                        key={msg._id || index}
                                    >
                                        {!isMine && (
                                            <div className="message-avatar">
                                                {(msg.userName || "P")
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                        )}

                                        <div className="message-content">
                                            {!isMine && (
                                                <span className="message-sender">
                                                    {msg.userName || "Member"}
                                                </span>
                                            )}

                                            <div className={`message-bubble ${isMine ? "my-bubble" : "other-bubble"}`}>
                                                {msg.message}
                                            </div>

                                            <span className="message-time">
                                                {formatTime(msg.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </section>

                <footer className="pingo-chat-footer">

                    {showEmoji && (
                        <div className="chat-emoji-panel">
                            {emojis.map(emoji => (
                                <button
                                    type="button"
                                    key={emoji}
                                    onClick={() => addEmoji(emoji)}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    )}

                    <form onSubmit={sendMessage} className="pingo-chat-form">

                        <button
                            type="button"
                            className="chat-emoji-button"
                            onClick={() => setShowEmoji(prev => !prev)}
                            title="Add emoji"
                        >
                            ☺
                        </button>

                        <input
                            type="text"
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            placeholder="Message your group..."
                        />

                        <button
                            type="button"
                            className="chat-attachment-button"
                            title="Share a picture"
                            onClick={() => alert("Picture sharing coming next!")}
                        >
                            +
                        </button>

                        <button
                            type="submit"
                            className="chat-send-button"
                            disabled={!message.trim()}
                        >
                            ➤
                        </button>
                    </form>
                </footer>

            </div>
        </main>
    );
}

export default ChatRoom;
