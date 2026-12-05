import assert from 'node:assert/strict';
import test from 'node:test';
import { randomBytes } from 'node:crypto';
import { DeploymentSession } from '../src/lib/server/deployment-session.ts';

const origin = 'https://preview.example.test';
const secret = randomBytes(32).toString('hex');

function cookieJar() {
	const values = new Map();
	return {
		get: (name) => values.get(name)?.value,
		set: (name, value, options) => values.set(name, { value, options }),
		delete: (name) => values.delete(name),
		options: (name) => values.get(name)?.options
	};
}

test('only a valid login issues a scoped, two-hour dashboard session', () => {
	const sessions = new DeploymentSession('editor', 'test-password', secret);
	const jar = cookieJar();
	assert.equal(sessions.login(jar, origin, 'editor', 'wrong'), false);
	assert.equal(sessions.valid(jar, origin), false);
	assert.equal(sessions.login(jar, origin, 'editor', 'test-password'), true);
	assert.deepEqual(jar.options('session'), {
		path: '/',
		httpOnly: true,
		sameSite: 'strict',
		maxAge: 7200
	});
	assert.equal(sessions.valid(jar, origin), true);
	assert.equal(sessions.valid(jar, 'https://another.example.test'), false);
	assert.equal(new DeploymentSession('editor', 'new-password', secret).valid(jar, origin), false);
	assert.equal(
		new DeploymentSession('editor', 'test-password', randomBytes(32).toString('hex')).valid(
			jar,
			origin
		),
		false
	);
	sessions.logout(jar);
	assert.equal(sessions.valid(jar, origin), false);
});

test('sessions reject legacy values, alterations and expired signatures', (t) => {
	t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-01T00:00:00Z') });
	const sessions = new DeploymentSession('editor', 'test-password', secret);
	const jar = cookieJar();
	jar.set('session', 'authenticated');
	assert.equal(sessions.valid(jar, origin), false);
	sessions.login(jar, origin, 'editor', 'test-password');
	const token = jar.get('session');
	jar.set('session', token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A'));
	assert.equal(sessions.valid(jar, origin), false);
	jar.set('session', token);
	t.mock.timers.tick(7200 * 1000);
	assert.equal(sessions.valid(jar, origin), false);
});

test('unconfigured credentials or signing key disable session issuance', () => {
	for (const args of [
		[undefined, 'pw', secret],
		['editor', undefined, secret],
		['editor', 'pw', undefined],
		['editor', 'pw', 'short']
	]) {
		assert.equal(new DeploymentSession(...args).login(cookieJar(), origin, 'editor', 'pw'), false);
	}
});
