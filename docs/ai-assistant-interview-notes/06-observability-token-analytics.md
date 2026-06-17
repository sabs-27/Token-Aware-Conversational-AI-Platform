# Observability And Token Analytics

## Core Idea

LLM observability means tracking what happens inside each AI request:

- how many tokens went in
- how many tokens came out
- which model was used
- how long it took
- how much it likely cost
- how much context was saved by optimization

This makes the system look production-ready.

## Metrics To Track

| Metric | Why It Matters |
|---|---|
| input tokens | Main driver of prompt cost |
| output tokens | Main driver of completion cost |
| total tokens | Overall usage per request |
| model used | Helps compare cost/quality/latency |
| latency | Measures user experience |
| baseline tokens | Tokens before optimization |
| optimized tokens | Tokens after compression/pruning |
| tokens saved | Shows optimization impact |
| estimated cost | Business-facing metric |
| compression ratio | Shows prompt reduction |
| memory count injected | Shows personalization level |

## Example Analytics Record

```json
{
  "userId": "123",
  "conversationId": "abc",
  "model": "gemini",
  "inputTokens": 1450,
  "outputTokens": 380,
  "baselineInputTokens": 3200,
  "tokensSaved": 1750,
  "savingsPercent": 54.7,
  "latencyMs": 1800,
  "memoryCount": 4,
  "createdAt": "2026-06-16T10:00:00Z"
}
```

## Cost Estimation

Formula:

```text
input_cost = input_tokens / 1,000,000 * input_price_per_1m
output_cost = output_tokens / 1,000,000 * output_price_per_1m
total_cost = input_cost + output_cost
```

## Savings Formula

```text
tokens_saved = baseline_input_tokens - optimized_input_tokens
```

```text
savings_percent = (tokens_saved / baseline_input_tokens) * 100
```

## How To Explain In Interview

Say:

```text
I added request-level LLM telemetry to make token usage measurable. For each chat request, the system can record input tokens, output tokens, baseline tokens, optimized tokens, estimated cost, latency, model choice, and compression savings.
```

## Dashboard Ideas

A useful dashboard can show:

- total requests
- total tokens
- total estimated cost
- average latency
- average compression ratio
- cost by model
- top expensive conversations
- daily token usage
- input vs output token split

## Why Recruiters Like This

This shows:

- production thinking
- cost awareness
- ability to optimize AI systems
- observability mindset
- business impact

## Possible Data Model

```js
const TokenUsageSchema = new mongoose.Schema({
  userId: ObjectId,
  conversationId: ObjectId,
  model: String,
  inputTokens: Number,
  outputTokens: Number,
  totalTokens: Number,
  baselineInputTokens: Number,
  optimizedInputTokens: Number,
  tokensSaved: Number,
  savingsPercent: Number,
  estimatedCost: Number,
  latencyMs: Number,
  memoryCount: Number,
  createdAt: Date
});
```

## Interview Questions

### What is LLM observability?

Answer:

```text
LLM observability is tracking request-level behavior like token usage, latency, model selection, cost, context size, and optimization savings so AI systems can be monitored and improved.
```

### How do you calculate token savings?

Answer:

```text
I compare the baseline prompt tokens before optimization with the final prompt tokens after pruning and compression. The difference is the token savings.
```

### Why does token analytics matter?

Answer:

```text
Token usage directly affects cost and latency. Without analytics, it is hard to know which prompts, users, or workflows are expensive.
```

