import type { PageServerLoad } from './$types';
import { PUBLIC_MAPBOX_TOKEN } from '$app/env/public';
import { loadHaitiData } from '#lib/server/haiti-data.ts';

export const load: PageServerLoad = async () => ({
	...(await loadHaitiData()),
	mapboxToken: PUBLIC_MAPBOX_TOKEN ?? ''
});
