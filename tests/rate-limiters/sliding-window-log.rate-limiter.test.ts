import { SlidingWindowLogRateLimiter } from "../../src/rate-limiters/sliding-window-log.rate-limiter.js";
import { MemoryStorage } from "../../src/storage/memory.storage.js";
import type { SlidingWindowLogState } from "../../src/models/rate-limit.models.js";

describe("SlidingWindowLogRateLimiter", () => {
    const limit = 3;
    const windowMs = 1000;

    let storage: MemoryStorage<SlidingWindowLogState>;
    let limiter: SlidingWindowLogRateLimiter;

    beforeEach(() => {
        storage = new MemoryStorage<SlidingWindowLogState>();
        limiter = new SlidingWindowLogRateLimiter(storage, () => ({ limit, windowMs }));
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("allows requests up to the limit within the window", () => {
        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(true);
    });

    it("rejects requests once the limit is exceeded within the window", () => {
        limiter.allow("client-1");
        limiter.allow("client-1");
        limiter.allow("client-1");

        expect(limiter.allow("client-1")).toBe(false);
    });

    it("allows requests again once the oldest timestamps fall outside the window", () => {
        limiter.allow("client-1");
        limiter.allow("client-1");
        limiter.allow("client-1");
        expect(limiter.allow("client-1")).toBe(false);

        jest.advanceTimersByTime(windowMs + 1);

        expect(limiter.allow("client-1")).toBe(true);
    });

    it("tracks each client independently", () => {
        limiter.allow("client-1");
        limiter.allow("client-1");
        limiter.allow("client-1");
        expect(limiter.allow("client-1")).toBe(false);

        expect(limiter.allow("client-2")).toBe(true);
    });
});
