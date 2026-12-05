import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { publicPath } from '#lib/climate-site.ts';

/** The landing page moved from /climate/landing to /climate; keep links shared before that working. */
export const GET: RequestHandler = ({ url }) =>
	redirect(301, `${publicPath('/climate', url.hostname)}${url.search}`);
