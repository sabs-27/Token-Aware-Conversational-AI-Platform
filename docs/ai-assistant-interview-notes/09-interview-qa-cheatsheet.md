# Interview Q&A Cheatsheet

## Tell Me About This Project

Answer:

```text
This is a token-aware conversational AI platform with a React frontend, Node.js orchestration layer, MongoDB persistence, and Python Flask AI service. The system supports hybrid local/cloud model workflows, embedding-based vector memory retrieval, personalized context injection, and token-aware prompt assembly to reduce unnecessary input tokens.
```

## What Was The Main Problem You Solved?

Answer:

```text
The main problem was context control. A conversational AI app becomes expensive and noisy if it sends too much chat history and memory to the model. I designed the pipeline around memory retrieval, dynamic context pruning, prompt compression, and token budgeting.
```

## Explain The Architecture

Answer:

```text
The frontend is React/Vite. The Node.js service handles authentication, protected APIs, conversations, memories, settings, rate limiting, and orchestration. The Python Flask service handles AI inference, embeddings, intent detection, and sentiment analysis. MongoDB stores users, conversations, memories, and settings.
```

## Why Node.js Plus Python?

Answer:

```text
Node.js is good for API orchestration, auth, cookies, and frontend integration. Python is better for AI workflows because of model, embedding, and NLP libraries. Splitting them keeps the AI layer modular.
```

## How Does Memory Retrieval Work?

Answer:

```text
Each memory stores a text fact and embedding. For a new user message, the system generates a query embedding, compares it with stored memory embeddings using cosine similarity, ranks the results, and injects the most relevant memories into the prompt.
```

## What Is Token Budgeting?

Answer:

```text
Token budgeting is allocating a fixed context window across system instructions, user query, memories, conversation history, and response reserve. The goal is to include the most useful context without exceeding the model budget or increasing cost unnecessarily.
```

## How Did You Reduce Token Usage?

Answer:

```text
I used context pruning, memory ranking, prompt compression, and conversation summarization. Instead of blindly sending the last N messages and all memories, the system chooses context based on relevance, importance, recency, and token cost.
```

## What Metrics Did You Track?

Answer:

```text
I tracked input tokens, output tokens, total tokens, estimated cost, model used, latency, compression ratio, baseline tokens, optimized tokens, and savings per request.
```

## How Do You Choose Which Memories To Include?

Answer:

```text
Memory selection is based on semantic similarity to the query, importance score, recency, and token cost. The idea is to maximize relevance per token.
```

## What Is Prompt Compression?

Answer:

```text
Prompt compression shortens context while preserving important meaning. In this project, it applies to older conversation history, repeated instructions, and verbose memory facts.
```

## What Is The Difference Between Conversation History And Memory?

Answer:

```text
Conversation history is the raw message sequence. Memory is distilled long-term information extracted from conversations, such as user preferences, goals, or important facts.
```

## How Does Model Switching Work?

Answer:

```text
The model choice is passed from the Node layer to the Python AI service. Python formats the request for the selected model and returns a normalized response. This allows local and cloud models to share the same API contract.
```

## Why Use A Local Model?

Answer:

```text
Local inference can improve privacy and reduce recurring API cost for simpler tasks. Cloud inference is useful for stronger reasoning. The architecture supports both.
```

## How Did You Handle Security?

Answer:

```text
I used JWT authentication, HTTP-only cookies, protected routes, password hashing, user-scoped MongoDB queries, rate limiting, CORS configuration, and health checks.
```

## What Would You Improve Next?

Answer:

```text
I would add a full token analytics dashboard, better prompt compression evaluation, model routing based on cost and latency, encrypted memory storage, prompt injection detection, and a benchmark comparing optimized vs unoptimized prompts.
```

## What Was The Hardest Part?

Answer:

```text
The hardest part was designing the context pipeline. The assistant needs enough context to personalize answers, but too much context increases cost and can reduce answer quality. I solved this with retrieval, ranking, pruning, and token-aware prompt assembly.
```

## Short Version For Recruiters

```text
I built a conversational AI system that combines multi-model inference, vector memory retrieval, and token-aware context optimization to produce personalized responses while controlling cost and latency.
```

## Strong Keywords To Mention

- token-aware context optimization
- multi-model inference orchestration
- vector memory retrieval
- semantic similarity search
- prompt compression
- dynamic context pruning
- relevance-per-token ranking
- LLM observability
- cost-aware prompt assembly
- conversation summarization
- hybrid local/cloud AI workflow
- Python AI inference service
- Node.js API orchestration
- MongoDB memory store

