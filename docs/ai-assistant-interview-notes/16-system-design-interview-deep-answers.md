# System Design Interview Deep Answers

Use this file to prepare for deeper interviewer questions.

## Question 1: Design A Token-Aware Conversational AI Assistant

Strong answer structure:

```text
I would split it into frontend, orchestration backend, AI service, and persistence. The frontend handles chat UX. The orchestration backend handles auth, conversations, memory retrieval, token budgeting, and analytics. The AI service handles generation, embeddings, and NLP enrichment. MongoDB stores users, conversations, memories, and request metrics.
```

Then explain flow:

```text
User message comes in.
Authenticate user.
Load conversation and memories.
Embed query.
Retrieve semantically similar memories.
Rank memories by similarity, importance, recency, and token cost.
Select conversation history within token budget.
Compress older history.
Call model.
Store response and analytics.
```

## Question 2: How Would You Scale This System?

Answer:

```text
I would scale the stateless Node API horizontally behind a load balancer. The Python AI service can also scale independently because it is stateless. MongoDB needs indexes on userId and updatedAt for conversations and userId/importance for memories. For large memory volume, I would move vector search to a dedicated vector database or MongoDB vector search. I would also add caching for embeddings and summaries.
```

Mention:

- horizontal scaling
- stateless services
- queue for long AI tasks
- vector database for memory retrieval
- caching embeddings
- rate limiting and quotas
- model fallback

## Question 3: How Would You Improve Retrieval Quality?

Answer:

```text
I would combine semantic similarity with metadata ranking. Instead of using only top-K vector similarity, I would score memories by similarity, importance, recency, token cost, and user preference. For higher accuracy, I would add a reranker after initial retrieval and deduplicate semantically similar memories before prompt assembly.
```

## Question 4: How Would You Handle Long Conversations?

Answer:

```text
I would keep recent turns raw, summarize older turns, and extract durable memories from important messages. The prompt would include recent context, compressed older summary, and relevant long-term memories selected by token budget.
```

Key phrase:

```text
short-term context plus long-term memory
```

## Question 5: How Would You Evaluate Prompt Compression?

Answer:

```text
I would compare baseline and optimized prompts on token count, latency, estimated cost, and response quality. Quality can be evaluated using human review, user correction rate, factual consistency, and task success. I would not optimize only for token savings because over-compression can reduce answer quality.
```

## Question 6: What Are The Main Failure Modes?

Answer:

```text
The main failure modes are irrelevant memory retrieval, over-pruning useful context, hallucinated responses, stale memories, model API failures, and user data leakage. I would mitigate them with thresholds, user-scoped queries, memory review/delete controls, fallback models, and observability.
```

Failure modes table:

| Failure | Cause | Mitigation |
|---|---|---|
| Irrelevant memory | weak similarity threshold | add threshold/reranker |
| Too much context | no budget | token budgeting |
| Missing context | aggressive pruning | preserve recent/high-importance context |
| High cost | long prompts | compression and analytics |
| Slow response | model latency | caching, routing, local model |
| Data leakage | bad auth checks | user-scoped queries and protected routes |

## Question 7: Why Use MongoDB?

Answer:

```text
MongoDB works well for flexible conversation documents and memory objects because chat messages are naturally nested and can include variable metadata like intent, sentiment, and timestamps. It also lets me model users, conversations, memories, and settings quickly.
```

Add:

```text
For very large-scale vector search, I would use a dedicated vector database or MongoDB vector search.
```

## Question 8: How Would You Add RAG?

Answer:

```text
I would add a document ingestion pipeline that chunks documents, embeds chunks, stores them in a vector index, retrieves query-relevant chunks, reranks them, compresses them, and injects them into the prompt under a token budget.
```

Connect to existing system:

```text
The existing memory retrieval pipeline already gives the foundation for RAG. Memories are like small personal documents; RAG would extend the same retrieval idea to uploaded files or knowledge bases.
```

## Question 9: How Would You Handle Prompt Injection?

Answer:

```text
I would separate system instructions from retrieved/user content, mark retrieved content as untrusted, filter suspicious instructions, and avoid allowing user-provided context to override system policy. I would also log prompt injection attempts and add validation around tool usage.
```

## Question 10: How Would You Route Between Models?

Answer:

```text
I would route based on task complexity, privacy, latency, cost, and availability. Simple or privacy-sensitive tasks can go to a local model. Reasoning-heavy tasks can go to a stronger cloud model. If a model fails, the orchestration layer can fallback to another provider.
```

## Question 11: How Would You Make This Production-Ready?

Answer:

```text
I would add structured logging, tracing, token analytics, retry/fallback policies, model timeouts, encrypted memory storage, prompt injection detection, user quotas, admin dashboards, CI/CD, and automated evaluation sets for regression testing.
```

## Question 12: How Is This Different From A Normal Chatbot?

Answer:

```text
A normal chatbot sends a message and gets a response. This system has user-specific memory, semantic retrieval, multi-model inference, context budgeting, prompt compression, and token/cost observability. The focus is not only conversation, but efficient and personalized LLM orchestration.
```

## Best 60-Second Explanation

```text
I built a conversational AI platform with a React frontend, Node.js orchestration service, MongoDB persistence, and Python AI inference service. The system supports hybrid local/cloud model workflows and embedding-based memory retrieval. The important AI engineering part is the context pipeline: before generation, the backend retrieves relevant memories, combines them with conversation history, and prepares model context. The token-aware upgrade ranks and prunes that context based on relevance, importance, recency, and token cost, then tracks token usage, latency, and estimated cost per request.
```

## Best 20-Second Explanation

```text
It is a token-aware conversational AI system that combines multi-model inference, vector memory retrieval, context pruning, prompt compression, and LLM observability to deliver personalized responses while controlling token cost and latency.
```

