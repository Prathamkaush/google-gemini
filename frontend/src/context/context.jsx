import React, { createContext, useState, useEffect } from "react";
import runChat from "../config/gemini";
import { marked } from "marked";

export const AppContext = createContext();

const ContextProvider = ({ children }) => {
  const [input, setInput] = useState("");
  const [recentPrompt, setRecentPrompt] = useState("");
  const [prevPrompts, setPrevPrompts] = useState([]);
  const [showResults, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState("");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [popupType, setPopupType] = useState(null);

  // Restore user & token
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken) setToken(savedToken);
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  // Fetch previous chats automatically
  useEffect(() => {
    if (user && token) fetchChats();
  }, [user, token]);

  const newChat = () => {
    setResultData("");
    setShowResult(false);
    setLoading(false);
    setRecentPrompt("");
  };

  const register = async (name, email, password) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      return res.ok;
    } catch (err) {
      console.error("Register error:", err);
      return false;
    }
  };

  const login = async (email, password) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (err) {
      console.error("Login error:", err);
      return false;
    }
  };

// inside AppContextProvider
const logout = () => {
  setUser(null);
  setToken(null);
  setPrevPrompts([]);
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};


  const fetchChats = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/chats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setPrevPrompts(data);
    } catch (err) {
      console.error("Fetch chats error:", err);
    }
  };

const onSent = async (prompt) => {
  if (!user || !token) return alert("Please login first");
  setLoading(true);
  setShowResult(true);
  setResultData("");

  try {
    const finalPrompt = prompt || input;

    // Call backend (Gemini + DB save handled there)
    const response = await runChat(finalPrompt, token);

    // 🧹 Clean response (remove possible warning message)
    const cleanResponse = (response || "").replace(
      /^⚠️ Something went wrong\. Please try again after a few minutes\.\s*/i,
      ""
    );

    const htmlResponse = marked.parse(cleanResponse || "");

    // ✨ Typing animation
    const words = htmlResponse.split(" ");
    words.forEach((word, i) => {
      setTimeout(() => setResultData((prev) => prev + word + " "), 50 * i);
    });

    setTimeout(() => setLoading(false), words.length * 50);

    setRecentPrompt(finalPrompt);

    // Update local chat history
    setPrevPrompts((prev) => [{ prompt: finalPrompt, response }, ...prev]);

    // ✅ Return clean response to Main.jsx
    return cleanResponse;

  } catch (err) {
    console.error("onSent error:", err);
    setLoading(false);

    // ✅ Return null if something fails
    return null;
  } finally {
    setInput("");
  }
};

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        token,
        setToken,
        register,
        login,
        prevPrompts,
        setPrevPrompts,
        onSent,
        setRecentPrompt,
        recentPrompt,
        showResults,
        setShowResult,
        loading,
        resultData,
        setResultData,
        input,
        setInput,
        newChat,
        logout,
         popupType,
      setPopupType
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default ContextProvider;
