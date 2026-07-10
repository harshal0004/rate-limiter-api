import type { Request,Response, NextFunction } from "express";
import type { RateLimiter } from "../rate-limiters/rate-limiter.interface.js";

export function createRateLimiterMiddleware(
    rateLimiter: RateLimiter
){
    return(req: Request, res: Response, next:NextFunction)=>{

        const clientId = req.clientId;

        const allowed = rateLimiter.allow(clientId);

        if(!allowed){
            return res.status(429).json({
                error:"rate limit exceeded",
            });
        }

        next();
    };
}