import Chats from "./pages/Chats";
import { Routes, Route } from "react-router-dom";
import Home from "./Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Events from "./pages/Events";
import ChatRoom from "./pages/ChatRoom";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/events" element={<Events />} />
      <Route path="/chats" element={<Chats />} />
      <Route path="/chats/:eventId" element={<ChatRoom />} />
    </Routes>
  );
}

export default App;
