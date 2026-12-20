/** Resolve a path under `public/` for any Vite `base` (/, ./, /black-rose-kit/). */
export function assetUrl(path: string): string {
  const clean = path.replace(/^\//, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
