import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { canonicalUrl, isClimateHost } from '$lib/climate-site';

/**
 * The climate subdomain's sitemap: the project page. The live wall is visitor-written and kept out
 * of search results, so it isn't listed. Other hosts have no sitemap here.
 */
export const GET: RequestHandler = ({ url }) => {
	if (!isClimateHost(url.hostname)) error(404, 'Not found');
	const pages = [{ loc: canonicalUrl('/climate/landing'), changefreq: 'weekly', priority: '1.0' }];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
	.map(
		(page) =>
			`  <url><loc>${page.loc}</loc><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`
	)
	.join('\n')}
</urlset>
`;
	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'cache-control': 'public, max-age=3600'
		}
	});
};
