# 📂 Project GitHub Status Tree

**Legend:**
- ✅ **PUSHED** (Tracked by Git)
- ❌ **IGNORED** (Not in Git - see `.gitignore`)
- ⚠️ **PARTIAL** (Folder tracked, some content ignored)

```text
Ai Assistant/
├── ❌ .git/                          # Git repository data
├── ❌ .venv/                         # Python virtual environment
├── ❌ .vscode/                       # VS Code settings
├── ✅ .gitignore                     # Git ignore rules
├── ✅ image.png                      # Project image
├── ✅ PROJECT_STRUCTURE_GIT.md       # This file
├── ✅ QUICK_START.md                 # Quick start guide
├── ✅ README.md                      # Main documentation
├── ✅ START_MONGODB.bat              # MongoDB startup script
├── ✅ start_app.bat                  # All services startup script
├── ✅ TROUBLESHOOTING_HISTORY.md     # Troubleshooting log
│
├── 📂 ai-assistant-react/            # React Frontend (Port 3000/5173)
│   ├── ❌ dist/                      # Build output
│   ├── ❌ node_modules/              # NPM dependencies
│   ├── ❌ package-lock.json          # NPM lock file
│   ├── ✅ .gitignore
│   ├── ✅ eslint.config.js
│   ├── ✅ index.html
│   ├── ✅ package.json
│   ├── ✅ README.md
│   ├── ✅ vite.config.js
│   ├── 📂 public/
│   │   └── ✅ vite.svg
│   └── 📂 src/
│       ├── ✅ App.css
│       ├── ✅ App.jsx                # Main router
│       ├── ✅ index.css
│       ├── ✅ main.jsx
│       ├── 📂 assets/
│       │   └── ✅ react.svg
│       ├── 📂 components/
│       │   ├── 📂 Auth/
│       │   │   ├── ✅ Login.jsx
│       │   │   └── ✅ Register.jsx
│       │   └── 📂 Chat/
│       │       └── ✅ ChatInterface.jsx
│       └── 📂 services/
│           └── ✅ api.js             # Axios API client
│
├── 📂 Ai-Assistant-v2/
│   ├── 📂 auth-service/              # Node.js Auth Service (Port 5001)
│   │   ├── ❌ .env                   # Environment variables (SECRET!)
│   │   ├── ❌ error.log              # Error logs
│   │   ├── ❌ node_modules/          # NPM dependencies
│   │   ├── ❌ package-lock.json      # NPM lock file
│   │   ├── ❌ test_gemini.js         # Test script
│   │   ├── ❌ verify_fix.js          # Verification script
│   │   ├── ✅ .env.example           # Environment template
│   │   ├── ✅ package.json
│   │   ├── ✅ server.js              # Express server
│   │   ├── 📂 middleware/
│   │   │   ├── ✅ auth.js            # JWT verification
│   │   │   └── ✅ rateLimiter.js     # Rate limiting
│   │   ├── 📂 models/
│   │   │   ├── ✅ Conversation.js    # Conversation schema
│   │   │   ├── ✅ Memory.js          # Memory schema
│   │   │   └── ✅ User.js            # User schema
│   │   ├── 📂 routes/
│   │   │   ├── ✅ ai.js              # AI chat routes
│   │   │   ├── ✅ conversations.js   # Conversation CRUD
│   │   │   └── ✅ memories.js        # Memory CRUD
│   │   └── 📂 services/
│   │       ├── ✅ aiService.js       # Python service client
│   │       └── ✅ vectorService.js   # Memory similarity search
│   │
│   └── 📂 frontend-react/            # Legacy frontend (unused)
│       ├── ❌ node_modules/
│       ├── ❌ package-lock.json
│       ├── ✅ package.json
│       ├── ✅ README.md
│       ├── ✅ vite.config.js
│       └── 📂 src/
│           ├── ✅ App.css
│           ├── ✅ App.jsx
│           ├── ✅ Chat.jsx           # Old chat component
│           ├── ✅ Login.jsx
│           ├── ✅ Register.jsx
│           ├── ✅ index.css
│           └── ✅ main.jsx
│
└── 📂 backend/                       # Python AI Service (Port 5000)
    ├── ❌ .env                       # Environment variables (SECRET!)
    ├── ❌ __pycache__/               # Python cache
    ├── ❌ logs/                      # Log files
    ├── ❌ output.log                 # Output log
    ├── ❌ output2.log                # Output log 2
    ├── ⚠️ models/                    # AI model files (large, ignored)
    │   ├── ❌ phi3/                  # Phi-3 GGUF model files
    │   └── ❌ sentiment/             # Sentiment model files
    ├── ✅ .env.example               # Environment template
    ├── ✅ app.py                     # Flask REST API server
    ├── ✅ requirements.txt           # Python dependencies
    ├── ✅ shared.py                  # Shared service instances
    ├── 📂 ml_config/
    │   ├── ✅ __init__.py
    │   └── ✅ model_config.py        # AI model configurations
    ├── 📂 modules/
    │   ├── ✅ __init__.py
    │   ├── 📂 chat/
    │   │   └── ✅ __init__.py
    │   ├── 📂 memory/
    │   │   ├── ✅ __init__.py
    │   │   ├── ✅ memory_manager.py
    │   │   ├── ✅ memory_retriever.py
    │   │   └── ✅ memory_store.py
    │   ├── 📂 ml/
    │   │   ├── ✅ __init__.py
    │   │   ├── ✅ gemini_model.py    # Google Gemini API
    │   │   ├── ✅ intent.py          # Intent detection
    │   │   ├── ✅ phi3_model.py      # Local Phi-3 model
    │   │   ├── ✅ routes.py          # ML routes (legacy)
    │   │   ├── ✅ sentiment.py       # Sentiment analysis
    │   │   └── ✅ summarizer.py      # Text summarization
    │   └── 📂 voice/
    │       ├── ✅ __init__.py
    │       ├── ✅ listener.py
    │       ├── ✅ recognizer.py
    │       ├── ✅ routes.py
    │       ├── ✅ speaker.py
    │       └── ✅ voice_handler.py
    ├── 📂 routes/
    │   └── ✅ chat_routes.py         # Chat routes (legacy)
    ├── 📂 services/
    │   ├── ✅ __init__.py
    │   ├── ✅ ai_service.py          # AI orchestration
    │   ├── ✅ chat_service.py        # Chat service (legacy)
    │   ├── ✅ embedding_service.py   # Vector embeddings
    │   ├── ✅ memory_extraction_service.py  # Memory extraction
    │   ├── ✅ memory_service.py      # Memory management (legacy)
    │   └── ✅ ml_service.py          # ML utilities
    └── 📂 utils/
        ├── ✅ __init__.py
        ├── ✅ helpers.py             # Helper functions
        ├── ✅ logger.py              # Logging utilities
        └── ✅ text_processing.py     # Text processing
```

