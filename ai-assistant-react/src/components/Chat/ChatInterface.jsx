import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ChatInterface({ onLogout }) {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [currentModel, setCurrentModel] = useState('phi3');
    const [messageCount, setMessageCount] = useState(0);
    const [memoryCount, setMemoryCount] = useState(0);
    const [isTyping, setIsTyping] = useState(false);
    const [showMemoryModal, setShowMemoryModal] = useState(false);
    const [memories, setMemories] = useState([]);
    const [conversationId, setConversationId] = useState(null);
    const [lastUsage, setLastUsage] = useState(null);
    const [tokenAnalytics, setTokenAnalytics] = useState(null);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        loadSettings();
        updateMemoryCount();
        loadTokenAnalytics();

        // Restore active conversation if available
        const savedConversationId = localStorage.getItem('activeConversationId');
        if (savedConversationId) {
            setConversationId(savedConversationId);
            loadConversation(savedConversationId);
        }
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadSettings = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/v1/settings', {
                credentials: 'include'
            });
            const data = await response.json();
            if (data.success && data.data.defaultModel) {
                setCurrentModel(data.data.defaultModel);
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const updateMemoryCount = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/v1/memories/count', {
                credentials: 'include'
            });
            const data = await response.json();
            if (data.success) {
                setMemoryCount(data.data.count || 0);
            }
        } catch (error) {
            console.error('Error updating memory count:', error);
        }
    };

    const loadTokenAnalytics = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/v1/analytics/tokens', {
                credentials: 'include'
            });
            const data = await response.json();
            if (data.success) {
                setTokenAnalytics(data.data.summary || null);
            }
        } catch (error) {
            console.error('Error loading token analytics:', error);
        }
    };

    const formatCost = (value) => {
        const numeric = Number(value || 0);
        if (numeric === 0) return '$0.000000';
        return `$${numeric.toFixed(6)}`;
    };

    const sendMessage = async (e) => {
        e?.preventDefault();
        if (!inputMessage.trim()) return;

        const userMessage = {
            role: 'user',
            text: inputMessage,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsTyping(true);
        setMessageCount(prev => prev + 1);

        try {
            const response = await fetch('http://localhost:5001/api/v1/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    message: inputMessage,
                    model: currentModel,
                    conversationId: conversationId // Send active conversation ID
                })
            });

            const data = await response.json();

            if (data.success) {
                const payload = data.data || {};
                setLastUsage(payload.usage || null);
                setMessages(prev => {
                    // Create a copy of messages
                    const updatedMessages = [...prev];
                    // Find the last user message (which initiated this request)
                    // It should be the last message in the array
                    const lastMsgIndex = updatedMessages.length - 1;
                    if (lastMsgIndex >= 0 && updatedMessages[lastMsgIndex].role === 'user') {
                        updatedMessages[lastMsgIndex] = {
                            ...updatedMessages[lastMsgIndex],
                            intent: payload.intent,
                            sentiment: payload.sentiment
                        };
                    }

                    const aiMessage = {
                        role: 'assistant',
                        text: payload.message,
                        timestamp: new Date(),
                        usage: payload.usage
                    };

                    return [...updatedMessages, aiMessage];
                });
                setMessageCount(prev => prev + 1);

                // Update conversation ID if new
                if (payload.conversationId && payload.conversationId !== conversationId) {
                    setConversationId(payload.conversationId);
                    localStorage.setItem('activeConversationId', payload.conversationId);
                }

                loadTokenAnalytics();
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            const errorMessage = {
                role: 'assistant',
                text: `Error: ${error.message}`,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
        }
    };

    const switchModel = async (model) => {
        try {
            const response = await fetch('http://localhost:5001/api/v1/settings/model', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ model })
            });

            const data = await response.json();
            if (data.success) {
                setCurrentModel(data.data.model);
                alert(`Switched to ${model === 'phi3' ? 'Phi-3 Mini' : 'Gemini'}`);
            }
        } catch (error) {
            alert(`Failed to switch model: ${error.message}`);
        }
    };

    const trainMemory = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/v1/memories/train', {
                method: 'POST',
                credentials: 'include'
            });

            const data = await response.json();
            if (data.success) {
                alert(`✅ Trained! Stored ${data.data.memoriesStored} new memories.`);
                updateMemoryCount();
            }
        } catch (error) {
            alert(`Failed to train memory: ${error.message}`);
        }
    };

    const viewMemories = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/v1/memories', {
                credentials: 'include'
            });

            const data = await response.json();
            if (data.success) {
                setMemories(data.data.memories || []);
                setShowMemoryModal(true);
            }
        } catch (error) {
            alert(`Failed to load memories: ${error.message}`);
        }
    };

    const clearChat = async () => {
        if (confirm('Are you sure you want to clear the chat history?')) {
            try {
                await fetch('http://localhost:5001/api/v1/conversations', {
                    method: 'DELETE',
                    credentials: 'include'
                });
                setMessages([]);
                setMessageCount(0);
                setConversationId(null);
                localStorage.removeItem('activeConversationId');
                alert('✅ Chat cleared!');
            } catch (error) {
                alert(`Failed to clear chat: ${error.message}`);
            }
        }
    };

    const clearMemories = async () => {
        if (confirm('Are you sure you want to clear all memories?')) {
            try {
                await fetch('http://localhost:5001/api/v1/memories', {
                    method: 'DELETE',
                    credentials: 'include'
                });
                updateMemoryCount();
                alert('✅ Memories cleared!');
            } catch (error) {
                alert(`Failed to clear memories: ${error.message}`);
            }
        }
    };

    const newChat = () => {
        if (confirm('Start a new chat? (Current chat will be saved)')) {
            setMessages([]);
            setMessageCount(0);
            setConversationId(null);
            localStorage.removeItem('activeConversationId');
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('http://localhost:5001/api/v1/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
            onLogout();
            localStorage.removeItem('activeConversationId');
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [conversations, setConversations] = useState([]);

    const viewHistory = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/v1/conversations', {
                credentials: 'include'
            });
            const data = await response.json();
            if (data.status === 'success') {
                setConversations(data.conversations || []);
                setShowHistoryModal(true);
            }
        } catch (error) {
            alert(`Failed to load history: ${error.message}`);
        }
    };

    const loadConversation = async (id) => {
        try {
            const response = await fetch(`http://localhost:5001/api/v1/conversations/${id}`, {
                credentials: 'include'
            });
            const data = await response.json();
            if (data.status === 'success') {
                // Map backend messages to frontend format
                const loadedMessages = data.conversation.messages.map(msg => ({
                    role: msg.role,
                    text: msg.text,
                    timestamp: new Date(msg.timestamp),
                    intent: msg.intent,
                    sentiment: msg.sentiment
                }));
                setMessages(loadedMessages);
                setMessageCount(loadedMessages.length);
                setConversationId(id);
                localStorage.setItem('activeConversationId', id);
                setShowHistoryModal(false);
            } else {
                // If conversation not found or error, clear persistence
                console.warn('Failed to load conversation:', data.error);
                localStorage.removeItem('activeConversationId');
                setConversationId(null);
            }
        } catch (error) {
            console.error('Error loading conversation:', error);
            // Don't alert on network error during auto-load to avoid annoying user
            // But do clear persistence if it's a hard failure
            // localStorage.removeItem('activeConversationId'); 
        }
    };

    return (
        <div className="container">
            {/* Header */}
            <header className="header">
                <div className="header-content">
                    <h1 className="title">
                        <span className="icon">🤖</span>
                        Personal AI Assistant
                    </h1>
                    <div className="status">
                        <span className="status-indicator connected"></span>
                        <span className="status-text">Connected</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        style={{
                            marginLeft: '20px',
                            padding: '8px 16px',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: 'white',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            transition: 'all 0.2s'
                        }}
                    >
                        🚪 Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="main-content">
                {/* Sidebar */}
                <aside className="sidebar">
                    <div className="sidebar-section">
                        <h3>Features</h3>
                        <button
                            className={`feature-btn ${currentModel === 'phi3' ? 'active' : ''}`}
                            onClick={() => switchModel('phi3')}
                        >
                            <span>🤖</span> Phi-3 Mini
                        </button>
                        <button
                            className={`feature-btn ${currentModel === 'gemini' ? 'active' : ''}`}
                            onClick={() => switchModel('gemini')}
                        >
                            <span>✨</span> Gemini
                        </button>
                        <button className="feature-btn" onClick={trainMemory}>
                            <span>🧠</span> Train Memory
                        </button>
                        <button className="feature-btn" onClick={viewMemories}>
                            <span>💾</span> View Memories
                        </button>
                        <button className="feature-btn" onClick={viewHistory}>
                            <span>📜</span> Chat History
                        </button>
                        <button className="feature-btn" onClick={newChat}>
                            <span>➕</span> New Chat
                        </button>
                        <button className="feature-btn" onClick={clearChat}>
                            <span>🗑️</span> Clear Chat
                        </button>
                        <button className="feature-btn" onClick={clearMemories}>
                            <span>🧹</span> Clear Memories
                        </button>
                    </div>

                    <div className="sidebar-section">
                        <h3>Voice</h3>
                        <button className="feature-btn" onClick={() => alert('Voice feature coming soon!')}>
                            <span>🎤</span> Start Listening
                        </button>
                        <div className="voice-status"></div>
                    </div>

                    <div className="sidebar-section">
                        <h3>Stats</h3>
                        <div className="stat-item">
                            <span className="stat-label">Messages:</span>
                            <span className="stat-value">{messageCount}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Memories:</span>
                            <span className="stat-value">{memoryCount}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Active Model:</span>
                            <span className="stat-value">{currentModel === 'phi3' ? 'Phi-3' : 'Gemini'}</span>
                        </div>
                    </div>

                    <div className="sidebar-section">
                        <h3>Token Analytics</h3>
                        <div className="stat-item">
                            <span className="stat-label">Last Saved:</span>
                            <span className="stat-value">{lastUsage ? `${lastUsage.savingsPercent}%` : '0%'}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Last Tokens:</span>
                            <span className="stat-value">{lastUsage ? lastUsage.totalTokens : 0}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Last Latency:</span>
                            <span className="stat-value">{lastUsage ? `${lastUsage.latencyMs}ms` : '0ms'}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Avg Saved:</span>
                            <span className="stat-value">{tokenAnalytics ? `${tokenAnalytics.averageSavingsPercent}%` : '0%'}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Total Saved:</span>
                            <span className="stat-value">{tokenAnalytics ? tokenAnalytics.totalTokensSaved : 0}</span>
                        </div>
                    </div>
                </aside>

                {/* Chat Container */}
                <div className="chat-container">
                    {/* Messages Area */}
                    <div className="messages" id="messagesContainer">
                        {messages.length === 0 ? (
                            <div className="welcome-message">
                                <h2>👋 Welcome to Your AI Assistant!</h2>
                                <p>Start a conversation by typing a message below.</p>
                                <div className="quick-actions">
                                    <button className="quick-btn" onClick={() => { setInputMessage('Hello!'); }}>
                                        Say Hello
                                    </button>
                                    <button className="quick-btn" onClick={() => { setInputMessage('What can you do?'); }}>
                                        Get Help
                                    </button>
                                    <button className="quick-btn" onClick={() => { setInputMessage('Tell me about yourself'); }}>
                                        Learn More
                                    </button>
                                </div>
                            </div>
                        ) : (
                            messages.map((msg, idx) => (
                                <div key={idx} className={`message ${msg.role}-message show`}>
                                    <div className="message-header">
                                        <span className="message-role">
                                            {msg.role === 'user' ? 'You' : 'AI Assistant'}
                                        </span>
                                        {msg.role === 'user' && msg.intent && (
                                            <span className="meta-tag intent-tag">{msg.intent}</span>
                                        )}
                                        {msg.role === 'user' && msg.sentiment && (
                                            <span className={`meta-tag sentiment-tag ${msg.sentiment}`}>
                                                {msg.sentiment}
                                            </span>
                                        )}
                                        <span className="message-time">
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div className="message-content">
                                        {msg.text}
                                    </div>
                                    {msg.role === 'assistant' && msg.usage && (
                                        <div className="usage-metrics">
                                            <span>{msg.usage.model}</span>
                                            <span>{msg.usage.inputTokens} in</span>
                                            <span>{msg.usage.outputTokens} out</span>
                                            <span>{msg.usage.savingsPercent}% saved</span>
                                            <span>{msg.usage.latencyMs}ms</span>
                                            <span>{formatCost(msg.usage.estimatedCost)}</span>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                        {isTyping && (
                            <div className="message assistant-message show">
                                <div className="message-content">
                                    <div className="typing-indicator">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="input-area">
                        <div className="input-container">
                            <textarea
                                id="messageInput"
                                placeholder="Type your message..."
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyDown={handleKeyPress}
                                rows="1"
                            ></textarea>
                            <button className="send-btn" onClick={sendMessage} disabled={isTyping}>
                                <span>Send</span>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* Memory Modal */}
            {showMemoryModal && (
                <div className="modal" style={{ display: 'flex' }}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>💾 Your Memories</h2>
                            <button className="close-btn" onClick={() => setShowMemoryModal(false)}>&times;</button>
                        </div>
                        <div className="modal-body" id="memoryList">
                            {memories.length > 0 ? (
                                memories.map((mem, idx) => (
                                    <div key={idx} className="memory-item">
                                        <div className="memory-content">{mem.fact}</div>
                                        <div className="memory-meta">
                                            <span className="memory-score">Score: {mem.importanceScore.toFixed(2)}</span>
                                            <button
                                                onClick={async () => {
                                                    if (confirm('Delete this memory?')) {
                                                        try {
                                                            await fetch(`http://localhost:5001/api/v1/memories/${mem.id}`, {
                                                                method: 'DELETE',
                                                                credentials: 'include'
                                                            });
                                                            setMemories(prev => prev.filter(m => m.id !== mem.id));
                                                            updateMemoryCount();
                                                        } catch (e) {
                                                            alert('Failed to delete memory');
                                                        }
                                                    }
                                                }}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    fontSize: '1.2rem'
                                                }}
                                                title="Delete Memory"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-data">No memories stored yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Chat History Modal */}
            {showHistoryModal && (
                <div className="modal" style={{ display: 'flex' }}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>📜 Chat History</h2>
                            <button className="close-btn" onClick={() => setShowHistoryModal(false)}>&times;</button>
                        </div>
                        <div className="modal-body">
                            {conversations.length > 0 ? (
                                conversations.map((conv, idx) => (
                                    <div key={idx} className="memory-item" style={{ cursor: 'pointer' }} onClick={() => loadConversation(conv.id)}>
                                        <div className="memory-content">
                                            <strong>{new Date(conv.updatedAt).toLocaleString()}</strong>
                                            <p style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '0.5rem' }}>
                                                {conv.lastMessage || 'Empty conversation'}
                                            </p>
                                        </div>
                                        <div className="memory-meta">
                                            <span className="memory-tags">{conv.model} • {conv.messageCount} msgs</span>
                                            <button
                                                onClick={async (e) => {
                                                    e.stopPropagation();
                                                    if (confirm('Delete this conversation?')) {
                                                        try {
                                                            await fetch(`http://localhost:5001/api/v1/conversations/${conv.id}`, {
                                                                method: 'DELETE',
                                                                credentials: 'include'
                                                            });
                                                            setConversations(prev => prev.filter(c => c.id !== conv.id));
                                                        } catch (e) {
                                                            alert('Failed to delete conversation');
                                                        }
                                                    }
                                                }}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    fontSize: '1.2rem'
                                                }}
                                                title="Delete Conversation"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-data">No chat history found.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
