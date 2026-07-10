import type { Storage } from "../storage/storage.interface.js";
import type { SlidingWindowLogState } from "../models/rate-limit.models.js";
import type { RateLimiter } from "./rate-limiter.interface.js";

export interface SlidingWindowLogConfig {
    limit: number;
    windowMs: number;
}

export class SlidingWindowLogRateLimiter implements RateLimiter {
    constructor(
        private storage : Storage<SlidingWindowLogState>,
        private getConfig : (clientId: string) => SlidingWindowLogConfig
    ){}

    allow(clientId :string):boolean{

        const { limit, windowMs } = this.getConfig(clientId);

        const now = Date.now();

        const state : SlidingWindowLogState = this.storage.get(clientId)??{
            timestamps: [],
        };

        state.timestamps = state.timestamps.filter(
            (timestamp)=>timestamp > now - windowMs
        );

        if(state.timestamps.length >= limit){
            return false;
        }

        state.timestamps.push(now);

        this.storage.set(clientId, state);


        return true;
    }
}