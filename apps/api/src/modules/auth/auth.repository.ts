// auth repository — Mongoose queries for the Auth module. Services never
// import models directly; this is the only file that talks to User/RefreshToken.
import { User, RefreshToken, type IUser } from '../../models';

export const authRepository = {
  findByEmail(email: string, withSecrets = false) {
    const query = User.findOne({ email });
    return withSecrets
      ? query.select('+password +otpHash +otpExpires +otpPurpose +emailVerificationTokenHash +emailVerificationExpires +passwordResetTokenHash +passwordResetExpires')
      : query;
  },

  findByEmailWithPassword(email: string) {
    return User.findOne({ email }).select('+password');
  },

  findById(id: string) {
    return User.findById(id);
  },

  findByGoogleId(googleId: string) {
    return User.findOne({ googleId }).select('+googleId');
  },

  findByFacebookId(facebookId: string) {
    return User.findOne({ facebookId }).select('+facebookId');
  },

  create(data: Partial<IUser>) {
    return User.create(data);
  },

  save(user: IUser) {
    return user.save();
  },

  createRefreshToken(data: {
    user: string;
    tokenHash: string;
    expiresAt: Date;
    rememberMe: boolean;
    userAgent?: string;
    ip?: string;
  }) {
    return RefreshToken.create(data);
  },

  findActiveRefreshToken(tokenHash: string) {
    return RefreshToken.findOne({ tokenHash, status: 'active' });
  },

  revokeRefreshToken(tokenHash: string) {
    return RefreshToken.updateOne({ tokenHash }, { status: 'revoked' });
  },

  revokeAllUserRefreshTokens(userId: string) {
    return RefreshToken.updateMany({ user: userId, status: 'active' }, { status: 'revoked' });
  },
};
