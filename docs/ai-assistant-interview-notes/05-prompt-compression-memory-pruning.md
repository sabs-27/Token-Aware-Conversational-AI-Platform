# Prompt Compression And Memory Pruning

## Core Idea

Prompt compression reduces the number of tokens sent to the model while preserving the important meaning.

Memory pruning removes memories that are irrelevant, repetitive, stale, or too expensive for their value.

## Why This Is Important

In LLM apps, cost and latency grow with token usage.

Bad approach:

```text
Send everything and hope the model figures it out.
```

Better approach:

```text
Compress, rank, deduplicate, and include only useful context.
```

## Prompt Compression Methods

| Method | Explanation |
|---|---|
| Deduplication | Remove repeated instructions or repeated facts |
| Summarization | Convert old chat history into compact summaries |
| Extractive compression | Keep only the most relevant sentences |
| Abstractive compression | Rewrite long context into shorter meaning-preserving text |
| Template cleanup | Remove formatting noise and unnecessary words |
| Role-aware compression | Preserve user goals, constraints, decisions, and facts |

## Memory Pruning Methods

| Method | Explanation |
|---|---|
| Similarity threshold | Drop memories below a relevance score |
| Importance threshold | Drop low-importance memories |
| Recency weighting | Prefer newer memories when relevance is similar |
| Token efficiency | Prefer shorter high-value memories |
| Deduplication | Merge repeated facts |
| Expiration | Remove outdated memories |

## Example

Original memory:

```text
The user is currently preparing for software engineering interviews and wants to improve their resume by making AI projects sound stronger, especially focusing on token-aware LLM systems and recruiter-friendly keywords.
```

Compressed memory:

```text
User is preparing for AI engineering interviews and wants stronger token-aware LLM project framing.
```

## What To Preserve During Compression

Do not remove:

- user goals
- constraints
- technical decisions
- architecture details
- preferences
- deadlines
- important personal facts

Can remove:

- repeated wording
- greetings
- filler words
- repeated examples
- irrelevant side discussions
- formatting noise

## How To Explain In Interview

Say:

```text
I treated context as a limited resource. Before calling the model, the system compresses older conversation history, removes repeated instructions, prunes low-value memories, and keeps the most relevant information under the token budget.
```

## Compression Modes

Good feature to mention:

| Mode | Behavior |
|---|---|
| Safe | Removes duplicate text and obvious filler |
| Balanced | Summarizes old context and keeps key facts |
| Aggressive | Keeps only high-confidence facts and task-critical context |

## Quality Tradeoff

Compression has a risk:

```text
If compression is too aggressive, the model may lose important nuance.
```

How to handle:

```text
Use safe compression for recent messages, stronger compression for older history, and keep raw text for the current user query.
```

## Metrics To Track

- original token count
- compressed token count
- compression ratio
- savings percentage
- latency before/after
- user correction rate
- answer quality score

## Interview Questions

### What is prompt compression?

Answer:

```text
Prompt compression reduces prompt size while preserving task-critical meaning. In this project, it is used to shorten old history and memory context before inference.
```

### How do you avoid losing important information?

Answer:

```text
I preserve the current user query, system constraints, high-importance memories, recent decisions, and task-specific facts. Older or repeated context is compressed more aggressively.
```

### What is memory pruning?

Answer:

```text
Memory pruning removes irrelevant, duplicate, low-importance, stale, or expensive memories so only useful long-term context enters the prompt.
```

