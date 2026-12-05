import type { PageServerLoad } from './$types';
import { PUBLIC_MAPBOX_TOKEN } from '$app/env/public';

export const load: PageServerLoad = async () => {
	return {
		mapboxToken: PUBLIC_MAPBOX_TOKEN ?? ''
	};
};
