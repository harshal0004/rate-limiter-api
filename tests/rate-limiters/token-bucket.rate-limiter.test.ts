import { TokenBucketRateLimiter } from "../../src/rate-limiters/token-bucket.rate.limiter.js";
import { MemoryStorage } from "../../src/storage/memory.storage.js";
import type { TokenBucketState } from "../../src/models/rate-limit.models.js";

describe("TokenBucketRateLimiter", () => {
    const capacity = 3;
    const refillRate = 1; // 1 token per second

    let storage: MemoryStorage<TokenBucketState>;
    let limiter: TokenBucketRateLimiter;
    let now: number;

    beforeEach(() => {
        now = 1_000_000;
        jest.spyOn(Date, "now").mockImplementation(() => now);
        storage = new MemoryStorage<TokenBucketState>();
        limiter = new TokenBucketRateLimiter(storage, () => ({ capacity, refillRate }));
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("allows requests up to the bucket capacity", () => {
        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(true);
    });

    it("rejects requests once the bucket is empty", () => {
        limiter.allow("client-1");
        limiter.allow("client-1");
        limiter.allow("client-1");

        expect(limiter.allow("client-1")).toBe(false);
    });

    it("refills tokens over time at the configured rate", () => {
        limiter.allow("client-1");
        limiter.allow("client-1");
        limiter.allow("client-1");
        expect(limiter.allow("client-1")).toBe(false);

        now += 1000; // 1 second later -> 1 token refilled

        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(false);
    });

    it("never refills past the bucket capacity", () => {
        now += 60_000; // way more time than needed to overflow the bucket

        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(true);
        expect(limiter.allow("client-1")).toBe(false);
    });

    it("tracks each client independently", () => {
        limiter.allow("client-1");
        limiter.allow("client-1");
        limiter.allow("client-1");
        expect(limiter.allow("client-1")).toBe(false);

        expect(limiter.allow("client-2")).toBe(true);
    });
});
