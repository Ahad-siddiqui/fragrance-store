// Small helper for building a new query string from the current one plus a
// patch of changes (undefined/empty values delete the key). Used by every
// URL-driven filter/sort/pagination control on the storefront listing pages
// so filter state always lives in the URL, never client component state.
export function withParams(current: URLSearchParams, patch: Record<string, string | number | undefined>): string {
  const next = new URLSearchParams(current.toString());
  Object.entries(patch).forEach(([key, value]) => {
    if (value === undefined || value === '') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
  });
  // Any filter/sort change resets pagination back to page 1, unless page
  // itself is the field being changed.
  if (!('page' in patch)) next.delete('page');
  const query = next.toString();
  return query ? `?${query}` : '';
}
