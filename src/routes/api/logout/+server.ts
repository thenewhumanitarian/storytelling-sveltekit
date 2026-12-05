import { deploymentSession } from '#lib/server/deployment-auth.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ cookies }) => {
	deploymentSession.logout(cookies);
	return new Response(null, {
		status: 302,
		headers: { location: '/login', 'cache-control': 'private, no-store' }
	});
};
