import { rateLimit } from "express-rate-limit";
import { StatusCodes } from "http-status-codes";

import { errorRes } from "../utils/response.util.js";

const TEN_MINUTES = 10 * 60 * 1000;

const createLimiter = ({ windowMs, limit, message }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, res) => {
      errorRes({ res, status: StatusCodes.TOO_MANY_REQUESTS, message });
    },
  });

export const globalLimiter = createLimiter({
  windowMs: TEN_MINUTES,
  limit: 100,
  message: "Too many requests, please try again later.",
});

export const authLimiter = createLimiter({
  windowMs: TEN_MINUTES,
  limit: 10,
  message: "Too many attempts, please try again in 10 minutes.",
});
