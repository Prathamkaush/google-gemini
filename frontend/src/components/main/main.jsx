import React, { useContext, useEffect, useState } from 'react';
import './main.css';
import { assets } from '../../assets/assets';
import { AppContext } from "../../context/context.jsx";
import Popup from '../Popup/Popup.jsx';

const Main = () => {
  const {
    onSent,
    recentPrompt,
    showResults,
    loading,
    resultData,
    setInput,
    input,
    user,
    token,
    setRecentPrompt,
    setResultData,
    setShowResult, popupType,
      setPopupType
  } = useContext(AppContext);



  // ✅ Fetch last conversation on mount
  useEffect(() => {
    const fetchLastChat = async () => {
      if (!user || !token) return;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/chats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.length > 0) {
  const lastChat = data[0]; // assuming chats are returned newest first
  setRecentPrompt(lastChat.prompt);
  setResultData(lastChat.response);
  setShowResult(true);
}
      } catch (err) {
        console.error("Failed to load last chat:", err);
      }
    };

    fetchLastChat();
  }, [user, token]);

  // ✅ When sending a new prompt, save to backend
  const [isError, setIsError] = useState(false);

const handleSend = async () => {
  if (!input.trim()) return;

  try {
    setShowResult(true);
    setRecentPrompt(input);
    setResultData("");
    setIsError(false); // ✅ reset error

    const aiResponse = await onSent(input);

    if (!aiResponse || aiResponse.trim() === "") {
      setResultData("⚠️ Something went wrong. Please try again after a few minutes.");
      setIsError(true);
      return;
    }

    const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/chats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        prompt: input,
        response: aiResponse,
      }),
    });

    if (!res.ok) {
      console.error("Failed to save chat.");
    }

    setResultData(aiResponse);
    setIsError(false); // ✅ success, so no error

  } catch (err) {
    console.error("Error while sending prompt:", err);
    setResultData("⚠️ Something went wrong. Please try again after a few minutes.");
    setIsError(true);
  } finally {
    setInput("");
  }
};


  // ✅ Voice input using browser Speech Recognition API
const [language, setLanguage] = useState("en-IN"); // default English India

const handleVoiceInput = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech recognition is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = language; 
  recognition.interimResults = false;

  recognition.start();

  recognition.onstart = () => console.log(`🎤 Listening (${language})...`);

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    console.log("You said:", transcript);
    setInput(transcript);
  };

  recognition.onerror = (event) => console.error("Error:", event.error);

  recognition.onend = () => console.log("🛑 Voice input ended.");
};


  return (
    <div className='main'>
      <div className="nav">
        <p>Gemini</p>
        <img src={assets.user_icon} alt="" />
      </div>

      <div className="main-container">
        {!showResults ? (
          <>
            <div className="greet">
              <p><span>Hello, {user?.name || "User"}</span></p>
              <p>How can I help you today?</p>
            </div>
            <div className="cards">
              <div className="card">
                <p>Suggest places to see on an upcoming road trip</p>
                <img src={assets.compass_icon} alt="" />
              </div>
              <div className="card">
                <p>Briefly summarize this concept : urban planning</p>
                <img src={assets.bulb_icon} alt="" />
              </div>
              <div className="card">
                <p>Brainstorm team bonding activities for our work retreat</p>
                <img src={assets.message_icon} alt="" />
              </div>
              <div className="card">
                <p>Improve the readability of this following code</p>
                <img src={assets.code_icon} alt="" />
              </div>
            </div>
          </>
        ) : (
          <div className='result'>
            <div className="result-title">
              <img src={assets.user_icon} alt="" />
              <p>{recentPrompt}</p>
            </div>
            <div className="result-data">
              <img src={assets.gemini_icon} alt="" />
              {loading ? (
                <div className='loader'>
                  <hr />
                  <hr />
                  <hr />
                </div>
              ) : (
                <p
  className={isError ? "error-message" :""}
  dangerouslySetInnerHTML={{ __html: resultData }}
></p>

              )}
            </div>
          </div>
        )}

        <div className="main-bottom">
          <div className="search-box">
            <input
  onChange={(e) => setInput(e.target.value)}
  value={input}
  type="text"
  placeholder='Enter prompt here'
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  }}
/>
            <div className='input-actions'>
              
              <button
    onClick={() => setLanguage(language === "en-IN" ? "hi-IN" : "en-IN")}
    className="lang-btn"
    title={language === "en-IN" ? "Switch to Hindi" : "Switch to English"}
  >
    <img src={assets.shift} alt="" />{language === "en-IN" ? "🇮🇳 EN" : "🇬🇧 HI"}
  </button>
              <img
    src={assets.mic_icon}
    alt="Mic"
    onClick={handleVoiceInput}  // 🎙️ added
    style={{ cursor: "pointer" }}
  />
              <img onClick={handleSend} src={assets.send_icon} alt="" />
            </div>
          </div>
          <p className="bottom-info">
            Gemini may occasionally provide inaccurate or incomplete information.  
            Please verify any important information before relying on it.
          </p>
        </div>
      </div>
    {popupType === "feedback" && (
  <Popup title="Send Feedback" onClose={() => setPopupType(null)}>
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const name = e.target.name.value.trim();
        const message = e.target.message.value.trim();
        console.log(name,message);
        if (!name || !message) {
          alert("Please fill in both fields.");
          return;
        }

        try {
          const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/feedback`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, message }),
          });

          const data = await res.json();

          if (res.ok) {
            alert("✅ Feedback sent successfully!");
            e.target.reset();
            setPopupType(null);
          } else {
            alert("⚠️ " + (data.error || "Failed to send feedback."));
          }
        } catch (err) {
          console.error("Feedback error:", err);
          alert("⚠️ Failed to send feedback. Please try again later.");
        }
      }}
    >
      <input type='text' 
      placeholder='Enter you Name here..'
      name='name'
      style={{ width: "100%", height: "50px", marginBottom: "10px" }}
      required
      />
      <textarea
        placeholder="Write your feedback here..."
        name='message'
        style={{ width: "100%", height: "100px", marginBottom: "10px" }}
        required
      />
      <button type="submit">Submit</button>
    </form>
  </Popup>
)}

{popupType === "about" && (
  <Popup title="About Gemini" onClose={() => setPopupType(null)}>
    <p>
      Gemini is an AI assistant that helps you generate responses, brainstorm ideas,
      and manage your chats efficiently.
    </p>
  </Popup>
)}

    </div>
    
  );
};

export default Main;
