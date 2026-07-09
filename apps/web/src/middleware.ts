import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Route protection for /admin and /account.
//
// The real refresh-token cookie is httpOnly and set on the API's own
// domain (cross-site in production — Vercel frontend, Railway/VPS API), so
// this Next.js middleware can never read it. Instead it checks a lightweight
// "session hint" cookie the frontend sets on its own domain right after a
// successful login/refresh (see store/auth.store.ts) — value is the user's
// role, so this single cookie covers both "is logged in" and "is admin".
// This is a UX convenience only: every API request is still independently
// authorized server-side via the Bearer access token, so a forged or stale
// hint cookie cannot grant real access.
const SESSION_HINT_COOKIE = 'session_hint';
const ADMIN_ROLES = ['super_admin', 'admin', 'manager'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hint = request.cookies.get(SESSION_HINT_COOKIE)?.value;

  if (!hint) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith('/admin') && !ADMIN_ROLES.includes(hint)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/account/:path*', '/checkout/:path*'],
};
