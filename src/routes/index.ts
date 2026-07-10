import { Router } from "express";

import { authMiddleware } from "../middleware/auth.middleware.js";
import { createRateLimiterMiddleware } from "../middleware/rate-limiter.middleware.js";
import { fooRateLimiter, barRateLimiter,} from "../config/rate-limiters.js";

const router = Router();

router.get(
  "/foo",
  authMiddleware,
  createRateLimiterMiddleware(fooRateLimiter),
  (req, res) => {
    res.status(200).json({
      success: true,
    });
  }
);

router.get(
  "/bar",
  authMiddleware,
  createRateLimiterMiddleware(barRateLimiter),
  (req, res) => {
    res.status(200).json({
      success: true,
    });
  }
);

export default router;