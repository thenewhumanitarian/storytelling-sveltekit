import { getEvent } from '#lib/events/registry.ts';
import { getEventbriteCheckout } from '#lib/events/eventbrite.ts';
import { EVENTBRITE_API_KEY, EVENTBRITE_API_TOKEN } from '$app/env/private';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const event = getEvent(params.slug);
	const eventbriteToken = EVENTBRITE_API_TOKEN ?? EVENTBRITE_API_KEY;
	const checkout = await getEventbriteCheckout(event.meta, eventbriteToken);

	return { event, checkout };
};
