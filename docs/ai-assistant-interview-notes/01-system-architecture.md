# System Architecture

## Core Idea

The project uses a three-tier architecture:

```text
React/Vite frontend
    -> Node.js authentication and orchestration service
        -> Python Flask AI inference service
            -> Phi-3 local model / Gemini API / ML utilities
```

MongoDB is used by the Node.js layer to persist users, conversations, memories, settings, and message metadata.

## Why This Architecture Is Strong

This architecture separates responsibilities clearly:

| Layer | Responsibility |
|---|---|
| React frontend | Chat UI, login/register, model selection, user interaction |
| Node.js API layer | Auth, sessions, protected routes, conversations, memories, orchestration |
| MongoDB | Persistent users, conversations, memories, settings |
| Python Flask service | AI inference, embeddings, intent detection, sentiment analysis |
| LLM providers | Local model and cloud model response generation |

## How To Explain It

Say:

```text
I separated product logic from AI inference. Node.js manages users, sessions, conversations, memory retrieval, and API orchestration. Python handles AI-heavy tasks like generation, embeddings, intent detection, and sentiment analysis.
```

## Why Not Put Everything In One Backend?

Good answer:

```text
Python is stronger for AI and ML libraries, while Node.js is efficient for API orchestration, auth, and frontend integration. Splitting the system lets the AI service evolve independently without coupling it to user/session logic.
```

## Key Files To Know

| File | Purpose |
|---|---|
| `Ai-Assistant-v2/auth-service/server.js` | Node.js API gateway and orchestration service |
| `Ai-Assistant-v2/auth-service/routes/conversations.js` | Conversation routes |
| `Ai-Assistant-v2/auth-service/routes/memories.js` | Memory routes |
| `Ai-Assistant-v2/auth-service/models/Conversation.js` | Conversation schema |
| `Ai-Assistant-v2/auth-service/models/Memory.js` | Memory schema |
| `Ai-Assistant-v2/auth-service/services/vectorService.js` | Embedding and similarity logic |
| `backend/app.py` | Python Flask AI service routes |
| `backend/services/ai_service.py` | AI response generation service |
| `backend/services/embedding_service.py` | Embedding generation |
| `backend/services/ml_service.py` | Intent and sentiment features |

## Interview Questions

### Why did you use Node.js and Python together?

Answer:

```text
Node.js handles application APIs, authentication, cookies, rate limiting, and MongoDB orchestration. Python handles inference and ML workflows because the ecosystem for models, embeddings, and NLP is stronger there.
```

### What is the main architectural benefit?

Answer:

```text
The AI service is stateless and replaceable. I can change models, embedding methods, or compression logic in Python without changing the frontend or user-management layer.
```

### How does the frontend communicate?

Answer:

```text
The React frontend calls the Node.js API. The frontend does not call the Python AI service directly. That keeps authentication, request validation, and user data access centralized in Node.
```

## Strong Terms To Use

- three-tier architecture
- service separation
- AI inference boundary
- orchestration layer
- stateless AI service
- stateful conversation store
- user-specific memory isolation
- REST API communication

