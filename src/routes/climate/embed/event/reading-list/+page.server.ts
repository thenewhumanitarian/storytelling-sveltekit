import { readingList } from '../../../reading-list';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const readings = [...readingList];
	for (let i = readings.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[readings[i], readings[j]] = [readings[j], readings[i]];
	}
	return { readings };
};
