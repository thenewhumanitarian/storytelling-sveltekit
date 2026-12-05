import { error } from '@sveltejs/kit';

type VercelAccess = { token?: string; teamId?: string; projectId?: string };

export async function readDeploymentStatus(
	id: string,
	access: VercelAccess,
	request: typeof fetch
) {
	if (!/^[a-zA-Z0-9_-]+$/.test(id)) error(400, 'Invalid deployment ID.');
	if (!access.token || !access.teamId || !access.projectId) {
		error(503, 'Vercel deployment lookup is not configured.');
	}

	const endpoint = new URL(`https://api.vercel.com/v13/deployments/${id}`);
	endpoint.searchParams.set('teamId', access.teamId);

	const response = await request(endpoint, {
		headers: { Authorization: `Bearer ${access.token}` },
		redirect: 'error',
		signal: AbortSignal.timeout(10000)
	}).catch(() => error(502, 'Vercel could not be reached.'));

	if (response.status === 401 || response.status === 403) {
		error(503, 'The dashboard credential cannot read deployments for this Vercel team.');
	}
	if (response.status === 404) error(404, 'Deployment not found.');
	if (!response.ok) error(502, 'Vercel could not return the deployment status.');

	const data = await response.json().catch(() => null);
	if (data?.id !== id || typeof data.readyState !== 'string' || typeof data.url !== 'string') {
		error(502, 'Vercel returned an incomplete deployment status.');
	}
	if ((data.projectId ?? data.project?.id) !== access.projectId)
		error(404, 'Deployment not found.');

	return { state: data.readyState, url: data.url };
}
