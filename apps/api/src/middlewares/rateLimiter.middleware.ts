// Rate limiting — a lenient global limiter plus stricter limiters on
// authentication and OTP endpoints, which are the highest-value brute-force
// targets. In-memory store by default; swap to rate-limit-redis in
// multi-instance production deployments so limits are shared across nodes.
import rateLimit from 'express-rate-limit';

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.', code: 'RATE_LIMITED' },
});

export const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.', code: 'RATE_LIMITED' },
});

// For unauthenticated public form submissions (newsletter signup, contact
// form) — tighter than the global limiter to blunt spam/abuse, looser than
// the auth limiters since these aren't credential-guessing targets.
export const publicLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.', code: 'RATE_LIMITED' },
});
