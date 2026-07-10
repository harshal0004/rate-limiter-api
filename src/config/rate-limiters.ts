import { SlidingWindowLogRateLimiter } from "../rate-limiters/sliding-window-log.rate-limiter.js";
import { TokenBucketRateLimiter } from "../rate-limiters/token-bucket.rate.limiter.js";
import { CLIENTS } from "./clients.js";
import { createStorage } from "../storage/storage.factory.js";

import type { ClientId } from "../types/client.js";
import type { SlidingWindowLogState, TokenBucketState } from "../models/rate-limit.models.js";

const slidingWindowStorage = createStorage<SlidingWindowLogState>("sliding-window");
const tokenBucketStorage = createStorage<TokenBucketState>("token-bucket");

export const fooRateLimiter = new SlidingWindowLogRateLimiter(
    slidingWindowStorage,
    (clientId) => {
        const client = CLIENTS[clientId as ClientId];
        return { limit: client.fooLimit, windowMs: client.fooWindowMs };
    }
);

export const barRateLimiter = new TokenBucketRateLimiter(
    tokenBucketStorage,
    (clientId) => {
        const client = CLIENTS[clientId as ClientId];
        return { capacity: client.barCapacity, refillRate: client.barRefillRate };
    }
);