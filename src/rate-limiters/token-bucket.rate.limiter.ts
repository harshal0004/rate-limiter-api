import type { Storage } from "../storage/storage.interface.js";
import type { TokenBucketState } from "../models/rate-limit.models.js";
import type { RateLimiter } from "./rate-limiter.interface.js";

export interface TokenBucketConfig {
    capacity: number;
    refillRate: number;
}

export class TokenBucketRateLimiter implements RateLimiter {
    constructor(
        private storage : Storage<TokenBucketState>,
        private getConfig : (clientId: string) => TokenBucketConfig
    ){}

    allow(clientId :string):boolean{

        const { capacity, refillRate } = this.getConfig(clientId);

        const now = Date.now();

        const state:TokenBucketState = this.storage.get(clientId)?? {
            tokens:capacity,
            lastRefill:now
        }

        const elapsedSeconds = (now-state.lastRefill)/1000;

        const tokentToAdd = elapsedSeconds * refillRate;

        state.tokens = Math.min(
            capacity,
            state.tokens + tokentToAdd
        );

        state.lastRefill = now;

        if(state.tokens < 1){
            this.storage.set(clientId, state);
            return false;
        }

        state.tokens -= 1;

        this.storage.set(clientId, state);

        return true;
    }
}