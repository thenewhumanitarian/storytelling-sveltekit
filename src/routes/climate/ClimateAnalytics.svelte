<!--
	GA4 and PostHog on climate.thenewhumanitarian.org, counting into the same GA4 property and
	PostHog project as thenewhumanitarian.org.

	The main site gets both from Cloudflare Zaraz at the edge, which only works on hostnames that go
	through Cloudflare's proxy. The climate subdomain is DNS-only (proxying it would hide visitors' IPs
	from the wall's rate limits), so the scripts load here instead, the way the Drupal site does on
	its non-production hosts (members-search-tracking.js): gtag.js for GA4, and PostHog's snippet
	through TNH's own hog.thenewhumanitarian.org proxy with the Drupal module's settings.

	Only on the real subdomain: preview, interactive and local copies never count.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { CLIMATE_HOST } from '#lib/climate-site.ts';
	import { installPosthogSnippet } from '#lib/posthog-snippet.js';

	// Public browser IDs, the same ones thenewhumanitarian.org serves in its own pages.
	const GA4_ID = 'G-CN7NT4K7P4';
	const POSTHOG_KEY = 'phc_sHBhCQQblg9z7L7fCaA6DFMbtI96RwuauW8Pl9KjgAS';
	const POSTHOG_HOST = 'https://hog.thenewhumanitarian.org';

	type Gtag = (...args: unknown[]) => void;
	type Analytics = Window & {
		dataLayer?: unknown[];
		gtag?: Gtag;
		tnhClimateAnalytics?: boolean;
	};

	function loadScript(src: string) {
		const script = document.createElement('script');
		script.async = true;
		script.src = src;
		document.head.appendChild(script);
	}

	onMount(() => {
		if (location.hostname !== CLIMATE_HOST) return;
		const w = window as Analytics;

		// Moving between the landing page and the wall without a reload: count the new page only.
		if (w.tnhClimateAnalytics) {
			w.gtag?.('event', 'page_view', {
				page_location: location.href,
				page_title: document.title
			});
			return;
		}
		w.tnhClimateAnalytics = true;

		// GA4, as gtag.js sets it up; the config call sends the first page_view.
		w.dataLayer = w.dataLayer || [];
		w.gtag = function () {
			// gtag.js reads the arguments object itself, not an array.
			w.dataLayer!.push(arguments);
		};
		w.gtag('js', new Date());
		w.gtag('config', GA4_ID);
		loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);

		// PostHog: the vendor snippet (loads array.js from api_host, TNH's proxy), with the Drupal
		// tnh_posthog module's settings; its defaults capture page views and history changes.
		installPosthogSnippet().init(POSTHOG_KEY, {
			api_host: POSTHOG_HOST,
			ui_host: 'https://eu.posthog.com',
			defaults: '2026-01-30',
			person_profiles: 'identified_only'
		});
	});
</script>
