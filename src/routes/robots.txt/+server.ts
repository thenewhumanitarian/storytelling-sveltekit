import type { RequestHandler } from './$types';
import { CLIMATE_ORIGIN, isClimateHost } from '$lib/climate-site';

/**
 * robots.txt per host (it used to be a static file, which every host shared). The climate
 * subdomain points crawlers at its sitemap and away from its admin and data endpoints; every
 * other host keeps the old allow-all.
 */
export const GET: RequestHandler = ({ url }) => {
	const body = isClimateHost(url.hostname)
		? [
				'User-agent: *',
				'Allow: /',
				'Disallow: /admin',
				'Disallow: /climate/',
				'',
				`Sitemap: ${CLIMATE_ORIGIN}/sitemap.xml`
			].join('\n')
		: ['User-agent: *', 'Allow: /'].join('\n');
	return new Response(`${body}\n`, {
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'cache-control': 'public, max-age=3600'
		}
	});
};
