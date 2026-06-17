# LLM Orchestration

## Core Idea

LLM orchestration means the backend does more than pass a user message to a model. It prepares context, retrieves memories, selects a model, calls the AI service, enriches metadata, saves the conversation, and returns the response.

## Request Flow

```text
User sends message
-> React calls Node.js chat API
-> Node verifies JWT/auth
-> Node loads or creates conversation
-> Node retrieves relevant memories
-> Node prepares recent chat context
-> Node calls Python Flask `/generate`
-> Python builds system prompt
-> Python selects Phi-3 or Gemini
-> Python generates response
-> Python adds intent and sentiment
-> Node saves user + assistant messages
-> Node returns response to frontend
```

## Current AI Flow

The project currently supports:

- local model inference through Phi-3
- cloud model inference through Gemini API
- memory injection into the system prompt
- recent conversation context
- intent detection
- sentiment analysis
- embedding generation
- similarity-based memory retrieval

## How To Explain Without Sounding Basic

Instead of saying:

```text
I used Phi-3 and Gemini.
```

Say:

```text
I built a hybrid local/cloud inference pipeline where model selection can be based on latency, privacy, cost, and reasoning complexity.
```

## Model Routing

Model routing means choosing which model should handle a request.

Possible routing criteria:

| Criterion | Local Model | Cloud Model |
|---|---|---|
| Privacy | Better | Depends on provider |
| Cost | Lower recurring cost | Paid per request/token |
| Latency | Good for small tasks | Network/API latency |
| Reasoning quality | Limited by local model | Usually stronger |
| Offline support | Yes | No |

## Interview Explanation

Say:

```text
The model layer is abstracted behind the Python AI service. The Node API sends the prompt, selected model, context, and memories. Python decides how to format the request for the selected model and returns a normalized response.
```

## What To Study

Understand these concepts:

- system prompt
- user prompt
- conversation context
- memory injection
- model routing
- inference latency
- local vs cloud model tradeoffs
- response metadata
- fallback handling

## Upgrade Talking Points

Future model-routing improvements:

- route simple tasks to a cheaper/local model
- route reasoning-heavy tasks to cloud model
- route sensitive/private tasks to local model
- use token count to estimate cost before selecting a model
- add fallback if one model is unavailable

## Interview Questions

### What is LLM orchestration?

Answer:

```text
It is the layer that prepares the prompt, selects context, chooses the model, calls the inference service, handles fallback behavior, stores metadata, and returns a consistent response to the client.
```

### Why use a local and cloud model?

Answer:

```text
Local inference gives privacy and cost control, while cloud inference gives stronger reasoning. The architecture allows both instead of locking the product into one provider.
```

### What happens if the Python AI service fails?

Answer:

```text
The Node service wraps Python calls with retry logic and returns a controlled service-unavailable response instead of crashing the whole application.
```

