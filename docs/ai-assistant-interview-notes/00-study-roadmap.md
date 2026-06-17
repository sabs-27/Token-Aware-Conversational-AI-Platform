# AI Assistant Interview Study Roadmap

Project folder:

```text
C:\Users\sabar\OneDrive\Desktop\AI-Assistant-Full-Stack-Intelligent-Conversational-Platform-main\AI-Assistant-Full-Stack-Intelligent-Conversational-Platform-main
```

Resume project title:

```text
Token-Aware AI Assistant - Full-Stack Conversational AI System
```

## One-Line Project Pitch

This project is a token-aware conversational AI system with a React frontend, Node.js orchestration layer, MongoDB persistence, and Python Flask AI service for multi-model inference, vector memory retrieval, personalized context injection, and cost-aware prompt assembly.

## What This Project Shows

- LLM application architecture
- Multi-service backend design
- AI inference orchestration
- Embedding-based memory retrieval
- Conversation state management
- Token-aware context optimization
- Prompt compression and memory pruning
- API security and rate limiting
- MongoDB data modeling
- Production-style observability

## Study Order

Study these files in this order:

1. `01-system-architecture.md`
2. `02-llm-orchestration.md`
3. `03-vector-memory-retrieval.md`
4. `04-token-budgeting-context-pruning.md`
5. `05-prompt-compression-memory-pruning.md`
6. `06-observability-token-analytics.md`
7. `07-api-security-auth-rate-limits.md`
8. `08-data-models-and-request-flow.md`
9. `09-interview-qa-cheatsheet.md`

The files above are quick revision notes. For detailed understanding, study these deep-dive files after the quick pass:

10. `10-current-codebase-map.md`
11. `11-end-to-end-request-lifecycle.md`
12. `12-token-budgeting-deep-dive.md`
13. `13-prompt-compression-deep-dive.md`
14. `14-vector-memory-ranking-deep-dive.md`
15. `15-llm-observability-cost-analytics-deep-dive.md`
16. `16-system-design-interview-deep-answers.md`
17. `17-resume-bullet-defense-notes.md`
18. `18-build-plan-to-make-upgrades-real.md`

## Current vs Upgrade Topics

Some features already exist in the project, and some are resume-positioned upgrade topics that should be built next.

| Topic | Status | How To Treat In Interview |
|---|---|---|
| React frontend | Existing | Speak confidently from code |
| Node.js orchestration layer | Existing | Speak confidently from code |
| Python Flask inference service | Existing | Speak confidently from code |
| MongoDB users/conversations/memories | Existing | Speak confidently from code |
| JWT authentication | Existing | Speak confidently from code |
| Rate limiting | Existing | Speak confidently from code |
| Phi-3 and Gemini model workflow | Existing | Speak as hybrid local/cloud inference |
| Embedding-based memory retrieval | Existing | Speak confidently from code |
| Intent and sentiment analysis | Existing | Speak confidently from code |
| Token budgeting | Upgrade | Explain design clearly; build later |
| Prompt compression | Upgrade | Explain design clearly; build later |
| Memory pruning by token efficiency | Upgrade | Explain design clearly; build later |
| Token analytics dashboard | Upgrade | Explain design clearly; build later |
| Cost estimation per request | Upgrade | Explain design clearly; build later |

## Best Interview Framing

Do not describe this as just a chatbot. Describe it as an AI system that solves the main production problem in conversational LLM apps: how to give the model enough context without sending everything.

Strong framing:

```text
The core engineering problem was context selection. I designed the assistant to retrieve relevant memories, rank context, prune low-value history, and assemble prompts within a token budget before inference.
```

## Topics You Must Be Ready To Explain

- Why three services are used instead of one backend
- How a user message moves through the system
- How embeddings are used for memory retrieval
- How model switching works
- What token budgeting means
- How prompt compression reduces input cost
- How memory ranking balances relevance and token cost
- How request-level analytics are collected
- How authentication protects user-specific memories
- How MongoDB stores conversations and memory documents

## Main Technical Vocabulary

Use these terms naturally:

- token-aware prompt assembly
- context-window optimization
- multi-model inference orchestration
- hybrid local/cloud LLM workflow
- embedding-based memory retrieval
- semantic similarity search
- relevance-per-token ranking
- conversation summarization
- memory pruning
- prompt compression
- dynamic context pruning
- LLM observability
- cost-aware AI pipeline
- per-request token telemetry

## How To Use These Notes

Use the notes in three passes:

1. First pass: read files `01` to `09` to understand the project story.
2. Second pass: read files `10` to `18` slowly and connect each topic to code files.
3. Final pass: use `09-interview-qa-cheatsheet.md` and `17-resume-bullet-defense-notes.md` as mock interview material.

Do not memorize sentences word-for-word. Understand the flow and explain it in your own words. If an interviewer asks a deep question, answer using this pattern:

```text
Problem -> Design choice -> Implementation -> Tradeoff -> Possible improvement
```

Example:

```text
Problem: Sending all chat history is expensive and noisy.
Design choice: Rank and prune context before model inference.
Implementation: Score memories by similarity, importance, recency, and token cost.
Tradeoff: Aggressive pruning can lose useful context.
Improvement: Add evaluation comparing optimized and unoptimized responses.
```
