# Vector Memory Ranking Deep Dive

## Memory In Conversational AI

LLMs do not automatically remember users across sessions. The application must store memory outside the model.

In this project, memory means:

```text
distilled long-term facts about the user or conversation
```

Examples:

```text
User is preparing for AI engineering interviews.
User prefers concise resume bullets.
User wants project notes in Markdown files.
```

## Why Not Use Raw Conversation History As Memory?

Raw history is:

- long
- noisy
- repetitive
- expensive
- difficult to retrieve

Memory documents are better because they are:

- shorter
- structured
- searchable
- personalized
- reusable

## Embedding-Based Retrieval

The system converts memories into vectors.

Flow:

```text
memory fact -> embedding vector -> stored in MongoDB
```

When user asks a new question:

```text
user query -> query embedding -> compare with memory embeddings -> retrieve top matches
```

## Cosine Similarity

Cosine similarity measures how close two vectors point in the same direction.

Meaning:

```text
1.0 = very similar
0.0 = unrelated
-1.0 = opposite direction
```

Why useful:

```text
It compares semantic meaning, not exact words.
```

## Current Ranking

The current vector service mainly ranks by similarity:

```text
most similar memories first
```

This is a good start.

## Why Similarity Alone Is Not Enough

Memory A:

```text
similarity: 0.92
tokens: 300
importance: low
```

Memory B:

```text
similarity: 0.84
tokens: 30
importance: high
```

A token-aware system may choose B because it provides strong value with fewer tokens.

## Better Ranking Signals

Use multiple signals:

| Signal | Meaning |
|---|---|
| similarity | How semantically close memory is to query |
| importance | How valuable the memory is long term |
| recency | How fresh the memory is |
| token cost | How expensive the memory is to include |
| frequency | Whether the fact appears repeatedly |
| user preference | Whether it matches known user preferences |

## Ranking Formula

Simple:

```text
score = similarity + importance + recency - token_cost
```

Weighted:

```text
score =
  0.45 * similarity +
  0.25 * importance +
  0.20 * recency -
  0.10 * normalized_token_cost
```

Value per token:

```text
value_per_token = score / token_count
```

## Recency Score

Recency can be calculated as:

```text
recency = 1 / (1 + days_since_created)
```

Or bucketed:

```text
today: 1.0
this week: 0.8
this month: 0.5
older: 0.2
```

## Importance Score

Importance can come from:

- user explicitly says "remember this"
- repeated topic
- personal preference
- project goal
- long-term plan
- identity/factual detail

Examples:

High importance:

```text
User is preparing for AI engineering interviews.
```

Low importance:

```text
User said "thanks" after a response.
```

## Memory Deduplication

Problem:

```text
Multiple memories may say the same thing in different words.
```

Solution:

```text
If two memory embeddings are very similar, merge or keep the shorter/higher-importance one.
```

Example:

```text
Memory 1: User wants AI-focused resume bullets.
Memory 2: User prefers resume lines focused on AI engineering.
```

Merged:

```text
User prefers AI-engineering-focused resume bullets.
```

## Memory Injection Into Prompt

Good format:

```text
Relevant user memories:
- User is preparing for AI engineering interviews.
- User prefers concise, technical resume wording.
- User wants project notes in detailed Markdown files.
```

Avoid:

```text
Dumping large JSON memory objects into the prompt.
```

## How To Explain In Interview

Answer:

```text
The system stores distilled memory facts with embeddings. For each new message, it generates a query embedding and retrieves semantically similar memories. The token-aware upgrade ranks memories by similarity, importance, recency, and token cost, so the model receives the most useful personalization with minimal prompt overhead.
```

## If They Ask How You Generate Memories

Answer:

```text
Memory extraction can identify durable facts from conversations, such as user preferences, goals, and repeated topics. Those facts are stored separately from raw messages and embedded for future retrieval.
```

## If They Ask What Makes A Good Memory

Answer:

```text
A good memory is stable, reusable, specific, and helpful for future responses. Temporary details or one-time small talk should not become long-term memory.
```

## Production Concerns

Memory systems need safeguards:

- user can delete memories
- sensitive facts can be excluded
- memory confidence should be tracked
- stale memories should expire
- duplicate memories should merge
- private user data should be protected

## Interview Answer: How Do You Avoid Bad Memories?

```text
I would use confidence thresholds, importance scoring, user review/edit options, and memory deletion. I would also avoid storing sensitive or temporary details unless the user explicitly wants them remembered.
```

## Interview Answer: Why Memory Ranking Is Better Than Top-K

```text
Top-K similarity only considers semantic closeness. Ranking by relevance per token also considers importance, recency, and cost, which is better for token-aware prompt assembly.
```

