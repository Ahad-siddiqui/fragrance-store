// auth service — business logic for the Auth module: registration, email +
// OTP verification, login/logout, refresh-token rotation, remember-me,
// forgot/reset password, and Google/Facebook sign-in. Controllers depend
// only on this module; it is the single place session/token logic lives.
import { authRepository } from './auth.repository';
import { env } from '../../config/env';
import { AppError } from '../../utils/appError';
import {
  signAccessToken,
  signRefreshToken,
  verifyToken,
  generateRandomToken,
  hashToken,
  generateOtp,
  msFromDuration,
  type RefreshTokenPayload,
} from '../../utils/tokens';
import { sendMail } from '../../config/mailer';
import {
  verificationEmailTemplate,
  otpEmailTemplate,
  passwordResetEmailTemplate,
  welcomeEmailTemplate,
} from '../../emails/templates';
import { verifyGoogleIdToken, verifyFacebookAccessToken, type OAuthProfile } from '../../config/oauth';
import type { IUser } from '../../models';
import type {
  RegisterInput,
  LoginInput,
  VerifyEmailInput,
  VerifyOtpInput,
  ResendOtpInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  GoogleAuthInput,
  FacebookAuthInput,
} from './auth.validation';

interface RequestMeta {
  userAgent?: string;
  ip?: string;
}

function sanitizeUser(user: IUser) {
  return {
    id: user.id as string,
    name: user.name,
    email: user.email,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
  };
}

async function issueTokenPair(user: IUser, rememberMe: boolean, meta: RequestMeta) {
  const accessToken = signAccessToken(
    { sub: user.id as string, email: user.email, role: user.role },
    env.jwt.accessSecret,
    env.jwt.accessExpiry,
  );

  const refreshExpiry = rememberMe ? env.jwt.refreshExpiryRememberMe : env.jwt.refreshExpiryDefault;
  const { token: refreshToken } = signRefreshToken(
    { sub: user.id as string, role: user.role },
    env.jwt.refreshSecret,
    refreshExpiry,
  );

  const maxAgeMs = msFromDuration(refreshExpiry);

  await authRepository.createRefreshToken({
    user: user.id as string,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + maxAgeMs),
    rememberMe,
    userAgent: meta.userAgent,
    ip: meta.ip,
  });

  return { accessToken, refreshToken, refreshTokenMaxAgeMs: maxAgeMs };
}

