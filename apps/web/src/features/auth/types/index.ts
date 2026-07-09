// Auth feature types — mirrors the sanitized user/session shape returned by the API.
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'manager' | 'customer';
  isEmailVerified: boolean;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
}
