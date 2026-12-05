import assert from 'node:assert/strict';
import test from 'node:test';
import { readDeploymentStatus } from '../src/lib/server/deployment-status.ts';

const id = 'dpl_existing';
const config = { token: 'read-token', teamId: 'team_tnh', projectId: 'prj_storytelling' };
const deployment = {
	id,
	projectId: config.projectId,
	readyState: 'READY',
	url: 'storytelling.example'
};

test('reads the exact deployment in the configured team and returns only dashboard fields', async () => {
	const result = await readDeploymentStatus(id, config, async (url, init) => {
		assert.equal(
			String(url),
			'https://api.vercel.com/v13/deployments/dpl_existing?teamId=team_tnh'
		);
		assert.equal(new Headers(init.headers).get('authorization'), 'Bearer read-token');
		assert.equal(init.redirect, 'error');
		return Response.json({ ...deployment, meta: { private: true } });
	});
	assert.deepEqual(result, { state: 'READY', url: deployment.url });
});

test('an upstream credential refusal is distinct from a failed deployment', async () => {
	await assert.rejects(
		readDeploymentStatus(id, config, async () => new Response(null, { status: 403 })),
		{
			status: 503,
			body: {
				status: 503,
				message: 'The dashboard credential cannot read deployments for this Vercel team.'
			}
		}
	);
});

test('a deployment from another project is treated as absent', async () => {
	await assert.rejects(
		readDeploymentStatus(id, config, async () =>
			Response.json({ ...deployment, projectId: 'prj_other' })
		),
		{ status: 404 }
	);
});

test('a missing deployment and a provider outage produce different responses', async () => {
	for (const [upstream, status] of [
		[404, 404],
		[500, 502]
	]) {
		await assert.rejects(
			readDeploymentStatus(id, config, async () => new Response(null, { status: upstream })),
			{ status }
		);
	}
});
