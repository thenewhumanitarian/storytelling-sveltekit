import type { Reroute } from '@sveltejs/kit';
import { isClimateHost, routePath } from '$lib/climate-site';

/**
 * climate.thenewhumanitarian.org serves the /climate pages at clean addresses ("/", "/wall",
 * "/admin"). Runs on the server and in the browser, so links between pages stay client-side.
 * The address bar keeps the clean address; only the route that renders it changes.
 */
export const reroute: Reroute = ({ url }) => {
	if (!isClimateHost(url.hostname)) return;
	return routePath(url.pathname);
};
