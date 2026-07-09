// Zustand store — lightweight in-memory session state. The access token is
// intentionally NOT persisted to localStorage/sessionStorage (reduces XSS
// blast radius); it is rehydrated on page load via a silent /auth/refresh
// call that relies on the httpOnly refresh-token cookie instead (see
// features/auth/hooks -> useAuthBootstrap).
//
// setSession/clear also sync a same-domain, non-httpOnly "session hint"
// cookie that middleware.ts reads to gate /admin and /account. The real
// refresh-token cookie lives on the API's own domain and is invisible to
// this frontend, so this hint is the only thing middleware can check —
// actual authorization is always enforced server-side via the access token.
import { create } from 'zustand';
import { setClientCookie, deleteClientCookie } from '@/lib/utils';

const SESSION_HINT_COOKIE = 'session_hint';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'manager' | 'customer';
  isEmailVerified: boolean;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isHydrated: boolean;
  setSession: (user: AuthUser, accessToken: string) => void;
  setAccessToken: (accessToken: string | null) => void;
  setHydrated: (hydrated: boolean) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isHydrated: false,
  setSession: (user, accessToken) => {
    setClientCookie(SESSION_HINT_COOKIE, user.role, 30);
    set({ user, accessToken });
  },
  setAccessToken: (accessToken) => set({ accessToken }),
  setHydrated: (isHydrated) => set({ isHydrated }),
  clear: () => {
    deleteClientCookie(SESSION_HINT_COOKIE);
    set({ user: null, accessToken: null });
  },
}));
