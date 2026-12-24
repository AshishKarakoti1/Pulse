import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";

export const securityHeaders = helmet();

export const corsOptions = cors({
  origin: [process.env.CLIENT_URL].filter(Boolean),
  credentials: true,
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  message: {
    success: false,
    code: "TOO_MANY_REQUESTS",
    message: "Too many requests. Please try again later.",
  },
});