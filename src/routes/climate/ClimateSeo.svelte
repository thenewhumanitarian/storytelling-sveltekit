<!--
	Search and sharing tags for the climate pages, matching thenewhumanitarian.org's Drupal setup:
	"Title | The New Humanitarian", og:site_name "The New Humanitarian", a 1000×552 share
	image, twitter:site @newhumanitarian, and schema.org that points at the main site's own
	#website and #organization records instead of describing TNH again.

	Canonical is always the climate subdomain. Only that host may be indexed: preview, interactive
	and localhost copies say noindex, so search engines never list a duplicate.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { canonicalUrl, isClimateHost } from '#lib/climate-site.ts';

	type Props = {
		/** The page's own name, as in og:title. The <title> adds " | The New Humanitarian". */
		name: string;
		description: string;
		/** The route in this app: '/climate' (landing) or '/climate/wall'. */
		route: string;
		/** Whether search engines may list this page (on the subdomain). */
		index?: boolean;
	};
	let { name, description, route, index = true }: Props = $props();

	const tnh = 'https://www.thenewhumanitarian.org/';
	// The launch article's share image (1 December 2026), as thenewhumanitarian.org serves it: its
	// 1000×552 social_large style with the TNH watermark, from TNH's image CDN (the www address
	// only redirects there, and link-preview bots handle a direct URL best).
	const image = {
		url: 'https://assets.thenewhumanitarian.org/s3fs-public/styles/social_large/public/2026-12/header-cc-00.jpg?itok=xnMCeeUS',
		width: 1000,
		height: 552,
		alt: 'Smoke rises in southern Lebanon following an Israeli strike, as seen from Zawtar al-Gharbiyeh, southern Lebanon, 13 September 2026.'
	};

	const canonical = $derived(canonicalUrl(route));
	const robots = $derived(
		isClimateHost(page.url.hostname) && index ? 'index, follow, max-image-preview:large' : 'noindex'
	);
	// Escaped so nothing in the text can close the script element early.
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'WebPage',
			'@id': `${canonical}#webpage`,
			url: canonical,
			name,
			description,
			inLanguage: 'en',
			isPartOf: { '@id': `${tnh}#website` },
			publisher: { '@id': `${tnh}#organization` },
			primaryImageOfPage: {
				'@type': 'ImageObject',
				url: image.url,
				width: image.width,
				height: image.height
			}
		}).replace(/</g, '\\u003c')
	);
	// Split so the closing tag never appears literally inside this component's own script.
	const jsonLdTag = $derived(`<script type="application/ld+json">${jsonLd}</` + 'script>');
</script>

<svelte:head>
	<title>{name} | The New Humanitarian</title>
	<meta name="description" content={description} />
	<meta name="robots" content={robots} />
	<link rel="canonical" href={canonical} />
	<meta name="theme-color" content="#262626" />

	<meta property="og:site_name" content="The New Humanitarian" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={name} />
	<meta property="og:description" content={description} />
	<meta property="og:locale" content="en_GB" />
	<meta property="og:image" content={image.url} />
	<meta property="og:image:secure_url" content={image.url} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content={String(image.width)} />
	<meta property="og:image:height" content={String(image.height)} />
	<meta property="og:image:alt" content={image.alt} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@newhumanitarian" />
	<meta name="twitter:title" content={name} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image.url} />
	<meta name="twitter:image:alt" content={image.alt} />

	<!-- eslint-disable-next-line svelte/no-at-html-tags -- static JSON built above, `<` escaped -->
	{@html jsonLdTag}
</svelte:head>
