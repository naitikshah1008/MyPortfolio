import { rateLimit } from "express-rate-limit";

// Limits are kept per server instance (in memory). That is enough to stop
// password guessing and form spam from a single client without extra infra.
const createLimiter = (windowMinutes, limit, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message },
  });

export const loginLimiter = createLimiter(
  15,
  10,
  "Too many login attempts. Please try again in 15 minutes."
);

export const contactLimiter = createLimiter(
  60,
  5,
  "Too many messages sent. Please try again later."
);

export const newsletterLimiter = createLimiter(
  60,
  5,
  "Too many subscription attempts. Please try again later."
);

export const viewsLimiter = createLimiter(
  60,
  60,
  "Too many requests. Please try again later."
);
