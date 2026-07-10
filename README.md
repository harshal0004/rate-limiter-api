# Rate Limited API

Express + TypeScript API with two endpoints, `/foo` and `/bar`, each protected by a different rate limiting algorithm.

Live: https://rate-limiter-api-da7n.onrender.com

## Auth

Every request needs a client identifying header:

```
Authorization: Bearer client-1

or 

Authorization: Bearer client-2
```

`client-1` and `client-2` are pre-configured, each with their own limits (`src/config/clients.ts`).

## Endpoints

- **`GET /foo`** - sliding window log limiter
- **`GET /bar`** - token bucket limiter

```bash
curl -H "Authorization: Bearer client-1" https://rate-limiter-api-da7n.onrender.com/foo
# 200 { "success": true }
# once the limit's hit:
# 429 { "error": "rate limit exceeded" }
```

/foo keeps a timestamp per request and counts how many fall inside the current window - accurate, but storage grows with request volume. /bar gives each client a bucket that refills at a fixed rate and costs one token per request - cheaper to store and allows short bursts, which the log approach doesn't.

## Per-client limits

```ts
"client-1": { fooLimit: 5,  fooWindowMs: 60_000, barCapacity: 5, barRefillRate: 1 }
"client-2": { fooLimit: 10, fooWindowMs: 60_000, barCapacity: 6, barRefillRate: 2 }
```

Kept different from each other on purpose, to make it obvious the limits are actually per-client and not one hardcoded value being reused. Rate limiters look this config up dynamically per request (`src/config/rate-limiters.ts`).

## Storage

Two backends behind the same `Storage<T>` interface:

- `MemoryStorage` - in-process `Map`. Fast, resets on restart.
- `SQLiteStorage` - `better-sqlite3`, writes to `rate-limiter.db`. Persists across restarts.

Switch between them with an env var, no code changes needed:

```
STORAGE_STRATEGY=memory   # or "sqlite"
```

`src/storage/storage.factory.ts` is where that decision gets made.

## Running it

```bash
npm install
```

`.env`:

```
PORT=3000
STORAGE_STRATEGY=memory
```

```bash
npm run dev          # dev, auto-restarts on file changes
npm run build && npm start   # build + run compiled JS
npm test #for testing, currently only applied on two algorithms main due to time constraint

```

## Verifying the rate limits

/foo: fire more requests than the limit in quick succession, it flips to 429 once you cross the threshold.

/bar has a time component, so a burst alone doesn't show the full picture:

## Testing with Postman

Header

Authorization: Bearer client-1

Endpoints

GET https://rate-limiter-api-da7n.onrender.com/foo

GET https://rate-limiter-api-da7n.onrender.com/bar

Send multiple requests quickly to observe HTTP 429 responses after the configured limit is exceeded. 

Note: When testing the Token Bucket rate limiter in Postman, you may not always receive a 429 Too Many Requests response because sending requests manually gives the bucket enough time to refill between requests. The current configuration in src/config/clients.ts uses barCapacity: 5 and barRefillRate: 1 for client-1, and barCapacity: 6 and barRefillRate: 2 for client-2, which allows tokens to replenish during manual testing. To verify the rate limiting behavior in Postman, you can temporarily reduce the values (for example, barCapacity: 1 and barRefillRate: 0.1). For more accurate testing with the current configuration, use the provided curl commands or an automated script to send requests rapidly.

```bash

for i in $(seq 1 6); do curl -s -o /dev/null -w "%{http_code} " -H "Authorization: Bearer client-1" https://rate-limiter-api-da7n.onrender.com/bar; done
# 200 200 200 200 200 429   <- capacity of 5

sleep 1
curl -s -w "%{http_code}\n" -H "Authorization: Bearer client-1" https://rate-limiter-api-da7n.onrender.com/bar   # 200, one token refilled
curl -s -w "%{http_code}\n" -H "Authorization: Bearer client-1" https://rate-limiter-api-da7n.onrender.com/bar   # 429, already spent it
```

## Project layout

```
src/
  routes/          # route definitions
  middleware/      # auth + rate limit middleware
  rate-limiters/   # the two algorithm implementations
  storage/         # Storage interface + memory/sqlite implementations + factory
  config/          # per-client limits, rate limiter wiring
  models/          # shared state shapes
```
