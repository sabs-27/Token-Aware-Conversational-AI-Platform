# Build Plan To Make The Upgrades Real

This file explains how to actually implement the token-aware features later.

Use it as a development roadmap.

## Goal

Upgrade the current AI assistant from:

```text
conversation + memory + model call
```

to:

```text
token-aware context assembly + compression + analytics
```

## Phase 1: Token Counting

### Add Service

Possible file:

```text
Ai-Assistant-v2/auth-service/services/tokenCounterService.js
```

Functions:

```js
countTextTokens(text)
countMessageTokens(messages)
countMemoryTokens(memories)
estimatePromptTokens(payload)
```

First version can use approximation:

```text
tokens ~= characters / 4
```

Better version:

```text
use model-specific tokenizer
```

### Why First

You cannot optimize tokens if you do not measure them.

## Phase 2: Token Usage Model

Add MongoDB model:

```text
Ai-Assistant-v2/auth-service/models/TokenUsage.js
```

Fields:

```text
userId
conversationId
model
inputTokens
outputTokens
baselineInputTokens
optimizedInputTokens
tokensSaved
savingsPercent
latencyMs
estimatedCost
memoryCount
createdAt
```

## Phase 3: Context Budget Service

Add:

```text
Ai-Assistant-v2/auth-service/services/contextBudgetService.js
```

Responsibilities:

- reserve output tokens
- allocate budget to memories/history
- score memories
- score messages
- select context within budget
- return optimized context

Inputs:

```js
{
  systemPrompt,
  userMessage,
  conversationMessages,
  memories,
  model,
  maxContextTokens
}
```

Output:

```js
{
  selectedMessages,
  selectedMemories,
  baselineTokens,
  optimizedTokens,
  tokensSaved,
  savingsPercent
}
```

## Phase 4: Memory Ranking

Improve current vector service.

Current:

```text
sort by cosine similarity
```

Upgrade:

```text
sort by weighted context score
```

Formula:

```text
score = 0.45 similarity + 0.25 importance + 0.20 recency - 0.10 tokenCost
```

Add:

```js
rankMemoriesForBudget(queryEmbedding, memories, budget)
```

## Phase 5: Prompt Compression

Add:

```text
backend/services/prompt_compression_service.py
```

or:

```text
Ai-Assistant-v2/auth-service/services/promptCompressionService.js
```

First version:

- remove duplicate memory facts
- trim long memories
- summarize older messages
- drop small talk

Future version:

- LLM-based summarization
- sentence-level relevance selection
- compression quality check

## Phase 6: Integrate Into Chat Route

Current chat route:

```text
fetch memories
take last 10 messages
call Python
save response
```

New chat route:

```text
fetch memories
generate query embedding
rank memories
run context budget service
compress context if needed
call Python with optimized context
save response
save token usage analytics
return response + metrics
```

## Phase 7: Analytics Endpoint

Add route:

```text
GET /api/v1/analytics/tokens
```

Return:

```json
{
  "totalRequests": 100,
  "totalTokens": 250000,
  "estimatedCost": 1.45,
  "averageLatencyMs": 1800,
  "averageSavingsPercent": 48.2
}
```

## Phase 8: Frontend Dashboard

Add dashboard widgets:

- input tokens
- output tokens
- estimated cost
- latency
- compression ratio
- tokens saved
- model used

In the chat response, optionally show:

```text
Saved 52 percent input tokens on this request
```

## Phase 9: Testing

Add tests for:

- token counter
- memory ranking
- budget selection
- prompt compression
- analytics saving
- chat route with optimized context

Example test:

```text
Given 10 memories and a budget of 500 tokens, selected memories should not exceed 500 tokens and should be sorted by score.
```

## Phase 10: Demo Script

Prepare a demo:

1. Create a long conversation.
2. Add multiple memories.
3. Ask a question related to only some memories.
4. Show optimized context uses fewer tokens.
5. Show analytics record.
6. Show response still personalized.

## What To Build First

Best order:

```text
1. token counter
2. token usage model
3. memory scoring
4. context budget service
5. chat route integration
6. analytics endpoint
7. frontend metrics
```

## Minimal Implementation That Looks Strong

If time is limited, build:

- approximate token counter
- memory ranking by similarity/importance/token count
- context budget service
- token analytics model
- response metrics in chat API

That is enough to truthfully show token-aware behavior.

## Best Commit Message Later

```text
Add token-aware context budgeting and usage analytics
```

## Best README Feature Description

```text
Token-aware context assembly ranks memories and conversation history by relevance, importance, recency, and token cost before model inference. The system records baseline tokens, optimized tokens, latency, and estimated cost for each request.
```

