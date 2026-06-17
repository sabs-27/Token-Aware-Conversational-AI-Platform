# Data Models And Request Flow

## Main MongoDB Collections

The core collections are:

- users
- conversations
- memories
- token usage analytics, planned upgrade

## User Model

Stores:

- username
- email
- hashed password
- created date
- settings

Settings include:

- default model
- theme
- voice enabled
- memory enabled

## Conversation Model

Stores:

- user ID
- messages
- selected model
- created date
- updated date

Each message can store:

- role
- text
- timestamp
- intent
- sentiment

## Memory Model

Stores:

- user ID
- fact
- source conversation ID
- importance score
- tags
- embedding
- created date

## Why These Models Matter

These models support:

- multi-user conversations
- long-term personalization
- model preferences
- memory retrieval
- conversation history
- AI metadata

## End-To-End Chat Flow

```text
1. User sends chat message from React.
2. React calls Node.js `/api/v1/ai/chat`.
3. JWT middleware verifies user identity.
4. Node loads or creates a conversation.
5. Node generates embedding for the user message.
6. Node fetches all user memories.
7. Vector service ranks memories by similarity.
8. Node takes recent conversation messages.
9. Node sends prompt, context, model, and memories to Python Flask.
10. Python builds the final system prompt.
11. Python calls selected model.
12. Python computes intent and sentiment.
13. Node saves user and assistant messages.
14. Node returns response to React.
```

## Token-Aware Upgrade Flow

```text
1. User sends message.
2. Node verifies user.
3. Node loads conversation and memories.
4. Token service estimates baseline prompt size.
5. Memory ranking scores relevance, importance, recency, and token cost.
6. Context pruning removes low-value history.
7. Prompt compression summarizes older context.
8. Final context is assembled within token budget.
9. Python AI service generates response.
10. Token analytics are saved.
11. Response and metrics return to frontend.
```

## How To Explain The Difference

Current:

```text
The system retrieves top similar memories and recent messages.
```

Upgrade:

```text
The system retrieves, ranks, prunes, compresses, and budget-checks context before inference.
```

## API Endpoints To Know

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/auth/register` | Create user |
| `POST /api/v1/auth/login` | Login |
| `POST /api/v1/auth/logout` | Logout |
| `GET /api/v1/auth/check` | Verify auth |
| `POST /api/v1/ai/chat` | Send message to assistant |
| `GET /api/v1/conversations` | List conversations |
| `GET /api/v1/conversations/:id` | Get one conversation |
| `GET /api/v1/memories` | List memories |
| `POST /api/v1/memories` | Create memory |
| `GET /api/v1/health` | Health check |
| `POST /generate` | Python AI generation |
| `POST /embed` | Python embedding generation |
| `POST /similarity` | Python similarity utility |

## Interview Questions

### Why store memories separately from conversations?

Answer:

```text
Conversations are raw interaction history, while memories are distilled long-term facts. Separating them makes retrieval faster and keeps personalization focused.
```

### Why store embeddings in memory documents?

Answer:

```text
Embeddings allow semantic retrieval. When a new query comes in, we compare its embedding against stored memory embeddings to find relevant long-term context.
```

### What metadata do you store per message?

Answer:

```text
Each message can store role, text, timestamp, intent, and sentiment. This makes conversation history richer and useful for analytics or future personalization.
```

