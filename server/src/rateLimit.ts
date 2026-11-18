import { rateLimit } from "express-rate-limit";

export const chatRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "You've sent quite a few messages. Please wait a minute, then try again." },
});
