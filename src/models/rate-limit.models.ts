export interface SlidingWindowLogState {
  timestamps: number[];
}

export interface TokenBucketState {
  tokens: number;
  lastRefill: number;
}