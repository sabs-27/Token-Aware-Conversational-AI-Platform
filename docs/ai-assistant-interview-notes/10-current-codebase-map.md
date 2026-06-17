# Current Codebase Map

This file explains what already exists in the project so you can connect interview answers to real code.

Project root:

```text
AI-Assistant-Full-Stack-Intelligent-Conversational-Platform-main
```

Main folders:

```text
backend/
Ai-Assistant-v2/auth-service/
Ai-Assistant-v2/frontend-react/
ai-assistant-react/
```

There are two frontend folders. For interview explanation, focus on the stronger three-tier architecture:

```text
React frontend -> Node.js auth/orchestration service -> Python Flask AI service
```

## 1. Python AI Service

Path:

```text
backend/
```

Important files:

```text
backend/app.py
backend/services/ai_service.py
backend/services/embedding_service.py
backend/services/memory_extraction_service.py
backend/services/ml_service.py
backend/modules/ml/phi3_model.py
backend/modules/ml/gemini_model.py
backend/modules/ml/intent.py
backend/modules/ml/sentiment.py
backend/ml_config/model_config.py
```

### What `backend/app.py` Does

This is the Flask API entry point. It exposes routes such as:

```text
GET  /health
POST /generate
POST /extract-memory
POST /embed
POST /similarity
```

How to explain:

```text
The Python service is the AI inference boundary. Node.js sends it prompts, context, memories, and model choice. Python handles generation, embeddings, intent detection, and sentiment enrichment.
```

### What `backend/services/ai_service.py` Does

This service wraps the AI model workflow.

It:

- loads the default system prompt
- injects selected memories into the system prompt
- extracts the current user message
- formats previous messages as context
- routes generation to Phi-3 or Gemini
- adds intent and sentiment metadata
- returns a normalized response object

Interview phrasing:

```text
The AI service normalizes different model backends behind one generate method, so the rest of the app does not need to know model-specific details.
```

### What `embedding_service.py` Does

This service generates vector embeddings for text and calculates similarity.

How to explain:

```text
Embeddings convert text into numeric vectors. Those vectors are used to compare the current query with stored user memories.
```

### What `ml_service.py` Does

This adds lightweight AI metadata:

- intent detection
- sentiment analysis

Interview phrasing:

```text
Intent and sentiment are enrichment signals. They can be stored with messages and later used for analytics, routing, personalization, or memory extraction.
```

## 2. Node.js Auth And Orchestration Service

Path:

```text
Ai-Assistant-v2/auth-service/
```

Important files:

```text
server.js
models/User.js
models/Conversation.js
models/Memory.js
routes/conversations.js
routes/memories.js
middleware/auth.js
middleware/rateLimiter.js
services/vectorService.js
services/aiService.js
```

### What `server.js` Does

This is the main Node.js API server.

It handles:

- Express app setup
- CORS
- cookies
- JSON parsing
- MongoDB connection
- authentication endpoints
- settings endpoints
- chat endpoint
- health checks
- route mounting

For the chat endpoint, the important flow is:

```text
receive user message
verify auth
load or create conversation
generate query embedding
fetch user memories
rank memories by similarity
take recent conversation messages
call Python `/generate`
save user and assistant messages
return response
```

How to explain:

```text
Node.js is the orchestration layer. It owns user identity, conversation state, memory retrieval, and the call to the Python AI service.
```

### What `models/Conversation.js` Stores

Conversation documents include:

- user ID
- message array
- model
- timestamps

Each message can include:

- role
- text
- timestamp
- intent
- sentiment

Why this matters:

```text
It lets the assistant preserve multi-turn state and attach AI metadata to messages.
```

### What `models/Memory.js` Stores

Memory documents include:

- user ID
- fact
- source conversation ID
- source message ID
- importance score
- tags
- embedding
- created date

Why this matters:

```text
Memory is separate from raw chat history. It stores distilled long-term facts that can be retrieved semantically.
```

### What `services/vectorService.js` Does

It:

- calls Python `/embed` to generate a query embedding
- compares that embedding to stored memory embeddings
- uses cosine similarity
- returns top-K memories

Interview phrasing:

```text
The vector service gives the Node layer semantic retrieval. It turns memory selection from keyword matching into meaning-based matching.
```

## 3. React Frontend

Paths:

```text
Ai-Assistant-v2/frontend-react/
ai-assistant-react/
```

For interview, describe the frontend at a high level:

- login/register UI
- chat interface
- message sending
- conversation display
- model selection/settings
- REST API calls to backend

How to explain:

```text
The frontend is intentionally thin. It sends user actions to the Node API and displays authenticated chat state. The AI logic stays in backend services.
```

## Current Features You Can Speak Confidently About

These are supported by the codebase:

- React frontend
- Node.js API orchestration
- Flask AI service
- MongoDB persistence
- JWT authentication
- protected routes
- rate limiting
- user conversations
- memory documents
- embedding generation
- vector similarity retrieval
- model switching
- Phi-3 local model workflow
- Gemini cloud model workflow
- intent detection
- sentiment analysis
- health checks

## Upgrade Features You Need To Understand And Build Later

These are the resume-strengthening upgrades:

- token counting
- token-budgeted context assembly
- memory ranking by relevance per token
- prompt compression
- old conversation summarization
- memory pruning
- token usage analytics
- cost estimation
- latency tracking
- compression dashboard

## How To Explain Current vs Upgrade Without Getting Stuck

If asked deep implementation details for token features, explain the architecture and design clearly:

```text
The existing system already has the context inputs: conversation history, memories, model choice, and AI service calls. The token-aware upgrade sits between retrieval and generation. It scores, compresses, and budget-checks context before calling the model.
```

This is a good answer because it shows you understand where the feature belongs in the pipeline.

## Mental Model

Think of the system as three layers:

```text
Product layer:
  login, chat UI, settings

Orchestration layer:
  auth, conversations, memory retrieval, context selection

AI layer:
  embeddings, model generation, intent, sentiment, summarization
```

The token-saving work belongs mostly in the orchestration and AI layers.

