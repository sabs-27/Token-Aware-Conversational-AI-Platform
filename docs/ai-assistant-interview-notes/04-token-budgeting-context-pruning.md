# Token Budgeting And Context Pruning

## Core Idea

Token budgeting controls how much text enters the LLM. This is important because LLM APIs charge by tokens and context windows are limited.

A chatbot should not blindly send:

- entire conversation history
- every stored memory
- long system instructions
- repeated context

Instead, it should assemble the best possible context within a fixed token budget.

## Token Budget Split

Example:

```text
Total context budget: 8,000 tokens

System prompt: 700
Current user query: 300
Relevant memories: 1,200
Recent conversation: 2,800
Compressed older summary: 1,000
Reserved output: 2,000
```

Important idea:

```text
Reserve output tokens first, then fit input context into the remaining budget.
```

## Why Token Budgeting Matters

Token budgeting improves:

- cost control
- latency
- context quality
- model focus
- scalability
- reliability

## Current Project Behavior

The current project already sends:

- recent conversation messages
- relevant memories
- current prompt
- system prompt

Upgrade direction:

- replace fixed last-N messages with token-budgeted selection
- rank memories by value per token
- compress old history
- record token usage per request

## Context Pruning

Context pruning means removing low-value context before inference.

Examples:

| Context Type | Pruning Rule |
|---|---|
| Old messages | Summarize or drop if not relevant |
| Repeated instructions | Keep only one version |
| Long memories | Compress or skip |
| Low-similarity memories | Drop |
| Small talk | Drop unless sentiment/context matters |
| Irrelevant previous topics | Drop |

## Ranking Formula

A practical ranking formula:

```text
context_score = relevance + importance + recency - token_cost_penalty
```

Another strong phrase:

```text
relevance-per-token ranking
```

This means:

```text
Choose the context that gives the most useful information for the fewest tokens.
```

## How To Explain In Interview

Say:

```text
The main problem in conversational AI is context control. I designed the system to allocate a token budget across system instructions, user query, memories, chat history, and response reserve. The pipeline ranks and prunes context before calling the model.
```

## Example Scenario

User asks:

```text
Can you help me prepare for my AI assistant project interview?
```

The system should include:

- memory about user studying AI projects
- recent messages about resume/interview
- project-specific architecture facts

The system should drop:

- unrelated old conversation about another topic
- repeated greeting messages
- long low-value memory facts

## What To Build Later

Possible files:

```text
backend/services/token_budget_service.py
backend/services/token_counter_service.py
Ai-Assistant-v2/auth-service/models/TokenUsage.js
Ai-Assistant-v2/auth-service/services/contextBudgetService.js
```

Possible methods:

```text
countTokens(text, model)
scoreMemory(memory, query)
selectMessagesWithinBudget(messages, budget)
selectMemoriesWithinBudget(memories, budget)
assemblePromptWithBudget(payload)
```

## Interview Questions

### What is token budgeting?

Answer:

```text
Token budgeting is controlling how much text goes into the model by allocating token limits to system instructions, user query, memories, chat history, and response reserve.
```

### Why is last 10 messages not enough?

Answer:

```text
The last 10 messages may be irrelevant or too long. A token-aware system should choose context by relevance, importance, recency, and token cost instead of fixed count.
```

### How do you measure savings?

Answer:

```text
Compare baseline input tokens from the unoptimized prompt against optimized input tokens after pruning and compression. Savings percentage is calculated from the difference.
```

Formula:

```text
savings_percent = ((baseline_tokens - optimized_tokens) / baseline_tokens) * 100
```

