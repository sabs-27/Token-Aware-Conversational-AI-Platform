# 🤖 AI Assistant - Full-Stack Intelligent Chat Application

A production-ready AI assistant with **dual AI models** (Phi-3 local + Gemini API), **conversation memory**, **user authentication**, and **intelligent context management**. Built with a modern 3-tier REST API architecture.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              React Frontend (Vite)                          │
│                Port 3000 / 5173                             │
│  - Login/Register UI                                        │
│  - Real-time Chat Interface                                 │
│  - Memory Management                                        │
└────────────────────┬────────────────────────────────────────┘
                     │ REST API (axios)
                     ▼
┌─────────────────────────────────────────────────────────────┐
│         Node.js Auth & Orchestration Service                │
│                   Port 5001                                 │
│  - JWT Authentication                                       │
│  - MongoDB (Users, Conversations, Memories)                 │
│  - Vector-based Memory Retrieval                            │
│  - Rate Limiting & Security                                 │
└────────────────────┬────────────────────────────────────────┘
                     │ REST API (axios)
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Python AI Service (Flask)                      │
│                   Port 5000                                 │
│  - Phi-3 Model (Local GGUF)                                 │
│  - Google Gemini API                                        │
│  - Intent Detection                                         │
│  - Sentiment Analysis                                       │
│  - Memory Extraction                                        │
│  - Embedding Generation                                     │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### 🔐 **Authentication & User Management**
- Secure JWT-based authentication with HTTP-only cookies
- User registration and login
- Per-user conversation and memory isolation
- User settings (default model, theme preferences)

### 🧠 **Dual AI Models**
- **Phi-3** (Local): Privacy-focused, offline-capable, fast responses
- **Gemini** (API): Advanced reasoning, internet-connected knowledge
- Seamless model switching per conversation

### 💾 **Intelligent Memory System**
- Automatic memory extraction from conversations
- Vector-based similarity search for relevant memory retrieval
- Importance scoring and ranking
- Manual memory training endpoint

### 💬 **Conversation Management**
- Multi-conversation support per user
- Context-aware responses (last 10 messages)
- Intent detection (command, question, note, greeting)
- Sentiment analysis (positive, negative, neutral)
- Conversation history persistence

### 🛡️ **Security & Performance**
- Rate limiting on auth and chat endpoints
- CORS protection
- Password hashing with bcrypt
- Retry logic for service communication
- Health check endpoints

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+**
- **Node.js 16+**
- **MongoDB** (local or cloud)
- **Git**

### 1. Clone Repository
```bash
cd "C:\Users\sabar\OneDrive\Desktop\Ai Assistant"
```

### 2. Start MongoDB
```bash
START_MONGODB.bat
```
Wait for "MongoDB is ready" message.

### 3. Configure Environment Variables

