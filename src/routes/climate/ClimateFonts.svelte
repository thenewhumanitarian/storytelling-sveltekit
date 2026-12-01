<!--
	Font loading for the climate pages, so text doesn't jump when GT Sectra and Roboto arrive.

	1. Preloads: the browser would otherwise only find the fonts after it has parsed the CSS and laid
	   out the text. These start the downloads with the HTML.
	2. Metric-matched fallbacks: until the web fonts arrive (or if they never do), text is set in
	   Georgia / Arial scaled to the same width, ascent and descent. When the swap happens, lines
	   wrap in the same places and nothing below moves. Measured in Chrome against the real fonts
	   (canvas measureText on a sample of the page's text, 1 December 2026): GT Sectra Bold is ~14%
	   narrower than Georgia Bold, Roboto Bold ~5% narrower than Arial Bold.

	The pages list the fallbacks right after the web font:
	  --serif: 'Climate Sectra', 'Climate Sectra Fallback', Georgia, serif;
	  --sans: 'Climate Roboto', 'Climate Roboto Fallback', Arial, sans-serif;
-->
<script lang="ts">
	type Props = {
		/** GT Sectra Regular is used above the fold (the wall's thoughts); the landing page doesn't use it. */
		serifRegular?: boolean;
	};
	let { serifRegular = false }: Props = $props();

	const fonts = $derived([
		'/fonts/GT-Sectra-Fine-Bold.woff2',
		...(serifRegular ? ['/fonts/GT-Sectra-Fine-Regular.woff2'] : []),
		'/fonts/roboto-v29-latin-regular.woff2',
		'/fonts/roboto-v29-latin-700.woff2'
	]);
</script>

<svelte:head>
	{#each fonts as href (href)}
		<link rel="preload" as="font" type="font/woff2" {href} crossorigin="anonymous" />
	{/each}
</svelte:head>

<style>
	@font-face {
		font-family: 'Climate Sectra Fallback';
		src: local('Georgia Bold'), local('Georgia-Bold');
		font-weight: 700;
		size-adjust: 86.35%;
		ascent-override: 113.49%;
		descent-override: 30.11%;
		line-gap-override: 0%;
	}
	@font-face {
		font-family: 'Climate Sectra Fallback';
		src: local('Georgia');
		font-weight: 400;
		size-adjust: 95.17%;
		ascent-override: 102.98%;
		descent-override: 27.32%;
		line-gap-override: 0%;
	}
	@font-face {
		font-family: 'Climate Roboto Fallback';
		src: local('Arial Bold'), local('Arial-BoldMT');
		font-weight: 700;
		size-adjust: 94.54%;
		ascent-override: 98.37%;
		descent-override: 25.39%;
		line-gap-override: 0%;
	}
	@font-face {
		font-family: 'Climate Roboto Fallback';
		src: local('Arial'), local('ArialMT');
		font-weight: 400;
		size-adjust: 99.93%;
		ascent-override: 93.06%;
		descent-override: 24.02%;
		line-gap-override: 0%;
	}
</style>
