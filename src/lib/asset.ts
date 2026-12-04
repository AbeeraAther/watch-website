/** Prefixes a /public path with the site's base path (e.g. /watch-website on GitHub Pages). */
export function asset(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