**Backend Python** (`backend/.env`):
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
```

**Node.js Auth Service** (`Ai-Assistant-v2/auth-service/.env`):
```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/ai-assistant-v2
JWT_SECRET=your_secret_key_here
PYTHON_AI_URL=http://localhost:5000
NODE_ENV=development
```

### 4. Install Dependencies

**Python Backend:**
```bash
cd backend
python -m venv ..\.venv
..\.venv\Scripts\activate
pip install -r requirements.txt
```

**Node.js Service:**
```bash
cd Ai-Assistant-v2\auth-service
npm install
```

**React Frontend:**
```bash
cd ai-assistant-react
npm install
```

### 5. Download AI Model (Phi-3)
Place `phi-3-mini-4k-instruct.Q4_K_M.gguf` in:
```
backend/models/phi3/
```
Download from: [Hugging Face - Phi-3](https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-gguf)

### 6. Start All Services
```bash
start_app.bat
```

This will:
1. Kill old processes
2. Verify MongoDB is running
3. Start Python AI service (port 5000)
4. Start Node.js auth service (port 5001)
5. Start React frontend (port 3000)
6. Open browser automatically

---

## 📡 API Documentation

### **Node.js Auth Service** (Port 5001)

#### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login (sets JWT cookie)
- `POST /api/v1/auth/logout` - Logout (clears cookie)
- `GET /api/v1/auth/check` - Verify authentication

#### AI Chat
- `POST /api/v1/ai/chat` - Send message, get AI response
  ```json
  {
    "message": "Hello!",
    "model": "phi3",
    "conversationId": "optional_id"
  }
  ```

#### Conversations
- `GET /api/v1/conversations` - List user conversations
- `GET /api/v1/conversations/:id` - Get specific conversation
- `POST /api/v1/conversations` - Create new conversation
- `DELETE /api/v1/conversations/:id` - Delete conversation

#### Memories
- `GET /api/v1/memories` - List user memories
- `POST /api/v1/memories` - Create memory manually
- `DELETE /api/v1/memories/:id` - Delete memory
- `POST /api/v1/memories/train` - Auto-extract memories from conversations

#### Settings
- `GET /api/v1/settings` - Get user settings
- `PUT /api/v1/settings` - Update settings
- `POST /api/v1/settings/model` - Switch AI model

#### Health
- `GET /api/v1/health` - Service health check

---

### **Python AI Service** (Port 5000)

- `GET /health` - Health check
- `POST /generate` - Generate AI response
  ```json
  {
    "prompt": "User message",
    "model": "phi3",
    "context": [...],
    "memories": [...]
  }
  ```
- `POST /extract-memory` - Extract facts from text
- `POST /embed` - Generate text embedding (384-dim)
- `POST /similarity` - Compute cosine similarity

---

## 📁 Project Structure

```
Ai Assistant/
├── backend/                      # Python AI Service
│   ├── app.py                   # Flask REST API
│   ├── requirements.txt         # Python dependencies
│   ├── modules/
│   │   └── ml/
│   │       ├── phi3_model.py    # Local Phi-3 model
│   │       ├── gemini_model.py  # Google Gemini API
│   │       ├── intent.py        # Intent detection
│   │       └── sentiment.py     # Sentiment analysis
│   ├── services/
│   │   ├── ai_service.py        # AI orchestration
│   │   ├── ml_service.py        # ML utilities
│   │   ├── memory_extraction_service.py
│   │   └── embedding_service.py # Vector embeddings
│   └── utils/
│       ├── logger.py
│       └── text_processing.py
│
├── Ai-Assistant-v2/
│   └── auth-service/            # Node.js Auth & DB Service
│       ├── server.js            # Express server
│       ├── package.json
│       ├── models/
│       │   ├── User.js          # User schema
│       │   ├── Conversation.js  # Conversation schema
│       │   └── Memory.js        # Memory schema
│       ├── routes/
│       │   ├── ai.js            # AI chat routes
│       │   ├── conversations.js
│       │   └── memories.js
│       ├── middleware/
│       │   ├── auth.js          # JWT verification
│       │   └── rateLimiter.js
│       └── services/
│           ├── aiService.js     # Python service client
│           └── vectorService.js # Memory similarity
│
├── ai-assistant-react/          # React Frontend
│   ├── src/
│   │   ├── App.jsx              # Main app router
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   └── Chat/
│   │   │       └── ChatInterface.jsx
│   │   └── services/
│   │       └── api.js           # Axios API client
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── start_app.bat                # One-click startup
├── START_MONGODB.bat            # MongoDB launcher
└── README.md
```

---

## 🔧 Tech Stack

### Frontend
- **React 19** - UI framework
- **Vite** - Build tool
- **Axios** - HTTP client
- **React Router** - Navigation

### Backend (Node.js)
- **Express 5** - Web framework
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **axios** - Python service client

### Backend (Python)
- **Flask** - Web framework
- **llama-cpp-python** - Phi-3 inference
- **google-generativeai** - Gemini API
- **sentence-transformers** - Embeddings
- **scikit-learn** - ML utilities

### Database
- **MongoDB** - User data, conversations, memories

---

## 🧪 Testing

### Health Checks
```bash
# Python AI
curl http://localhost:5000/health

# Node.js Auth
curl http://localhost:5001/api/v1/health
```

### Test Chat (requires auth)
```bash
# Login first
curl -X POST http://localhost:5001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}' \
  -c cookies.txt

# Send chat message
curl -X POST http://localhost:5001/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"message":"Hello AI!","model":"phi3"}'
```

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
```bash
# Start MongoDB manually
START_MONGODB.bat
```

### Python Service Not Starting
- Check if port 5000 is available
- Verify `.venv` is activated
- Ensure Phi-3 model file exists in `backend/models/phi3/`

### Node.js Service Errors
- Verify MongoDB is running
- Check `.env` file exists with correct values
- Run `npm install` in `auth-service/`

### Frontend Not Loading
- Clear browser cache
- Check if ports 5000 and 5001 are responding
- Run `npm install` in `ai-assistant-react/`

### "AI Service Unavailable" Error
- Python backend is down or unreachable
- Check Python terminal for errors
- Verify `PYTHON_AI_URL` in Node.js `.env`

---

## 🔒 Security Notes

- **Never commit `.env` files** - Use `.env.example` as template
- **Change JWT_SECRET** in production
- **Use HTTPS** in production (set `NODE_ENV=production`)
- **Rate limiting** is enabled (5 req/min for chat)
- **Passwords** are hashed with bcrypt (10 rounds)

---

## 📝 License

MIT License - Free for personal and commercial use

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📧 Support

For issues and questions, please create an issue in the repository.

---

## 🎓 Learning Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [MongoDB Manual](https://docs.mongodb.com/)
- [Phi-3 Model Card](https://huggingface.co/microsoft/Phi-3-mini-4k-instruct)
- [Google Gemini API](https://ai.google.dev/)
