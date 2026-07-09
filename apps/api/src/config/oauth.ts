// Third-party identity verification. Both flows take a token minted by the
// provider's client-side SDK and verify it server-side — the backend never
// handles the OAuth redirect dance itself, keeping the API stateless.
import { OAuth2Client } from 'google-auth-library';
import { env } from './env';
import { AppError } from '../utils/appError';

const googleClient = new OAuth2Client(env.google.clientId);

export interface OAuthProfile {
  providerId: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

export async function verifyGoogleIdToken(idToken: string): Promise<OAuthProfile> {
  if (!env.google.clientId) {
    throw new AppError('Google login is not configured', 500, 'GOOGLE_NOT_CONFIGURED');
  }
  const ticket = await googleClient.verifyIdToken({ idToken, audience: env.google.clientId });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email) {
    throw new AppError('Invalid Google token', 401, 'INVALID_GOOGLE_TOKEN');
  }
  return {
    providerId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name ?? payload.email,
    emailVerified: payload.email_verified ?? false,
  };
}

export async function verifyFacebookAccessToken(accessToken: string): Promise<OAuthProfile> {
  if (!env.facebook.appId) {
    throw new AppError('Facebook login is not configured', 500, 'FACEBOOK_NOT_CONFIGURED');
  }
  const url = `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new AppError('Invalid Facebook token', 401, 'INVALID_FACEBOOK_TOKEN');
  }
  const data = (await response.json()) as { id: string; name: string; email?: string };
  if (!data.email) {
    throw new AppError('Facebook account has no email on file', 422, 'FACEBOOK_NO_EMAIL');
  }
  return {
    providerId: data.id,
    email: data.email.toLowerCase(),
    name: data.name,
    emailVerified: true,
  };
}
