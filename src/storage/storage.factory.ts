import { MemoryStorage } from "./memory.storage.js";
import { SQLiteStorage } from "./sqlite.storage.js";
import type { Storage } from "./storage.interface.js";

export function createStorage<T>(namespace: string): Storage<T> {
    const strategy = process.env.STORAGE_STRATEGY ?? "memory";

    switch (strategy) {
        case "sqlite":
            return new SQLiteStorage<T>(namespace);
        case "memory":
            return new MemoryStorage<T>();
        default:
            throw new Error(`Unknown STORAGE_STRATEGY: ${strategy}`);
    }
}
