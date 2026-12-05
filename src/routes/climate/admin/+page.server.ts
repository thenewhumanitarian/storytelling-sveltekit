import { fail, redirect } from '@sveltejs/kit';
import { autoPublishEnabled } from '#lib/server/climate-ai.ts';
import { climateDataService, commentsOpen, type AdminStatus } from '#lib/server/climate.ts';
import { publicPath } from '#lib/climate-site.ts';
import {
	adminConfigured,
	endSession,
	isAdmin,
	credentialsMatch,
	recordFailedLogin,
	startSession,
	throttled
} from '#lib/server/climate-admin.ts';
import type { Actions, PageServerLoad } from './$types';

const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const statuses = new Set<AdminStatus>(['pending', 'published', 'removed']);
const outcomes: Record<string, string> = {
	not_found: 'That entry no longer exists.',
	private_cannot_publish: 'Private messages can’t go on the public wall.',
	too_long: 'Wall text must be 500 characters or fewer.',
	invalid_status: 'Choose queue, wall or hidden.'
};

export const load: PageServerLoad = async ({ cookies, fetch, setHeaders, depends }) => {
	depends('climate:admin');
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' });
	if (!adminConfigured()) return { state: 'unconfigured' as const };
	if (!isAdmin(cookies)) return { state: 'login' as const };

	const service = climateDataService(fetch);
	if (!service) return { state: 'no-database' as const };
	try {
		const [entries, settings, comments] = await Promise.all([
			service.admin.entries(),
			service.settings(),
			service.admin.comments()
		]);
		return {
			state: 'ready' as const,
			entries,
			comments,
			autoPublish: await autoPublishEnabled(service),
			commentsEnabled: await commentsOpen(service),
			// Null/undefined until the comments migration adds the setting.
			commentsSetting: typeof settings?.comments_enabled === 'boolean',
			// Null until the settings migration is applied; the switch is hidden until then.
			settingsReady: settings !== null
		};
	} catch {
		return { state: 'migration' as const };
	}
};

export const actions = {
	login: async ({ request, cookies, getClientAddress, url }) => {
		const address = getClientAddress();
		if (throttled(address)) {
			return fail(429, { message: 'Too many attempts. Wait 15 minutes and try again.' });
		}
		const form = await request.formData();
		const user = form.get('user');
		const password = form.get('password');
		if (
			typeof user !== 'string' ||
			typeof password !== 'string' ||
			!credentialsMatch(user, password)
		) {
			recordFailedLogin(address);
			return fail(401, { message: 'That username or password isn’t right.' });
		}
		startSession(cookies, url);
		redirect(303, publicPath('/climate/admin', url.hostname));
	},

	logout: async ({ cookies, url }) => {
		endSession(cookies, url);
		redirect(303, publicPath('/climate/admin', url.hostname));
	},

	update: async ({ request, cookies, fetch }) => {
		if (!isAdmin(cookies)) return fail(401, { message: 'Your session has ended. Log in again.' });
		const service = climateDataService(fetch);
		if (!service) return fail(503, { message: 'The database isn’t configured.' });

		const form = await request.formData();
		const id = form.get('id');
		const status = form.get('status');
		const text = form.get('published_body');
		if (typeof id !== 'string' || !uuid.test(id)) return fail(400, { message: 'Unknown entry.' });
		if (typeof status !== 'string' || !statuses.has(status as AdminStatus)) {
			return fail(400, { message: outcomes.invalid_status });
		}
		const wallText = typeof text === 'string' && text.trim() ? text.trim().slice(0, 500) : null;

		try {
			const outcome = await service.admin.update(id, status as AdminStatus, wallText);
			if (outcome !== 'ok') return fail(400, { message: outcomes[outcome] ?? 'Not saved.' });
			await service.broadcastWallChanged();
			return { ok: true, id };
		} catch {
			return fail(503, { message: 'Couldn’t save. Try again.' });
		}
	},

	comments: async ({ request, cookies, fetch }) => {
		if (!isAdmin(cookies)) return fail(401, { message: 'Your session has ended. Log in again.' });
		const service = climateDataService(fetch);
		if (!service) return fail(503, { message: 'The database isn’t configured.' });
		const enabled = (await request.formData()).get('enabled') === 'true';
		try {
			await service.admin.setComments(enabled);
			await service.broadcastWallChanged();
			return { ok: true };
		} catch {
			return fail(503, { message: 'Couldn’t change comments. Try again.' });
		}
	},

	autopublish: async ({ request, cookies, fetch }) => {
		if (!isAdmin(cookies)) return fail(401, { message: 'Your session has ended. Log in again.' });
		const service = climateDataService(fetch);
		if (!service) return fail(503, { message: 'The database isn’t configured.' });
		const enabled = (await request.formData()).get('enabled') === 'true';
		try {
			await service.admin.setAutoPublish(enabled);
			return { ok: true };
		} catch {
			return fail(503, { message: 'Couldn’t change auto-publish. Try again.' });
		}
	},

	comment: async ({ request, cookies, fetch }) => {
		if (!isAdmin(cookies)) return fail(401, { message: 'Your session has ended. Log in again.' });
		const service = climateDataService(fetch);
		if (!service) return fail(503, { message: 'The database isn’t configured.' });
		const form = await request.formData();
		const id = form.get('id');
		const status = form.get('status');
		if (typeof id !== 'string' || !uuid.test(id)) return fail(400, { message: 'Unknown comment.' });
		try {
			if (status === 'delete') {
				if (!(await service.admin.removeComment(id))) {
					return fail(404, { message: 'That comment no longer exists.' });
				}
			} else if (status === 'pending' || status === 'published' || status === 'removed') {
				if (!(await service.admin.updateComment(id, status))) {
					return fail(404, { message: 'That comment no longer exists.' });
				}
			} else {
				return fail(400, { message: 'Unknown action.' });
			}
			await service.broadcastWallChanged();
			return { ok: true };
		} catch {
			return fail(503, { message: 'Couldn’t update the comment. Try again.' });
		}
	},

	delete: async ({ request, cookies, fetch }) => {
		if (!isAdmin(cookies)) return fail(401, { message: 'Your session has ended. Log in again.' });
		const service = climateDataService(fetch);
		if (!service) return fail(503, { message: 'The database isn’t configured.' });

		const id = (await request.formData()).get('id');
		if (typeof id !== 'string' || !uuid.test(id)) return fail(400, { message: 'Unknown entry.' });
		try {
			const removed = await service.admin.remove(id);
			if (!removed) return fail(404, { message: outcomes.not_found });
			await service.broadcastWallChanged();
			return { ok: true, deleted: id };
		} catch {
			return fail(503, { message: 'Couldn’t delete. Try again.' });
		}
	}
} satisfies Actions;
