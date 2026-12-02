<script lang="ts">
	import { onMount } from 'svelte';
	import ReadingLink from '../../../ReadingLink.svelte';
	import ReadingStatus from '../../../ReadingStatus.svelte';
	import { readingHistory } from '../../../reading-history.svelte';
	import ClimateFonts from '../../../ClimateFonts.svelte';
	import type { PageProps } from './$types';

	const history = readingHistory();

	let { data }: PageProps = $props();
	let listView = $state(false);
	let index = $state(0);
	let entry = $derived(data.readings[index]);
	let embedded = $state(false);
	onMount(() => {
		embedded = window.self !== window.top;
	});

	function fitHeadline(summary: HTMLElement) {
		const heading = summary.querySelector('h2');
		if (!heading) return;
		const fit = () => {
			heading.style.removeProperty('font-size');
			if (!summary.clientHeight || summary.scrollHeight <= summary.clientHeight) return;
			let largest = Math.floor(parseFloat(getComputedStyle(heading).fontSize));
			let smallest = 14;
			while (smallest < largest) {
				const size = Math.ceil((smallest + largest) / 2);
				heading.style.fontSize = `${size}px`;
				if (summary.scrollHeight <= summary.clientHeight) smallest = size;
				else largest = size - 1;
			}
			heading.style.fontSize = `${smallest}px`;
		};
		const observer = new ResizeObserver(fit);
		observer.observe(summary);
		document.fonts.addEventListener('loadingdone', fit);
		fit();
		return () => {
			observer.disconnect();
			document.fonts.removeEventListener('loadingdone', fit);
		};
	}

	function move(step: number) {
		index = (index + step + data.readings.length) % data.readings.length;
	}
	let start: { id: number; x: number; y: number } | undefined;
	function startSwipe(event: PointerEvent) {
		if (!event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return;
		start = { id: event.pointerId, x: event.clientX, y: event.clientY };
		event.target.setPointerCapture(event.pointerId);
	}
	function finishSwipe(event: PointerEvent) {
		if (start?.id !== event.pointerId) return;
		const dx = event.clientX - start.x;
		const dy = event.clientY - start.y;
		start = undefined;
		if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
	}

	let lastWheel = -Infinity;
	let travel = 0;
	let stepped = false;
	function wheel(event: WheelEvent) {
		if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
		event.preventDefault();
		// Ignore the momentum tail after a trackpad swipe changes the article.
		if (event.timeStamp - lastWheel > 180) {
			travel = 0;
			stepped = false;
		}
		lastWheel = event.timeStamp;
		travel += event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerWidth : 1);
		if (!stepped && Math.abs(travel) >= 40) {
			stepped = true;
			move(travel > 0 ? 1 : -1);
		}
	}

	function navigate(event: KeyboardEvent) {
		if (listView || !entry || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
		event.preventDefault();
		move(event.key === 'ArrowRight' ? 1 : -1);
	}
</script>

<svelte:head
	><title>Climate reading list | The New Humanitarian</title><meta
		name="robots"
		content="noindex"
	/></svelte:head
>
<svelte:window onkeydown={navigate} />
<ClimateFonts />
<!-- External links open outside the Drupal iframe. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class={['reading-embed', { embedded }]}>
	<header>
		<h1>Event reading list</h1>
		<div class="views" role="group" aria-label="Reading view">
			<button
				class="control"
				aria-label="Card view"
				title="Card view"
				aria-pressed={!listView}
				onclick={() => (listView = false)}
			>
				<svg aria-hidden="true" viewBox="0 0 24 24"
					><rect x="3" y="4" width="18" height="16" rx="1" /><path d="M7 10h10M7 14h6" /></svg
				>
			</button>
			<button
				class="control"
				aria-label="List view"
				title="List view"
				aria-pressed={listView}
				onclick={() => (listView = true)}
			>
				<svg aria-hidden="true" viewBox="0 0 24 24"
					><path d="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11" /></svg
				>
			</button>
		</div>
	</header>
	{#if listView}
		<ul aria-label="All readings">
			{#each data.readings as item (item.url)}
				<li>
					<ReadingStatus status={history.status(item.url)} />
					<div><ReadingLink url={item.url} title={item.title} record={history.record} /></div>
					<ReadingLink url={item.url} title={item.title} record={history.record} button />
				</li>
			{/each}
		</ul>
	{:else if entry}
		{#key entry.url}
			<article
				aria-label="Current reading"
				onpointerdown={startSwipe}
				onpointerup={finishSwipe}
				onpointercancel={() => (start = undefined)}
				ondragstart={(event) => event.preventDefault()}
				onwheel={wheel}
			>
				<div class="summary" {@attach fitHeadline}>
					<ReadingStatus status={history.status(entry.url)} />
					<h2>
						<ReadingLink url={entry.url} title={entry.title} record={history.record} />
					</h2>
					<p class="credit" title={`${entry.source} · ${entry.author}`}>
						{entry.source} · {entry.author}
					</p>
				</div>
				<ReadingLink url={entry.url} title={entry.title} record={history.record} button />
			</article>
		{/key}
	{/if}
	{#if !listView && entry}
		<footer>
			<button class="control" aria-label="Previous reading" onclick={() => move(-1)}
				><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7" /></svg></button
			>
			<span class="page-count" aria-live="polite" aria-atomic="true"
				>{index + 1} / {data.readings.length}</span
			>
			<button class="control" aria-label="Next reading" onclick={() => move(1)}
				><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" /></svg
				></button
			>
		</footer>
	{/if}
</main>

<!-- eslint-enable svelte/no-navigation-without-resolve -->
<style>
	@font-face {
		font-family: Sectra;
		src: url('/fonts/GT-Sectra-Fine-Bold.woff2');
		font-weight: 700;
		font-display: swap;
	}
	@font-face {
		font-family: Roboto;
		src: url('/fonts/roboto-v29-latin-regular.woff2');
		font-weight: 400;
		font-display: swap;
	}
	@font-face {
		font-family: Roboto;
		src: url('/fonts/roboto-v29-latin-700.woff2');
		font-weight: 700;
		font-display: swap;
	}
	main {
		--burgundy: #9f3e52;
		--inset: clamp(10px, 2.6vmin, 18px);
		height: 100dvh;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		background: #282828;
		color: #282828;
		font:
			400 16px/1.4 Roboto,
			'Climate Roboto Fallback',
			Arial,
			sans-serif;
	}
	:global(html:has(.reading-embed)),
	:global(body:has(.reading-embed)),
	main.embedded {
		background: transparent;
	}
	article,
	ul {
		background: #f6f1ec;
	}
	header,
	footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex: none;
		padding-block: var(--inset);
		color: #fff;
	}
	header {
		border-bottom: 1px solid rgb(255 255 255 / 20%);
	}
	h1 {
		font:
			700 clamp(20px, 4.6vmin, 28px)/1.1 Sectra,
			Georgia,
			serif;
	}
	article {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		touch-action: pan-y pinch-zoom;
		user-select: none;
		gap: var(--inset);
		padding: var(--inset);
	}
	.summary {
		touch-action: pan-y pinch-zoom;
		min-width: 0;
		overflow-y: auto;
		align-content: start;
	}
	.reading-embed :global(.button) {
		min-height: 0;
		padding: 10px 15px;
		font-weight: 600;
		line-height: 1.2;
	}
	article :global(.button) {
		margin-top: 0;
	}
	h2 {
		margin: 0;
		color: #000;
		font-family: Sectra, Georgia, serif;
		font-weight: 700;
		line-height: 1.12;
		letter-spacing: -0.012em;
		font-size: clamp(23px, calc(9vw - 9px), 36px);
	}
	.credit {
		margin: 0.45rem 0 0;
		font-size: 13px;
		color: #59534f;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	footer {
		border-top: 1px solid rgb(255 255 255 / 20%);
		font-variant-numeric: tabular-nums;
		font-weight: 700;
	}
	.control {
		--size: clamp(34px, 6vmin, 38px);
		box-sizing: border-box;
		display: grid;
		place-items: center;
		width: var(--size);
		height: var(--size);
		padding: 0;
		border-radius: 0;
		flex: none;
		background: var(--burgundy);
		color: white;
	}
	.control svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	footer .control {
		background: #f6f1ec;
		color: #282828;
	}
	.control:hover {
		color: white;
		background: var(--burgundy);
	}
	:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -3px;
	}

	button {
		cursor: pointer;
	}
	ul {
		list-style: none;
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 0 var(--inset);
		margin: 0;
	}
	li + li {
		border-top: 1px solid #d9cfc7;
	}
	li {
		color: #000;
		display: block;
		padding: 13px 0;
		font:
			700 clamp(18px, 4vw, 26px)/1.18 Sectra,
			Georgia,
			serif;
	}
	.views {
		display: flex;
	}
	.views .control {
		border: 1px solid rgb(255 255 255 / 65%);
	}
	.views .control[aria-pressed='false'] {
		color: white;
		background: transparent;
	}
	.views .control:focus-visible {
		z-index: 1;
		outline-color: white;
	}
	@media (max-height: 300px) {
		header,
		footer {
			padding-block: 4px;
		}
		article {
			gap: 4px;
		}
	}
	@media (max-height: 235px) {
		header,
		footer {
			padding-block: 2px;
		}
		article {
			position: relative;
			padding-block: 4px;
			gap: 2px;
		}
		.summary :global(.reading-status) {
			margin-bottom: 1px;
		}
		h2 {
			line-height: 1.05;
		}
		.credit {
			position: absolute;
			inset-inline: var(--inset) calc(var(--inset) + 132px);
			bottom: 12px;
			margin: 0;
		}
	}
	.page-count {
		position: relative;
		top: 1px;
		font-size: clamp(16px, 3.5vmin, 28px);
		font-weight: 400;
		line-height: 1;
	}
</style>
