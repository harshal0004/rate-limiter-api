export interface Storage<T> {
    get(clientId: string): T | undefined;

    set(clientId: string, value: T): void;

    delete(clientId: string): void;
}