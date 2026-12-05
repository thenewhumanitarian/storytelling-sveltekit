import { deploymentSession } from '#lib/server/deployment-auth.ts';
import type { RequestHandler } from './$types';
import { error, json } from '@sveltejs/kit';
import { VERCEL_TOKEN } from '$app/env/private';

export const GET: RequestHandler = async ({ params, cookies, url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	if (!deploymentSession.valid(cookies, url.origin)) error(403, 'Unauthorized');
	const { id } = params;

	const res = await fetch(`https://api.vercel.com/v6/deployments/${id}`, {
		headers: {
			Authorization: `Bearer ${VERCEL_TOKEN}`
		}
	});

	if (!res.ok) {
		console.error(await res.text());
		throw error(500, 'Failed to fetch deployment status');
	}

	const data = await res.json();

	// Use `readyState` instead of nonexistent `state`
	return json({
		state: data.readyState ?? 'unknown',
		url: data.url ?? ''
	});
};
