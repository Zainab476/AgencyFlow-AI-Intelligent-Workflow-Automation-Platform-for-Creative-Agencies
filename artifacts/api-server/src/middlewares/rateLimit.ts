import rateLimit from "express-rate-limit";

/** Strict limiter for authentication endpoints (login, register) */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests — please try again in 15 minutes." },
  skip: () => process.env["NODE_ENV"] !== "production",
});

/** General API limiter */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests — please slow down." },
  skip: () => process.env["NODE_ENV"] !== "production",
});

/** Strict limiter for AI/generation endpoints */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "AI rate limit exceeded — please wait before trying again." },
  skip: () => process.env["NODE_ENV"] !== "production",
});