async function findOrCreateOAuthUser(providerKey: 'googleId' | 'facebookId', profile: OAuthProfile) {
  const byProvider =
    providerKey === 'googleId'
      ? await authRepository.findByGoogleId(profile.providerId)
      : await authRepository.findByFacebookId(profile.providerId);
  if (byProvider) return byProvider;

  const byEmail = await authRepository.findByEmail(profile.email);
  if (byEmail) {
    (byEmail as unknown as Record<string, string>)[providerKey] = profile.providerId;
    if (profile.emailVerified) byEmail.isEmailVerified = true;
    await authRepository.save(byEmail);
    return byEmail;
  }

  return authRepository.create({
    name: profile.name,
    email: profile.email,
    role: 'customer',
    isEmailVerified: profile.emailVerified,
    [providerKey]: profile.providerId,
  } as Partial<IUser>);
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError('An account with this email already exists', 409, 'EMAIL_IN_USE');
    }

    const otp = generateOtp();
    const verificationToken = generateRandomToken();

    const user = await authRepository.create({
      name: input.name,
      email: input.email,
      password: input.password,
      role: 'customer',
      isEmailVerified: false,
      otpHash: hashToken(otp),
      otpExpires: new Date(Date.now() + env.otpExpiryMinutes * 60 * 1000),
      otpPurpose: 'email_verification',
      emailVerificationTokenHash: hashToken(verificationToken),
      emailVerificationExpires: new Date(Date.now() + env.emailVerificationExpiryHours * 60 * 60 * 1000),
    });

    const verifyUrl = `${env.clientBaseUrl}/verify-email?email=${encodeURIComponent(user.email)}&token=${verificationToken}`;
    await sendMail(user.email, 'Verify your email', verificationEmailTemplate(user.name, verifyUrl, otp));

    return { email: user.email };
  },

  async verifyEmailByToken(input: VerifyEmailInput, meta: RequestMeta) {
    const user = await authRepository.findByEmail(input.email, true);
    if (!user?.emailVerificationTokenHash || !user.emailVerificationExpires) {
      throw new AppError('Invalid or expired verification link', 400, 'INVALID_VERIFICATION');
    }
    if (user.emailVerificationExpires.getTime() < Date.now()) {
      throw new AppError('Verification link has expired', 400, 'VERIFICATION_EXPIRED');
    }
    if (hashToken(input.token) !== user.emailVerificationTokenHash) {
      throw new AppError('Invalid or expired verification link', 400, 'INVALID_VERIFICATION');
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpires = undefined;
    user.otpHash = undefined;
    user.otpExpires = undefined;
    user.otpPurpose = undefined;
    user.lastLoginAt = new Date();
    await authRepository.save(user);
    await sendMail(user.email, 'Welcome to Maison', welcomeEmailTemplate(user.name));

    const tokens = await issueTokenPair(user, false, meta);
    return { user: sanitizeUser(user), ...tokens };
  },

  async verifyOtp(input: VerifyOtpInput, meta: RequestMeta) {
    const user = await authRepository.findByEmail(input.email, true);
    if (!user?.otpHash || !user.otpExpires) {
      throw new AppError('Invalid or expired code', 400, 'INVALID_OTP');
    }
    if (user.otpExpires.getTime() < Date.now()) {
      throw new AppError('Code has expired', 400, 'OTP_EXPIRED');
    }
    if (hashToken(input.otp) !== user.otpHash) {
      throw new AppError('Incorrect code', 400, 'INVALID_OTP');
    }

    user.isEmailVerified = true;
    user.otpHash = undefined;
    user.otpExpires = undefined;
    user.otpPurpose = undefined;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpires = undefined;
    user.lastLoginAt = new Date();
    await authRepository.save(user);
    await sendMail(user.email, 'Welcome to Maison', welcomeEmailTemplate(user.name));

    const tokens = await issueTokenPair(user, false, meta);
    return { user: sanitizeUser(user), ...tokens };
  },

  async resendOtp(input: ResendOtpInput) {
    const genericResult = { message: 'If an account exists and is unverified, a new code has been sent.' };
    const user = await authRepository.findByEmail(input.email);
    if (!user || user.isEmailVerified) {
      return genericResult;
    }

    const otp = generateOtp();
    user.otpHash = hashToken(otp);
    user.otpExpires = new Date(Date.now() + env.otpExpiryMinutes * 60 * 1000);
    user.otpPurpose = 'email_verification';
    await authRepository.save(user);
    await sendMail(user.email, 'Your verification code', otpEmailTemplate(user.name, otp));

    return genericResult;
  },

  async login(input: LoginInput, meta: RequestMeta) {
    const user = await authRepository.findByEmailWithPassword(input.email);
    if (!user || !user.password) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isValid = await user.comparePassword(input.password);
    if (!isValid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    if (user.status !== 'active') {
      throw new AppError('This account has been disabled. Contact support.', 403, 'ACCOUNT_DISABLED');
    }

    if (!user.isEmailVerified) {
      throw new AppError('Please verify your email before logging in', 403, 'EMAIL_NOT_VERIFIED');
    }

    user.lastLoginAt = new Date();
    await authRepository.save(user);

    const tokens = await issueTokenPair(user, input.rememberMe, meta);
    return { user: sanitizeUser(user), ...tokens };
  },

  async refresh(rawRefreshToken: string | undefined, meta: RequestMeta) {
    if (!rawRefreshToken) {
      throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    }

    let payload: RefreshTokenPayload;
    try {
      payload = verifyToken<RefreshTokenPayload>(rawRefreshToken, env.jwt.refreshSecret);
    } catch {
      throw new AppError('Session expired, please log in again', 401, 'INVALID_REFRESH_TOKEN');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const stored = await authRepository.findActiveRefreshToken(tokenHash);

    if (!stored) {
      // Presented token isn't an active, known token — either it expired/was
      // revoked, or this is a replay of an already-rotated token, which
      // signals possible theft. Revoke every session for this user.
      await authRepository.revokeAllUserRefreshTokens(payload.sub);
      throw new AppError('Session expired, please log in again', 401, 'REFRESH_TOKEN_REUSED');
    }

    const user = await authRepository.findById(payload.sub);
    if (!user || user.status !== 'active') {
      throw new AppError('Session expired, please log in again', 401, 'INVALID_REFRESH_TOKEN');
    }

    await authRepository.revokeRefreshToken(tokenHash);
    const tokens = await issueTokenPair(user, stored.rememberMe, meta);
    return { user: sanitizeUser(user), ...tokens };
  },

  async logout(rawRefreshToken: string | undefined) {
    if (!rawRefreshToken) return;
    await authRepository.revokeRefreshToken(hashToken(rawRefreshToken));
  },

  async forgotPassword(input: ForgotPasswordInput) {
    const genericResult = { message: 'If an account with that email exists, a reset link has been sent.' };
    const user = await authRepository.findByEmail(input.email);
    if (!user) return genericResult;

    const resetToken = generateRandomToken();
    user.passwordResetTokenHash = hashToken(resetToken);
    user.passwordResetExpires = new Date(Date.now() + env.passwordResetExpiryMinutes * 60 * 1000);
    await authRepository.save(user);

    const resetUrl = `${env.clientBaseUrl}/reset-password?email=${encodeURIComponent(user.email)}&token=${resetToken}`;
    await sendMail(user.email, 'Reset your password', passwordResetEmailTemplate(user.name, resetUrl));

    return genericResult;
  },

  async resetPassword(input: ResetPasswordInput) {
    const user = await authRepository.findByEmail(input.email, true);
    if (!user?.passwordResetTokenHash || !user.passwordResetExpires) {
      throw new AppError('Invalid or expired reset link', 400, 'INVALID_RESET_TOKEN');
    }
    if (user.passwordResetExpires.getTime() < Date.now()) {
      throw new AppError('Reset link has expired', 400, 'RESET_TOKEN_EXPIRED');
    }
    if (hashToken(input.token) !== user.passwordResetTokenHash) {
      throw new AppError('Invalid or expired reset link', 400, 'INVALID_RESET_TOKEN');
    }

    user.password = input.password;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await authRepository.save(user);

    // Force re-authentication on every device after a password change.
    await authRepository.revokeAllUserRefreshTokens(user.id as string);

    return { message: 'Password reset successfully. Please log in.' };
  },

  async googleLogin(input: GoogleAuthInput, meta: RequestMeta) {
    const profile = await verifyGoogleIdToken(input.idToken);
    const user = await findOrCreateOAuthUser('googleId', profile);
    const tokens = await issueTokenPair(user, false, meta);
    return { user: sanitizeUser(user), ...tokens };
  },

  async facebookLogin(input: FacebookAuthInput, meta: RequestMeta) {
    const profile = await verifyFacebookAccessToken(input.accessToken);
    const user = await findOrCreateOAuthUser('facebookId', profile);
    const tokens = await issueTokenPair(user, false, meta);
    return { user: sanitizeUser(user), ...tokens };
  },

  async getMe(userId: string) {
    const user = await authRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    return sanitizeUser(user);
  },
};
