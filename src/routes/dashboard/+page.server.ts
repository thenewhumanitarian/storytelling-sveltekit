import { redirect } from '@sveltejs/kit';
import { deploymentSession } from '#lib/server/deployment-auth.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies, url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	if (!deploymentSession.valid(cookies, url.origin)) redirect(303, '/login');
};
