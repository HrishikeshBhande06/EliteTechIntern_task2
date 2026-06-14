import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

// Establish connection to backend WebSocket server
const socket = io.connect("http://localhost:5000");

function App() {
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  // Fetch past messages on initial load and setup socket listeners
  useEffect(() => {
    fetch("http://localhost:5000/messages")
      .then(res => res.json())
      .then(data => setMessages(data))
      .catch(err => console.error(err));

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    // Cleanup listener on unmount
    return () => socket.off("receive_message");
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim()) setIsLoggedIn(true);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim()) {
      const messageData = { user: username, text: message };
      
      // Emit event to server
      socket.emit("send_message", messageData);
      setMessage('');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="chat-container">
        <form onSubmit={handleLogin} className="login-form">
          <h2>Enter Chat Room</h2>
          <input 
            type="text" 
            placeholder="Choose a username..." 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <button type="submit">Join</button>
        </form>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-box">
        <div className="chat-header">Logged in as: <strong>{username}</strong></div>
        
        <div className="message-area">
          {messages.map((msg, index) => (
            <div key={index} className={`msg-bubble ${msg.user === username ? 'own-msg' : 'other-msg'}`}>
              <small>{msg.user}</small>
              <p>{msg.text}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendMessage} className="message-form">
          <input 
            type="text" 
            placeholder="Type your message here..." 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
}

export default App;