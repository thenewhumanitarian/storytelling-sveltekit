/*
 * "The climate cost of conflict" lives on its own subdomain, climate.thenewhumanitarian.org, served
 * by this same app. The pages stay under /climate in the code; on the subdomain they have clean
 * addresses:
 *
 *   climate.thenewhumanitarian.org/        → /climate/landing  (the project page)
 *   climate.thenewhumanitarian.org/wall    → /climate          (the live wall)
 *   climate.thenewhumanitarian.org/<path>  → /climate/<path>   (admin, embeds, the wall's endpoints)
 *
 * The reroute hook (src/hooks.ts) maps the clean addresses onto the routes; `publicPath` goes the
 * other way for links and redirects. On every other host (interactive, preview, localhost) the
 * pages keep their /climate addresses, so previews work without the subdomain.
 *
 * Local testing: http://climate.localhost:5173 acts as the subdomain (browsers resolve *.localhost
 * to this machine).
 */

export const CLIMATE_HOST = 'climate.thenewhumanitarian.org';
export const CLIMATE_ORIGIN = `https://${CLIMATE_HOST}`;

/** The production host the climate pages used to live on; its /climate addresses redirect here. */
export const FORMER_HOST = 'interactive.thenewhumanitarian.org';

export function isClimateHost(hostname: string) {
	return hostname === CLIMATE_HOST || hostname === 'climate.localhost';
}

/** Paths served the same on every host, never moved under /climate. */
const sharedPaths = new Set(['/robots.txt', '/sitemap.xml', '/favicon.ico', '/favicon.png']);

/** Subdomain address → route path. Undefined when nothing needs to change. */
export function routePath(pathname: string): string | undefined {
	if (sharedPaths.has(pathname)) return undefined;
	if (pathname === '/') return '/climate/landing';
	if (pathname === '/wall' || pathname === '/wall/') return '/climate';
	if (pathname === '/climate' || pathname.startsWith('/climate/')) return undefined;
	return `/climate${pathname}`;
}

/** Route path → the address to show on the subdomain: '/climate/landing' → '/', '/climate' → '/wall'. */
export function subdomainPath(route: string) {
	const [path, rest = ''] = route.split(/(?=[?#])/);
	if (path === '/climate/landing') return `/${rest}`;
	if (path === '/climate') return `/wall${rest}`;
	if (path.startsWith('/climate/')) return `${path.slice('/climate'.length)}${rest}`;
	return route;
}

/** The address for a climate route on the host being viewed: clean on the subdomain, as-is elsewhere. */
export function publicPath(route: string, hostname: string) {
	return isClimateHost(hostname) ? subdomainPath(route) : route;
}

/** Absolute, canonical address of a climate route: always on the subdomain. */
export function canonicalUrl(route: string) {
	return `${CLIMATE_ORIGIN}${subdomainPath(route)}`;
}

/**
 * Cookie paths: under /climate on shared hosts, so other projects on interactive never see them;
 * the whole subdomain on climate.thenewhumanitarian.org, where the addresses don't start with
 * /climate (a /climate path would never be sent with /wall or /admin).
 */
export function cookiePath(route: '/climate' | '/climate/admin', hostname: string) {
	return isClimateHost(hostname) ? '/' : route;
}
