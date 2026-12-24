// Scheme-relative or scheme-prefixed URLs such as https://... or mailto:...
const EXTERNAL_URL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

// Prefixes an internal absolute path with the site base path. External URLs and
// paths that already carry the base are returned unchanged.
export function withBase(path: string, base: string): string {
  if (EXTERNAL_URL.test(path)) {
    return path;
  }
  const prefix = base.replace(/\/+$/, '');
  if (path === prefix || path.startsWith(`${prefix}/`)) {
    return path;
  }
  return `${prefix}${path}`;
}

// Absolute URL of an internal path, for metadata such as og:image and canonical links.
export function absoluteUrl(site: string, base: string, path: string): string {
  if (EXTERNAL_URL.test(path)) {
    return path;
  }
  return `${site.replace(/\/+$/, '')}${withBase(path, base)}`;
}

// Thin wrapper that applies the Astro base path configured for the build.
export const href = (path: string): string => withBase(path, import.meta.env.BASE_URL);
