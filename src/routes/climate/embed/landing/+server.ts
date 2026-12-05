import { redirect } from '@sveltejs/kit';
import { publicPath } from '#lib/climate-site.ts';

export function GET({ url }: { url: URL }) {
	redirect(307, publicPath('/climate/embed/event/reading-list', url.hostname));
}
