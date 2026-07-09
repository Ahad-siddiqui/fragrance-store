// JWT signing/verification and random token/OTP generation helpers. All
// long-lived secrets (verification tokens, reset tokens, refresh tokens)
// are hashed with SHA-256 before being persisted — only the raw value ever
// leaves the server, so a leaked database never exposes usable tokens.
import crypto from 'crypto';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export interface AccessTokenPayload extends JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export interface RefreshTokenPayload extends JwtPayload {
  sub: string;
  role: string;
  jti: string;
}

export function signAccessToken(payload: Omit<AccessTokenPayload, 'jti'>, secret: string, expiresIn: string) {
  return jwt.sign(payload, secret, { expiresIn });
}

export function signRefreshToken(
  payload: Omit<RefreshTokenPayload, 'jti'>,
  secret: string,
  expiresIn: string,
) {
  const jti = uuidv4();
  const token = jwt.sign({ ...payload, jti }, secret, { expiresIn });
  return { token, jti };
}

export function verifyToken<T extends JwtPayload>(token: string, secret: string): T {
  return jwt.verify(token, secret) as T;
}

export function decodeTokenUnsafe<T extends JwtPayload>(token: string): T | null {
  return jwt.decode(token) as T | null;
}

export function generateRandomToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export function msFromDuration(duration: string): number {
  const match = /^(\d+)(ms|s|m|h|d)$/.exec(duration);
  if (!match) return 0;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}
