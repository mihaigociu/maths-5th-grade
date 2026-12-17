/** Join the site base path with a site-relative path, keeping trailing slashes. */
export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  const root = base.endsWith('/') ? base : `${base}/`;
  const rel = path.replace(/^\/+/, '');
  const split = rel.search(/[?#]/);
  const pathname = split === -1 ? rel : rel.slice(0, split);
  const suffix = split === -1 ? '' : rel.slice(split);
  // Pages need a trailing slash (`trailingSlash: 'always'`); files must not get one
  const needsSlash = pathname !== '' && !pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathname);
  return root + pathname + (needsSlash ? '/' : '') + suffix;
}
