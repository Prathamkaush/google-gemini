// src/config/gemini.js
// Sends prompt to your backend, which handles Gemini AI + DB save
async function runChat(prompt, token) {
  if (!token) throw new Error("No auth token provided");

  const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/chats`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`, // send JWT for verification
    },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error("Chat API error: " + text);
  }

  const data = await res.json();
  return data.response; // backend returns { response: "AI text" }
}

export default runChat;
