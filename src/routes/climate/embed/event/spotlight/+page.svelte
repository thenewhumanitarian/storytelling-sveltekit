<script lang="ts">
	import { page } from '$app/state';
	import { prefersReducedMotion } from 'svelte/motion';
	import { onMount } from 'svelte';
	import { CLIMATE_ORIGIN } from '#lib/climate-site.ts';
	import { backdrops } from '../../../backdrops';
	import { webinar } from '../../../event';

	// Drupal supplies the event copy and registration alongside the photo panel.
	const photoPanel = $derived(page.url.searchParams.get('panel') === 'photo');
	let current = $state(backdrops.findIndex((photo) => photo.slug === 'idlib'));
	let previous = $state(-1);
	let next = $derived((current + 1) % backdrops.length);
	let ready = $state<boolean[]>([]);
	let paused = $state(false);
	let visible = $state(false);
	onMount(() => {
		paused = prefersReducedMotion.current;
		const sync = () => (visible = !document.hidden);
		sync();
		document.addEventListener('visibilitychange', sync);
		return () => document.removeEventListener('visibilitychange', sync);
	});
	$effect(() => {
		if (!visible || paused || !ready[next]) return;
		const timer = setTimeout(() => {
			previous = current;
			current = next;
		}, 8000);
		return () => clearTimeout(timer);
	});
	function trackImage(image: HTMLImageElement) {
		const mark = () => {
			if (image.naturalWidth) ready[Number(image.dataset.index)] = true;
		};
		image.addEventListener('load', mark);
		mark();
		return () => image.removeEventListener('load', mark);
	}
	const credit = $derived(backdrops[current].credit);
</script>

<svelte:head>
	<title>{webinar.title} | The New Humanitarian</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class:photo-panel={photoPanel}>
	<div class="photographs">
		{#each backdrops as photo, i (photo.slug)}
			{#if i === current || i === previous || i === next}
				<picture
					class:active={i === current}
					class:outgoing={i === previous}
					aria-hidden={i !== current}
				>
					<source type="image/avif" srcset={photo.avif} sizes="100vw" />
					<img
						src={photo.src}
						srcset={photo.webp}
						sizes="100vw"
						alt={photo.alt}
						width={photo.width}
						height={photo.height}
						style:object-position={photo.focus}
						data-index={i}
						{@attach trackImage}
					/>
				</picture>
			{/if}
		{/each}
	</div>
	<div class="content">
		<div class="dateline">
			<strong>Webinar</strong><time datetime={webinar.datetime}
				>{webinar.date} · {webinar.time}</time
			>
		</div>
		<div class="story">
			{#if photoPanel}
				<h1>
					<a href={CLIMATE_ORIGIN} target="_blank" rel="external noopener"
						>The Climate<br />Cost of Conflict</a
					>
				</h1>
			{:else}
				<h1>{webinar.title}</h1>
				<p>{webinar.speakers}</p>
				<a class="register" href={webinar.url} target="_blank" rel="external noopener"
					>Register for the webinar <span aria-hidden="true">→</span></a
				>
			{/if}
		</div>
		<footer>
			{#if !photoPanel}
				<small
					>Photo: <a href={credit.page} target="_blank" rel="external noopener"
						>{credit.name} / {credit.source}</a
					></small
				>
			{/if}
			<button
				onclick={() => (paused = !paused)}
				aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
				title={paused ? 'Play slideshow' : 'Pause slideshow'}
			>
				<svg viewBox="0 0 16 16" aria-hidden="true"
					>{#if paused}<path d="M5 3l8 5-8 5z" />{:else}<path
							d="M4 3h3v10H4zm5 0h3v10H9z"
						/>{/if}</svg
				>
			</button>
		</footer>
	</div>
</main>

<style>
	@font-face {
		font-family: Sectra;
		src: url('/fonts/GT-Sectra-Fine-Bold.woff2') format('woff2');
		font-weight: 700;
		font-display: swap;
	}
	@font-face {
		font-family: Roboto;
		src: url('/fonts/roboto-v29-latin-regular.woff2') format('woff2');
		font-weight: 400;
		font-display: swap;
	}
	@font-face {
		font-family: Roboto;
		src: url('/fonts/roboto-v29-latin-700.woff2') format('woff2');
		font-weight: 700;
		font-display: swap;
	}
	main {
		position: relative;
		isolation: isolate;
		display: grid;
		min-height: 100svh;
		background: #222923;
		color: white;
		font:
			400 15px/1.4 Roboto,
			Arial,
			sans-serif;
	}
	.photographs,
	.photographs::after,
	picture,
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.photographs {
		z-index: -1;
		overflow: hidden;
	}
	.photographs::after {
		content: '';
		z-index: 3;
		background: linear-gradient(
			180deg,
			rgba(0, 0, 0, 0.57),
			transparent 25%,
			rgba(0, 0, 0, 0.22) 45%,
			rgba(0, 0, 0, 0.88)
		);
	}
	picture {
		opacity: 0;
	}
	picture.active {
		z-index: 2;
		opacity: 1;
		transition: opacity 1.2s ease;
	}
	picture.outgoing {
		z-index: 1;
		opacity: 1;
	}
	img {
		object-fit: cover;
	}
	.content {
		--pad: clamp(14px, 4.2vmin, 40px);
		display: grid;
		grid-template-rows: auto 1fr auto;
		align-items: end;
		gap: clamp(10px, 3vh, 24px);
		padding: var(--pad);
	}
	.dateline {
		align-self: start;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 5px 12px;
		font-weight: 700;
		font-size: clamp(11px, 2.2vmin, 14px);
		text-shadow: 0 1px 4px #000;
	}
	.dateline strong {
		border-left: 3px solid #ace2cd;
		padding-left: 8px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: #ccf6e6;
	}
	h1 {
		color: inherit;
		margin: 0;
		max-width: 22ch;
		font:
			700 clamp(26px, 7vmin, 66px)/1.04 Sectra,
			Georgia,
			serif;
		letter-spacing: -0.025em;
		text-wrap: balance;
		text-shadow: 0 1px 8px #0008;
	}
	.photo-panel h1 {
		font-size: clamp(31px, 12vmin, 88px);
		line-height: 0.99;
	}
	.photo-panel .content {
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-rows: auto 1fr;
	}
	.photo-panel .dateline {
		grid-column: 1 / -1;
	}
	.story p {
		max-width: 54ch;
		margin: 0.6em 0 0;
		text-shadow: 0 1px 4px #000;
	}
	a {
		color: inherit;
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
	.register {
		display: inline-flex;
		gap: 12px;
		align-items: center;
		padding: 10px 15px;
		margin-top: 14px;
		background: #9f3e52;
		color: white;
		font:
			700 14px/1.2 Roboto,
			Arial,
			sans-serif;
	}
	.register:hover {
		background: #813246;
		text-decoration: none;
	}
	footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	small {
		color: #fff;
		font-size: clamp(10px, 2vmin, 12px);
		text-shadow: 0 1px 4px #000;
	}
	button {
		flex: none;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		background: #151918a8;
		border: 1px solid #fffa;
		color: white;
		border-radius: 50%;
		cursor: pointer;
	}
	button:hover {
		background: #282828;
	}
	button svg {
		width: 14px;
		height: 14px;
		fill: currentColor;
	}
	:focus-visible {
		outline: 2px solid white;
		outline-offset: 3px;
	}
	@media (prefers-reduced-motion: reduce) {
		picture.active {
			transition: none;
		}
	}
</style>
