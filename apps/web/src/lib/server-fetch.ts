// Server-side fetch helper for public storefront data (catalog, homepage,
// CMS/blog). Used directly inside Server Components (page.tsx) so
// listing/detail pages are rendered on the server for SEO and can be cached
// with Next.js's fetch-level ISR (`next: { revalidate }`), instead of
// round-tripping through client-side TanStack Query for the initial paint.
import type { ApiResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

interface ServerFetchOptions {
  params?: Record<string, string | number | boolean | undefined>;
  revalidate?: number | false;
}

export async function serverGet<T>(path: string, options: ServerFetchOptions = {}): Promise<ApiResponse<T>> {
  const url = new URL(`${API_URL}${path}`);
  Object.entries(options.params ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      next: { revalidate: options.revalidate ?? 60 },
    });
  } catch (error) {
    // A rejected fetch() here means the request never reached the server at
    // all (connection refused/reset, DNS failure, timeout) — as opposed to
    // the API responding with a non-2xx status, which is handled below.
    // The default "fetch failed" message gives no indication of *why*, so
    // surface the target URL and the likely cause to make this diagnosable
    // without having to add a debugger.
    const cause = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Could not reach API at ${url.toString()} — is the backend running and reachable at ${API_URL}? (${cause})`,
      { cause: error },
    );
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw Object.assign(new Error('Not found'), { status: 404 });
    }
    throw new Error(`Request to ${path} failed with status ${response.status}`);
  }

  return response.json() as Promise<ApiResponse<T>>;
}
