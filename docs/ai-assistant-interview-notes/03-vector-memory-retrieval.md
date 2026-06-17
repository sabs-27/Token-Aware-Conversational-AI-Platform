# Vector Memory Retrieval

## Core Idea

Vector memory retrieval lets the assistant remember useful facts about the user and retrieve them semantically in future conversations.

Instead of matching exact words, the system uses embeddings to compare meaning.

Example:

```text
Stored memory: "User is studying for AI engineering interviews."
New message: "Help me prepare for LLM system design questions."
```

Even if the words are different, embeddings can detect semantic similarity.

## Current Flow

```text
User message
-> generate embedding for query
-> fetch user's stored memories from MongoDB
-> compare query embedding with memory embeddings
-> sort memories by cosine similarity
-> select top memories
-> inject selected memories into AI context
```

## Key Files

| File | Purpose |
|---|---|
| `Ai-Assistant-v2/auth-service/services/vectorService.js` | Generates query embeddings and finds similar memories |
| `Ai-Assistant-v2/auth-service/models/Memory.js` | Stores memory facts, importance score, tags, and embedding |
| `backend/app.py` | Exposes `/embed` endpoint |
| `backend/services/embedding_service.py` | Generates embedding vectors |

## What Is An Embedding?

An embedding is a numeric vector representation of text.

Simple explanation:

```text
Embeddings convert text into numbers so similar meanings are close to each other in vector space.
```

## Cosine Similarity

Cosine similarity measures how close two vectors are in direction.

High score means similar meaning.

```text
similarity = dot_product(vec1, vec2) / (magnitude(vec1) * magnitude(vec2))
```

## Why Memory Retrieval Matters

Without memory:

```text
The assistant only knows the current message and short chat history.
```

With memory:

```text
The assistant can personalize answers using relevant long-term facts about the user.
```

## Current Memory Schema

Memory stores:

- user ID
- fact
- source conversation ID
- importance score
- tags
- embedding
- created timestamp

## How To Explain In Interview

Say:

```text
I used embedding-based retrieval to make memory semantic instead of keyword-based. Each memory stores an embedding, and each new query is embedded and compared against user memories using cosine similarity. The most relevant memories are injected into the prompt.
```

## Upgrade: Relevance-Per-Token Ranking

Basic similarity is good, but token-aware systems should also consider cost.

Improved ranking:

```text
final_score = (similarity * 0.5) + (importance * 0.3) + (recency * 0.2) - token_penalty
```

Or:

```text
value_per_token = relevance_score / token_count
```

This favors short, high-value memories.

## Example

Memory A:

```text
Long memory, 200 tokens, similarity 0.82
```

Memory B:

```text
Short memory, 25 tokens, similarity 0.78
```

A token-aware system may choose Memory B because it gives almost the same relevance at much lower token cost.

## Interview Questions

### Why not send all memories?

Answer:

```text
Sending all memories increases cost, latency, and noise. The model may also get distracted by irrelevant facts. Retrieval keeps the context focused.
```

### Why use embeddings instead of keyword search?

Answer:

```text
Keyword search requires exact terms. Embeddings capture semantic similarity, so the assistant can retrieve relevant memories even when the user phrases something differently.
```

### How do you prevent irrelevant memories from entering the prompt?

Answer:

```text
I rank memories by similarity and importance, then apply a token budget and threshold so only high-value memories are included.
```

