import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import './App.css';

const Chat = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const socketRef = useRef(null);
    const navigate = useNavigate();
    const username = localStorage.getItem('username') || 'User';

    useEffect(() => {
        // Connect to Python Backend (Port 5000)
        socketRef.current = io('http://localhost:5000', {
            transports: ['websocket'],
            cors: { origin: '*' }
        });

        socketRef.current.on('connect', () => {
            console.log('✅ Connected to AI Brain');
            setIsConnected(true);
        });

        socketRef.current.on('disconnect', () => {
            console.log('❌ Disconnected from AI Brain');
            setIsConnected(false);
        });

        socketRef.current.on('response', (data) => {
            setIsTyping(false);
            addMessage(data.message, 'ai');
        });

        // Cleanup on unmount
        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, []);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const addMessage = (text, sender) => {
        setMessages(prev => [...prev, { text, sender, timestamp: new Date() }]);
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        // Add user message immediately
        addMessage(input, 'user');
        setIsTyping(true);

        // Send to Python Backend
        socketRef.current.emit('message', {
            message: input,
            username: username
        });

        setInput('');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        navigate('/');
    };

    return (
        <div className="chat-container">
            {/* Sidebar / Header Area */}
            <div className="chat-header">
                <div className="header-info">
                    <div className={`status-dot ${isConnected ? 'online' : 'offline'}`}></div>
                    <div>
                        <h2>AI Assistant</h2>
                        <p className="status-text">{isConnected ? 'Online & Ready' : 'Connecting to Brain...'}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="logout-btn-small">Logout</button>
            </div>

            {/* Messages Area */}
            <div className="messages-area">
                {messages.length === 0 && (
                    <div className="welcome-message">
                        <h3>Hello, {username}! 👋</h3>
                        <p>I am ready to help. Ask me anything.</p>
                    </div>
                )}

                {messages.map((msg, index) => (
                    <div key={index} className={`message-wrapper ${msg.sender}`}>
                        <div className={`message-bubble ${msg.sender}`}>
                            {msg.text}
                        </div>
                        <div className="message-time">
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                ))}

                {isTyping && (
                    <div className="message-wrapper ai">
                        <div className="message-bubble ai typing">
                            <span className="dot"></span>
                            <span className="dot"></span>
                            <span className="dot"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="input-area">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    disabled={!isConnected}
                />
                <button type="submit" disabled={!isConnected || !input.trim()}>
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
                    </svg>
                </button>
            </form>
        </div>
    );
};

export default Chat;
