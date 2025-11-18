import React, { useContext, useState, useEffect } from "react";
import "./sidebar.css";
import { AppContext } from "../../context/context.jsx";
import { assets } from "../../assets/assets";
import { useNavigate } from "react-router-dom";

const Sidebar = () => {
  const [extended, setExtended] = useState(false);
  const { prevPrompts, onSent, setRecentPrompt, newChat, user, token, setUser, setToken } =
    useContext(AppContext);
  const [recentChats, setRecentChats] = useState([]);
  const navigate = useNavigate();
  const { popupType, setPopupType } = useContext(AppContext);

  // Fetch recent prompts from backend
  useEffect(() => {
    const fetchRecentChats = async () => {
      if (!user || !token) return;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/chats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setRecentChats(data.reverse());
      } catch (err) {
        console.error("Failed to fetch recent chats:", err);
      }
    };
    fetchRecentChats();
  }, [prevPrompts, user, token]);

  // Load a previous prompt
  const loadPrompt = async (prompt) => {
    setRecentPrompt(prompt.prompt);
    await onSent(prompt.prompt);
  };

  // Delete a chat
  const deleteChat = async (chatId) => {
    if (!user || !token) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/chats/${chatId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setRecentChats((prev) => prev.filter((chat) => chat.id !== chatId));
      } else {
        console.error("Failed to delete chat");
      }
    } catch (err) {
      console.error("Delete chat error:", err);
    }
  };

  // ✅ Logout function with confirmation alert
  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to log out?");
    if (confirmLogout) {
      setUser(null);
      setToken(null);
      localStorage.removeItem("token");
      navigate("/auth");
      alert("You have been logged out successfully.");
    }
  };

  return (
    <div className="Sidebar">
      <div className="top">
        <img
          onClick={() => setExtended((prev) => !prev)}
          className="menu"
          src={assets.menu_icon}
          alt="menu"
        />
        <div onClick={() => newChat()} className="new-chat">
          <img src={assets.plus_icon} alt="new chat" />
          {extended && <p>New Chat</p>}
        </div>

        {extended && (
          <div className="recent">
            <p className="recent-title">Recent</p>
            {recentChats.length > 0 ? (
              recentChats.map((item, index) => (
                <div className="recent-entry" key={index}>
                  <div className="recent-text" onClick={() => loadPrompt(item)}>
                    <img className="message" src={assets.message_icon} alt="message" />
                    <p>{item.prompt.slice(0, 10)}...</p>
                  </div>
                  <div
                    className="trash"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await deleteChat(item.id);
                    }}
                  >
                    <img src={assets.trash} alt="delete" />
                  </div>
                </div>
              ))
            ) : (
              <p className="no-recent">No recent prompts</p>
            )}
          </div>
        )}
      </div>

      <div className="bottom">
        <div className="bottom-item recent-entry" onClick={() => setPopupType("feedback")}>
  <img src={assets.feedback} alt="feedback" />
  {extended && <p>Feedback</p>}
</div>
<div className="bottom-item recent-entry" onClick={() => setPopupType("about")}>
  <img src={assets.info} alt="about" />
  {extended && <p>About</p>}
</div>
        <div className="bottom-item recent-entry" onClick={handleLogout}>
          <img src={assets.logout} alt="logout" />
          {extended && <p>Logout</p>}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
