# End-To-End Request Lifecycle

This file explains what happens when a user sends a message.

You should be able to explain this flow smoothly in an interview.

## High-Level Flow

```text
User types message in React
-> React sends request to Node.js
-> Node authenticates user
-> Node loads conversation
-> Node retrieves relevant memories
-> Node prepares context
-> Node calls Python AI service
-> Python generates response
-> Node stores response
-> React displays response
```

## Step 1: User Sends Message

The user types a message in the chat UI.

Frontend responsibilities:

- capture input text
- show user message immediately
- call backend API
- show loading state
- render assistant response

Interview explanation:

```text
The frontend does not perform AI logic. It simply collects user input and calls the authenticated Node API.
```

## Step 2: Node.js Verifies Authentication

The chat route is protected by auth middleware.

Why:

- conversations are user-specific
- memories are user-specific
- settings are user-specific
- model usage should be tied to a user

Interview explanation:

```text
Every chat request is tied to an authenticated user, which allows memory retrieval and conversation history to stay isolated.
```

## Step 3: Node Loads Or Creates Conversation

If a `conversationId` is provided:

```text
Node loads that conversation for the current user.
```

If no `conversationId` is provided:

```text
Node creates a new conversation.
```

Important detail:

```text
The query includes userId so one user cannot access another user's conversation.
```

## Step 4: Generate Query Embedding

Node calls the vector service:

```text
queryEmbedding = generateEmbedding(userMessage)
```

This usually calls the Python `/embed` route.

Why:

```text
The current message needs to be converted into the same vector space as stored memories.
```

## Step 5: Fetch User Memories

Node fetches memories from MongoDB:

```text
Memory.find({ userId: req.user.userId })
```

Each memory may contain:

- fact
- embedding
- importance score
- tags
- timestamp

## Step 6: Rank Memories By Similarity

The vector service compares:

```text
query embedding vs memory embedding
```

using cosine similarity.

The current system returns top memories.

Upgrade design:

```text
Rank by similarity, importance, recency, and token cost.
```

## Step 7: Prepare Conversation Context

The current system takes recent messages.

Basic version:

```text
last 10 messages
```

Token-aware version:

```text
select messages that fit within budget and are most relevant
```

Why this matters:

```text
Message count is not the same as token count. One long message can be more expensive than ten short messages.
```

## Step 8: Assemble AI Payload

Node sends to Python:

```json
{
  "prompt": "current user message",
  "model": "selected model",
  "context": [
    {"role": "user", "text": "previous message"},
    {"role": "assistant", "text": "previous response"}
  ],
  "memories": [
    {"fact": "important user fact", "importanceScore": 0.8}
  ]
}
```

Interview explanation:

```text
The Node service does not directly call the LLM. It prepares a normalized generation request and sends it to Python.
```

## Step 9: Python Builds The Prompt

Python:

- loads system prompt
- adds relevant memories
- formats previous messages
- extracts current user message
- calls selected model

Memory injection example:

```text
System prompt:
You are a helpful AI assistant.

Relevant Memories:
- User is preparing for AI engineering interviews.
- User wants concise resume bullets.
```

## Step 10: Python Selects Model

If model is cloud:

```text
Gemini path
```

If model is local:

```text
Phi-3 path
```

Better interview phrasing:

```text
The Python service abstracts local and cloud model backends behind a common generation interface.
```

## Step 11: Python Adds Metadata

After generation, Python also runs:

- intent detection
- sentiment analysis

Output shape:

```json
{
  "response": "assistant response",
  "intent": "question",
  "sentiment": "neutral"
}
```

## Step 12: Node Saves Messages

Node saves:

- user message
- assistant message
- intent
- sentiment
- timestamp

Why:

```text
This creates persistent conversation history and future context for the assistant.
```

## Step 13: Return Response To Frontend

Frontend receives:

- assistant message
- intent
- sentiment
- conversation ID

Upgrade response can also include:

- input tokens
- output tokens
- estimated cost
- latency
- token savings
- memory count used

## Token-Aware Version Of The Lifecycle

The upgraded lifecycle adds a context optimizer before Python generation:

```text
Node loads context
-> token counter estimates baseline size
-> memories are scored
-> conversation messages are scored
-> low-value context is removed
-> old context is compressed
-> final prompt is assembled within budget
-> Python generates response
-> analytics are saved
```

## Interview Question: Walk Me Through A Request

Strong answer:

```text
When a user sends a message, the frontend calls the protected Node chat endpoint. Node verifies the JWT, loads the conversation, embeds the query, retrieves semantically similar memories from MongoDB, prepares recent context, and sends a normalized generation payload to the Python AI service. Python injects memories into the system prompt, calls the selected model, adds intent and sentiment metadata, and returns the result. Node then persists both messages and returns the response to the frontend.
```

## Interview Question: Where Does Token Optimization Fit?

Answer:

```text
It fits between memory retrieval and model generation. After Node retrieves conversation history and memories, the token optimizer ranks, prunes, compresses, and budget-checks context before sending the final payload to Python.
```

## Common Mistake To Avoid

Do not say:

```text
The model remembers everything.
```

Say:

```text
The application stores memory externally in MongoDB and retrieves relevant facts using embeddings. The model only sees the context injected into the current prompt.
```

