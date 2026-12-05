import { error, json } from '@sveltejs/kit';
import { deploymentSession } from '#lib/server/deployment-auth.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, cookies, url }) => {
	const body = await request.json();
	if (!deploymentSession.login(cookies, url.origin, body?.username, body?.password)) {
		error(401, 'Invalid credentials');
	}
	return json({ success: true }, { headers: { 'cache-control': 'private, no-store' } });
};
