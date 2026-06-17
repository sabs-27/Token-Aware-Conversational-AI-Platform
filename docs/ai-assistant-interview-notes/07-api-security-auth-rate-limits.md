# API Security, Auth, And Rate Limits

## Core Idea

The project uses authentication and API protections so user conversations and memories are isolated.

Security matters because conversational AI systems can store sensitive personal context.

## Current Security Features

- JWT authentication
- protected routes
- HTTP-only cookies
- password hashing
- rate limiting
- CORS configuration
- user-specific conversation access
- user-specific memory access
- health checks

## JWT Authentication

JWT means JSON Web Token.

Flow:

```text
User logs in
-> server verifies username/password
-> server creates signed JWT
-> JWT is stored in HTTP-only cookie
-> protected routes verify JWT
-> request gets user identity
```

## Why HTTP-Only Cookies?

HTTP-only cookies cannot be directly accessed by JavaScript. This reduces risk if frontend JavaScript is compromised.

Interview answer:

```text
I used HTTP-only cookies for JWT storage to reduce token exposure in browser JavaScript compared to localStorage.
```

## Protected Routes

Protected routes make sure only authenticated users can access:

- conversations
- memories
- settings
- chat endpoint

## User Data Isolation

Every conversation and memory stores a `userId`.

Queries include the authenticated user's ID:

```text
find conversations where conversation.userId == req.user.userId
```

This prevents one user from reading another user's data.

## Rate Limiting

Rate limiting protects:

- login endpoint from brute force
- chat endpoint from abuse
- memory endpoints from spam
- AI backend from excessive calls

Good interview phrase:

```text
Rate limiting is especially important in LLM systems because every request can trigger expensive model inference.
```

## Health Monitoring

Health checks verify:

- Node API is running
- MongoDB is connected
- Python AI service is reachable

Good answer:

```text
The health endpoint checks database status and Python AI service connectivity so failures can be detected quickly.
```

## Interview Questions

### How do you protect user memories?

Answer:

```text
Memories are scoped by userId, and memory routes are protected by JWT middleware. The backend only retrieves memories belonging to the authenticated user.
```

### Why rate limit chat endpoints?

Answer:

```text
Chat endpoints can trigger model inference, embeddings, and database writes. Rate limiting prevents abuse, controls cost, and protects service reliability.
```

### What would you add for production?

Answer:

```text
I would add refresh tokens, audit logging, encrypted sensitive fields, stricter CORS, secrets management, request tracing, and model abuse detection.
```

## Production Security Upgrades

- refresh token rotation
- encrypted memory storage
- audit logs
- prompt injection detection
- abuse detection
- per-user quota
- role-based access control
- centralized secrets management
- HTTPS-only cookies
- stricter validation schemas

