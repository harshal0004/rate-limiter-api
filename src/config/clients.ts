export const CLIENTS = {
    "client-1": {
        fooLimit:5,
        fooWindowMs:60_000,

        barCapacity:5,
        barRefillRate:1
    },

    "client-2": {
    fooLimit: 10,
    fooWindowMs: 60_000,

    barCapacity: 6,
    barRefillRate: 2
  }

} as const;