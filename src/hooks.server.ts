import type { Handle } from '@sveltejs/kit/hooks';
import { redirect } from '@sveltejs/kit';
import { CLIMATE_ORIGIN, FORMER_HOST, subdomainPath } from '#lib/climate-site.ts';

export const handle: Handle = async ({ event, resolve }) => {
	// The climate pages moved from interactive to their own subdomain: send readers (and search
	// engines) there for good. Page loads only (GET/HEAD); form posts and embeds stay where they
	// are, so a tab left open and the iframes on thenewhumanitarian.org keep working.
	const { url, request } = event;
	if (
		url.hostname === FORMER_HOST &&
		(request.method === 'GET' || request.method === 'HEAD') &&
		(url.pathname === '/climate' || url.pathname.startsWith('/climate/')) &&
		!url.pathname.startsWith('/climate/embed/')
	) {
		// The landing page's old address goes straight to its new one.
		const path = url.pathname.replace(/^\/climate\/landing\/?$/, '/climate');
		redirect(301, `${CLIMATE_ORIGIN}${subdomainPath(path)}${url.search}`, {
			external: [CLIMATE_ORIGIN]
		});
	}

	const response = await resolve(event);

	// If a 404 occurs and the path ends with a slash, try fetching an `index.html`
	if (response.status === 404 && event.url.pathname.endsWith('/')) {
		try {
			// Use `event.fetch()` to properly fetch static files
			const staticPath = event.url.pathname + 'index.html';
			const fallbackResponse = await event.fetch(staticPath);

			if (fallbackResponse.ok) {
				return new Response(await fallbackResponse.text(), {
					headers: { 'Content-Type': 'text/html' }
				});
			}
		} catch (err) {
			console.error('Error fetching static file:', err);
		}
	}

	return response;
};