---

## 🔒 Security Reminders

**NEVER commit these files:**
- `backend/.env` - Contains Gemini API key
- `Ai-Assistant-v2/auth-service/.env` - Contains JWT secret and MongoDB URI
- `backend/models/phi3/*.gguf` - Large model files (100+ MB)
- `node_modules/` - NPM dependencies
- `.venv/` - Python virtual environment
- `__pycache__/` - Python cache files
- `*.log` - Log files

**Use `.env.example` files as templates!**

---

## 📊 File Count Summary

- **Total Tracked Files:** ~80 source files
- **Total Ignored:** node_modules (~1000s), .venv (~100s), models (~1 GB)
- **Languages:** JavaScript, Python, JSX, CSS, Markdown
- **Configuration Files:** 8 (package.json, requirements.txt, .env.example, etc.)

---

## 🚀 Quick Reference

**Start Everything:**
```bash
start_app.bat
```

**Individual Services:**
```bash
# MongoDB
START_MONGODB.bat

# Python AI (port 5000)
cd backend
.venv\Scripts\activate
python app.py

# Node.js Auth (port 5001)
cd Ai-Assistant-v2\auth-service
node server.js

# React Frontend (port 3000)
cd ai-assistant-react
npm run dev
```

---

**Last Updated:** 2025-11-30

