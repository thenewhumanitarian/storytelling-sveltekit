import type { Reroute } from '@sveltejs/kit/hooks';
import { isClimateHost, routePath } from '#lib/climate-site.ts';

/**
 * climate.thenewhumanitarian.org serves the /climate pages at clean addresses ("/", "/wall",
 * "/admin"). Runs on the server and in the browser, so links between pages stay client-side.
 * The address bar keeps the clean address; only the route that renders it changes.
 *
 * On Vercel, addresses that match no route go to a catch-all function where this server-side
 * reroute doesn't take effect, so vercel.json also rewrites the subdomain's paths to /climate/…
 * before they reach the app. Keep the two in step.
 */
export const reroute: Reroute = ({ url }) => {
	if (!isClimateHost(url.hostname)) return;
	return routePath(url.pathname);
};
