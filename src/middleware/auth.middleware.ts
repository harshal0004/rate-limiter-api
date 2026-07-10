import type { Request, Response, NextFunction } from "express";
import { CLIENTS } from "../config/clients.js";
import type { ClientId } from "../types/client.js";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    return res.status(401).json({
      error: "Authorization header missing",
    });
  }

  const parts = authHeader.trim().split(/\s+/);

  if (parts.length !== 2) {
    return res.status(401).json({
        error: "Invalid authorization header",
    });
  }

  const [scheme, clientId] = parts;

  if (scheme !== "Bearer" || !clientId) {
    return res.status(401).json({
      error: "Invalid authorization header",
    });
  }

  if (!(clientId in CLIENTS)) {
    return res.status(401).json({
      error: "Unknown client",
    });
  }

  req.clientId = clientId as ClientId;

  next();
}