import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';

const name = 'session';
const lifetime = 2 * 60 * 60;
const cookieOptions = { path: '/', httpOnly: true, sameSite: 'strict' } as const;

function digest(value: string) {
	return createHash('sha256').update(value).digest();
}

export class DeploymentSession {
	private readonly key?: Buffer;
	private readonly credentials?: Buffer;

	constructor(username?: string, password?: string, secret?: string) {
		if (username && password && secret && secret.length >= 24) {
			this.credentials = digest(JSON.stringify([username, password]));
			// Separate this key from other uses of the secret and invalidate sessions on credential rotation.
			this.key = createHmac('sha256', secret)
				.update('tnh/deployment-dashboard/session/v1\0')
				.update(this.credentials)
				.digest();
		}
	}

	private signature(origin: string, payload: string) {
		return createHmac('sha256', this.key!)
			.update(origin)
			.update('\0')
			.update(payload)
			.digest('base64url');
	}

	login(cookies: Cookies, origin: string, username: unknown, password: unknown) {
		if (
			!this.key ||
			!this.credentials ||
			typeof username !== 'string' ||
			typeof password !== 'string'
		)
			return false;
		if (!timingSafeEqual(this.credentials, digest(JSON.stringify([username, password]))))
			return false;

		const expires = Math.floor(Date.now() / 1000) + lifetime;
		const payload = `${expires}.${randomBytes(16).toString('base64url')}`;
		cookies.set(name, `${payload}.${this.signature(origin, payload)}`, {
			...cookieOptions,
			maxAge: lifetime
		});
		return true;
	}

	valid(cookies: Cookies, origin: string) {
		if (!this.key) return false;
		const match = /^(\d{10})\.([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43})$/.exec(
			cookies.get(name) ?? ''
		);
		if (!match) return false;
		const [, expires, nonce, signature] = match;
		const now = Math.floor(Date.now() / 1000);
		if (Number(expires) <= now || Number(expires) > now + lifetime) return false;
		return timingSafeEqual(
			Buffer.from(signature),
			Buffer.from(this.signature(origin, `${expires}.${nonce}`))
		);
	}

	logout(cookies: Cookies) {
		cookies.delete(name, cookieOptions);
	}
}
