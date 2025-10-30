// filename: Feedback.jsx
import React, { useState, useEffect, useRef } from "react";
import "./Chatbot.css"; // Reuse same styles

const getAuthToken = () => {
  const token = localStorage.getItem("access_token");
  if (!token) {
    window.location.href = "/login";
    return null;
  }
  return token;
};

const handleLogout = () => {
  localStorage.removeItem("access_token");
  window.location.href = "/login";
};

// --- Voice Speak Function ---
const speak = (text) => {
  const cleanText = text.replace(/\*/g, "");
  const utterance = new SpeechSynthesisUtterance(cleanText);
  window.speechSynthesis.speak(utterance);
};

// --- Speech Recognition Setup ---
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
}

function Feedback() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi! 👋 You can share your feedback with us here." },
  ]);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatWindowRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [messages]);

  const sendFeedback = async (queryText) => {
    if (!queryText.trim()) return;

    setIsLoading(true);
    setQuestion("");
    setMessages((prev) => [...prev, { sender: "user", text: queryText }]);

    const token = getAuthToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:8000/bot/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: queryText }),
      });

      let botResponse = "";
      if (res.ok) {
        const data = await res.json();
        botResponse = data.answer;
      } else if (res.status === 401) {
        botResponse = "Your session has expired. Please log in again.";
        setTimeout(() => handleLogout(), 3000);
      } else {
        const errData = await res.json();
        botResponse = `Sorry, an error occurred: ${errData.detail}`;
      }

      setMessages((prev) => [...prev, { sender: "bot", text: botResponse }]);
      speak(botResponse);
    } catch (error) {
      console.error("Feedback fetch error:", error);
      const errMsg = "Sorry, feedback service is unavailable.";
      setMessages((prev) => [...prev, { sender: "bot", text: errMsg }]);
      speak(errMsg);
    }

    setIsLoading(false);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendFeedback(question);
  };

  const handleListenClick = () => {
    if (!recognition || isListening) return;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuestion(transcript);
      sendFeedback(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="chatbot-container">
      <h3>💬 Feedback Assistant</h3>
      <div className="chat-window" ref={chatWindowRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.sender}`}>
            <p>{msg.text}</p>
          </div>
        ))}
        {isLoading && (
          <div className="chat-message bot loading">
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleFormSubmit} className="chat-form">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type or speak your feedback..."
          disabled={isLoading}
        />
        <button
          type="button"
          className={`mic-button ${isListening ? "listening" : ""}`}
          onClick={handleListenClick}
          disabled={!recognition || isLoading}
        >
          {isListening ? "..." : "🎙️"}
        </button>
        <button type="submit" className="send-button" disabled={isLoading}>
          ➤
        </button>
      </form>
    </div>
  );
}

export default Feedback;
