// Centralized, validated environment configuration. All process.env access
// in the codebase should go through this module, not process.env directly.
import { z } from 'zod';

const isProduction = process.env.NODE_ENV === 'production';

// In production, secrets must be explicitly set — no silent fallback to
// insecure development defaults.
const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.string().default('5000'),
  API_BASE_URL: z.string().default('http://localhost:5000'),
  CLIENT_BASE_URL: z.string().default('http://localhost:3000'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  JWT_ACCESS_SECRET: isProduction ? z.string().min(32) : z.string().default('dev-access-secret-change-me'),
  JWT_REFRESH_SECRET: isProduction ? z.string().min(32) : z.string().default('dev-refresh-secret-change-me'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY_DEFAULT: z.string().default('1d'),
  JWT_REFRESH_EXPIRY_REMEMBER_ME: z.string().default('30d'),
  COOKIE_SECRET: isProduction ? z.string().min(16) : z.string().default('dev-cookie-secret'),
  OTP_EXPIRY_MINUTES: z.string().default('10'),
  EMAIL_VERIFICATION_EXPIRY_HOURS: z.string().default('24'),
  PASSWORD_RESET_EXPIRY_MINUTES: z.string().default('30'),
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.string().default('587'),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  EMAIL_FROM: z.string().default('Maison <no-reply@maison.com>'),
  GOOGLE_CLIENT_ID: z.string().default(''),
  FACEBOOK_APP_ID: z.string().default(''),
  FACEBOOK_APP_SECRET: z.string().default(''),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.string().default('info'),
  STRIPE_SECRET_KEY: z.string().default(''),
  STRIPE_WEBHOOK_SECRET: z.string().default(''),
  STRIPE_CURRENCY: z.string().default('usd'),
  PAYPAL_CLIENT_ID: z.string().default(''),
  PAYPAL_CLIENT_SECRET: z.string().default(''),
  PAYPAL_MODE: z.enum(['sandbox', 'live']).default('sandbox'),
  EASYPAISA_STORE_ID: z.string().default(''),
  EASYPAISA_HASH_KEY: z.string().default(''),
  EASYPAISA_BASE_URL: z.string().default('https://easypay.easypaisa.com.pk'),
  JAZZCASH_MERCHANT_ID: z.string().default(''),
  JAZZCASH_PASSWORD: z.string().default(''),
  JAZZCASH_INTEGRITY_SALT: z.string().default(''),
  JAZZCASH_BASE_URL: z.string().default('https://sandbox.jazzcash.com.pk'),
  FREE_SHIPPING_THRESHOLD: z.string().default('150'),
  FLAT_SHIPPING_RATE: z.string().default('10'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration');
}

const raw = parsed.data;

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction,
  port: Number(raw.PORT),
  apiBaseUrl: raw.API_BASE_URL,
  clientBaseUrl: raw.CLIENT_BASE_URL,
  mongodbUri: raw.MONGODB_URI,
  redisUrl: raw.REDIS_URL,
  jwt: {
    accessSecret: raw.JWT_ACCESS_SECRET,
    refreshSecret: raw.JWT_REFRESH_SECRET,
    accessExpiry: raw.JWT_ACCESS_EXPIRY,
    refreshExpiryDefault: raw.JWT_REFRESH_EXPIRY_DEFAULT,
    refreshExpiryRememberMe: raw.JWT_REFRESH_EXPIRY_REMEMBER_ME,
  },
  cookieSecret: raw.COOKIE_SECRET,
  otpExpiryMinutes: Number(raw.OTP_EXPIRY_MINUTES),
  emailVerificationExpiryHours: Number(raw.EMAIL_VERIFICATION_EXPIRY_HOURS),
  passwordResetExpiryMinutes: Number(raw.PASSWORD_RESET_EXPIRY_MINUTES),
  smtp: {
    host: raw.SMTP_HOST,
    port: Number(raw.SMTP_PORT),
    user: raw.SMTP_USER,
    pass: raw.SMTP_PASS,
    from: raw.EMAIL_FROM,
  },
  google: { clientId: raw.GOOGLE_CLIENT_ID },
  facebook: { appId: raw.FACEBOOK_APP_ID, appSecret: raw.FACEBOOK_APP_SECRET },
  allowedOrigins: raw.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()),
  logLevel: raw.LOG_LEVEL,
  stripe: {
    secretKey: raw.STRIPE_SECRET_KEY,
    webhookSecret: raw.STRIPE_WEBHOOK_SECRET,
    currency: raw.STRIPE_CURRENCY,
  },
  paypal: {
    clientId: raw.PAYPAL_CLIENT_ID,
    clientSecret: raw.PAYPAL_CLIENT_SECRET,
    mode: raw.PAYPAL_MODE,
  },
  easypaisa: {
    storeId: raw.EASYPAISA_STORE_ID,
    hashKey: raw.EASYPAISA_HASH_KEY,
    baseUrl: raw.EASYPAISA_BASE_URL,
  },
  jazzcash: {
    merchantId: raw.JAZZCASH_MERCHANT_ID,
    password: raw.JAZZCASH_PASSWORD,
    integritySalt: raw.JAZZCASH_INTEGRITY_SALT,
    baseUrl: raw.JAZZCASH_BASE_URL,
  },
  checkout: {
    freeShippingThreshold: Number(raw.FREE_SHIPPING_THRESHOLD),
    flatShippingRate: Number(raw.FLAT_SHIPPING_RATE),
  },
};
