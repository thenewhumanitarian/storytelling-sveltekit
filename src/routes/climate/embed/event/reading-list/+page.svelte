<script lang="ts">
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

	function move(step: number) {
		index = (index + step + data.readings.length) % data.readings.length;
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
<main>
	<header>
		<h1>Reading list</h1>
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
			<article aria-label="Current reading">
				<ReadingStatus status={history.status(entry.url)} />
				<h2>
					<ReadingLink url={entry.url} title={entry.title} record={history.record} />
				</h2>
				<p class="by">{entry.author} · {entry.source}</p>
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
		height: 100dvh;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		padding: clamp(16px, 5vmin, 48px);
		background: #f6f1ec;
		color: #282828;
		font:
			400 16px/1.4 Roboto,
			'Climate Roboto Fallback',
			Arial,
			sans-serif;
		gap: clamp(10px, 2.4vmin, 24px);
		border-top: 5px solid var(--burgundy);
		padding-block: clamp(8px, 2.8vmin, 22px);
	}
	header,
	footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex: none;
	}
	header {
		padding-bottom: clamp(8px, 2vmin, 18px);
		border-bottom: 1px solid #cfc5bd;
	}
	h1 {
		font:
			700 clamp(18px, 4vmin, 30px)/1.1 Sectra,
			Georgia,
			serif;
	}
	article {
		flex: 1;
		min-height: 0;
		overflow: auto;
		align-content: safe center;
		padding: 4px 2px;
	}
	h2 {
		font-family: Sectra, Georgia, serif;
		font-weight: 700;
		line-height: 1.08;
		font-size: clamp(21px, min(6vw, 8vh), 52px);
	}
	.by {
		font-size: clamp(13px, 2.8vmin, 18px);
		margin-top: 0.6em;
	}
	footer {
		border-top: 1px solid #cfc5bd;
		padding-top: clamp(8px, 2vmin, 18px);
		font-variant-numeric: tabular-nums;
		font-weight: 700;
	}
	.control {
		--size: clamp(44px, 8vmin, 56px);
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
		width: 24px;
		height: 24px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	footer .control {
		background: #282828;
		color: white;
	}
	.control:hover {
		color: white;
		background: var(--burgundy);
	}
	:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}

	button {
		cursor: pointer;
	}
	ul {
		list-style: none;
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 0 3px;
		margin: 0;
	}
	li + li {
		border-top: 1px solid #d9cfc7;
	}
	li {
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
		border: 1px solid var(--burgundy);
	}
	.views .control[aria-pressed='false'] {
		color: var(--burgundy);
		background: transparent;
	}
	.views .control:focus-visible {
		z-index: 1;
		outline-color: #282828;
	}
	.page-count {
		font-size: clamp(16px, 3.5vmin, 28px);
		font-weight: 400;
		line-height: 1;
	}
</style>
