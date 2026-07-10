export interface RateLimiter {
    allow(clientId: string):boolean;
}