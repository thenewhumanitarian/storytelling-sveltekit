import { getBaseUrl } from '#lib/events/seo.ts';
import { getEventSlugs } from '#lib/events/registry.ts';
import { canonicalUrl, isClimateHost } from '#lib/climate-site.ts';
import type { RequestHandler } from './$types';

const STATIC_PATHS = [
	'/',
	'/about-us/tnh-us',
	'/events',
	'/stories/2026/03/24/india-assam-evictions-forced-displacement',
	'/stories/2025/05/22/lebanon-displacement-diaries/home'
];

function xml(urls: string[]) {
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(loc) => `  <url>
    <loc>${loc}</loc>
    <changefreq>weekly</changefreq>
  </url>`
	)
	.join('\n')}
</urlset>`;
}

/**
 * Per host: climate.thenewhumanitarian.org lists its project page (the visitor-written wall stays
 * out of search results); every other host lists interactive's pages and events.
 */
export const GET: RequestHandler = async ({ url }) => {
	const body = isClimateHost(url.hostname)
		? xml([canonicalUrl('/climate')])
		: xml(
				[...STATIC_PATHS, ...getEventSlugs().map((slug) => `/events/${slug}`)].map(
					(path) => `${getBaseUrl()}${path}`
				)
			);

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml',
			'Cache-Control': 'max-age=3600'
		}
	});
};
