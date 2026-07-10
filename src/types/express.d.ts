import type { ClientId } from "./client.js";

declare global {
    namespace Express {
        interface Request {
            clientId:ClientId;
        }
    }
}

export {};