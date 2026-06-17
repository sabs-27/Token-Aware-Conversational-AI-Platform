# Token Budgeting Deep Dive

## What Is A Token?

A token is a chunk of text processed by an LLM. It can be:

- a word
- part of a word
- punctuation
- whitespace pattern

Example:

```text
"unbelievable" may become multiple tokens depending on the tokenizer.
```

For LLM systems, token count matters because:

- context windows are limited
- API cost depends on tokens
- latency increases with token volume
- excessive context can reduce answer quality

## What Is Token Budgeting?

Token budgeting means deciding how many tokens each part of the prompt is allowed to use.

A chat request may contain:

- system instructions
- developer instructions
- current user message
- conversation history
- retrieved memories
- retrieved documents
- formatting
- output reserve

A token-aware system should not allow one part to consume the entire context window.

## Example Budget

Assume model context limit:

```text
8192 tokens
```

Reserve output:

```text
2000 tokens
```

Available input budget:

```text
6192 tokens
```

Input split:

```text
system prompt: 700
current user query: 300
memories: 1200
recent conversation: 2500
older summary: 1000
buffer: 492
```

Why reserve output first?

```text
If the input consumes the entire context window, the model has no room to generate a useful response.
```

## Baseline vs Optimized Prompt

Baseline prompt:

```text
system prompt
all recent messages
all retrieved memories
current user query
```

Optimized prompt:

```text
system prompt
current user query
top relevant memories within budget
selected recent messages
compressed older summary
```

## Token Budgeting Algorithm

Step-by-step design:

```text
1. Count tokens for current user query.
2. Reserve output tokens.
3. Count system prompt tokens.
4. Calculate remaining input budget.
5. Score memories by relevance, importance, recency, and token cost.
6. Add memories until memory budget is full.
7. Score recent messages by recency and relevance.
8. Add messages until conversation budget is full.
9. Compress older messages into a summary if useful.
10. Assemble final prompt.
11. Save analytics comparing baseline and optimized tokens.
```

## Memory Scoring Formula

Simple formula:

```text
score = similarity + importance + recency - token_penalty
```

Weighted formula:

```text
score =
  (0.45 * similarity) +
  (0.25 * importance) +
  (0.20 * recency) +
  (0.10 * user_preference_match) -
  (0.15 * normalized_token_cost)
```

Relevance-per-token:

```text
value_per_token = score / max(token_count, 1)
```

This means a shorter memory can win if it gives similar relevance at lower cost.

## Conversation Message Scoring

Recent messages matter, but relevance also matters.

Message score can include:

- recency
- semantic similarity to current query
- whether message contains a decision
- whether message contains a constraint
- whether message contains user preference
- whether message is small talk

Example:

```text
High-value message:
"I want this project to focus on token-saving methods for interviews."

Low-value message:
"ok thanks"
```

## Why Fixed Last-N Context Is Weak

Many simple chatbots use:

```text
last 10 messages
```

Problem:

- 10 messages may be too many tokens
- 10 messages may be irrelevant
- an important message may be older than last 10
- one large message can break the budget

Better:

```text
Use token-aware selection, not fixed message count.
```

## Pseudocode

```js
function buildContextBudget({
  systemPrompt,
  userMessage,
  memories,
  conversationMessages,
  maxContextTokens,
  outputReserve
}) {
  const inputBudget = maxContextTokens - outputReserve;

  const requiredTokens =
    countTokens(systemPrompt) + countTokens(userMessage);

  let remaining = inputBudget - requiredTokens;

  const memoryBudget = Math.floor(remaining * 0.35);
  const historyBudget = Math.floor(remaining * 0.50);
  const summaryBudget = remaining - memoryBudget - historyBudget;

  const selectedMemories = selectMemories(memories, memoryBudget);
  const selectedHistory = selectMessages(conversationMessages, historyBudget);
  const olderSummary = summarizeOlderMessages(conversationMessages, summaryBudget);

  return {
    systemPrompt,
    userMessage,
    memories: selectedMemories,
    history: selectedHistory,
    olderSummary
  };
}
```

## Where This Fits In Your Project

Current flow:

```text
Node chat route -> fetch memories -> take last 10 messages -> call Python
```

Token-aware flow:

```text
Node chat route
-> fetch memories
-> fetch conversation messages
-> score context
-> apply token budget
-> call Python with optimized context
```

Possible Node service:

```text
Ai-Assistant-v2/auth-service/services/contextBudgetService.js
```

Possible Python service:

```text
backend/services/token_budget_service.py
```

## How To Talk About Implementation

Say:

```text
The first implementation uses approximate token counting and deterministic scoring. Later it can be replaced with model-specific tokenizers like tiktoken for OpenAI-style token counting or provider-specific token estimation.
```

## Tradeoffs

### Benefit

- lower input token cost
- lower latency
- less prompt noise
- better personalization
- safer context window management

### Risk

- pruning may remove useful context
- summarization may lose nuance
- scoring weights need tuning
- tokenizers differ by model

### Mitigation

- never compress current user message
- keep recent critical messages raw
- apply conservative pruning first
- log baseline vs optimized prompts
- evaluate answer quality

## Interview Answer: How Did You Build Token Budgeting?

Use this answer:

```text
I designed the prompt assembly as a budgeting problem. First, I reserve output tokens, then calculate the remaining input budget. The system prompt and current query are mandatory. Memories and conversation messages are scored by relevance, importance, recency, and token cost. The pipeline selects the highest-value context that fits the remaining budget and compresses older history if needed.
```

## Interview Answer: What Happens If Context Exceeds Budget?

```text
The system removes low-score memories first, then compresses older conversation history, then reduces the number of recent messages. The current user query and core system instructions are always preserved.
```

## Interview Answer: How Do You Prove It Works?

```text
I compare baseline input tokens with optimized input tokens and track latency, cost estimate, and answer quality. If optimized prompts save tokens without degrading response relevance, the pipeline is working.
```

