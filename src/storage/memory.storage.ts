import type { Storage } from "./storage.interface.js";

export class MemoryStorage<T> implements Storage<T> {

    private store = new Map<string, T>();

    get(clientId:string): T | undefined {
        return this.store.get(clientId);
    }

    set(clientId:string, value: T): void {
        this.store.set(clientId, value);
    }

    delete(clientId:string):void {
        this.store.delete(clientId);
    }

}