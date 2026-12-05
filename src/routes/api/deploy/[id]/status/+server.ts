import { error, json } from '@sveltejs/kit';
import {
	TNH_DEPLOYMENT_READ_TOKEN,
	VERCEL_PROJECT_ID,
	VERCEL_TEAM_ID,
	VERCEL_TOKEN
} from '$app/env/private';
import { deploymentSession } from '#lib/server/deployment-auth.ts';
import { readDeploymentStatus } from '#lib/server/deployment-status.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, cookies, url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	if (!deploymentSession.valid(cookies, url.origin)) error(403, 'Unauthorized');

	return json(
		await readDeploymentStatus(
			params.id,
			{
				token: TNH_DEPLOYMENT_READ_TOKEN || VERCEL_TOKEN,
				teamId: VERCEL_TEAM_ID,
				projectId: VERCEL_PROJECT_ID
			},
			fetch
		)
	);
};
