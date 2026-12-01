<!--
	The reading list, in the landing page's panel (the same card look as "Get involved").
	The entries live in reading-list.ts.

	The heading (and search) stay put while the list scrolls inside the panel, so a long list
	never pushes them out of view. Search appears once the list is long enough to need it.
-->
<script lang="ts">
	import { readingList } from './reading-list';

	/** From this many entries on, a search box filters the list. */
	const SEARCH_FROM = 5;
	const searchable = readingList.length >= SEARCH_FROM;

	let query = $state('');

	// Case- and accent-insensitive; every word must match somewhere in the entry.
	const fold = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
	const haystacks = readingList.map((item) =>
		fold([item.title, item.author, item.source, item.date].join(' '))
	);
	const words = $derived(fold(query).split(/\s+/).filter(Boolean));
	const shown = $derived(
		readingList.filter((_, index) => words.every((word) => haystacks[index].includes(word)))
	);
</script>

<section class="reading" aria-labelledby="reading-title">
	<header>
		<h2 id="reading-title">Reading list</h2>
		<p class="intro">
			Research and analysis on the climate cost of conflict, from our webinar speakers and others.
			We’ll keep adding to it.
		</p>
		{#if searchable}
			<div class="search">
				<label class="visually-hidden" for="reading-search">Search the reading list</label>
				<svg viewBox="0 0 20 20" aria-hidden="true"
					><circle cx="8.5" cy="8.5" r="5.5" /><path d="m12.6 12.6 4.4 4.4" /></svg
				>
				<input
					id="reading-search"
					type="search"
					placeholder="Search the reading list"
					autocomplete="off"
					bind:value={query}
				/>
			</div>
			<p class="count" role="status">
				{words.length
					? `${shown.length} of ${readingList.length} pieces`
					: `${readingList.length} pieces`}
			</p>
		{/if}
	</header>

	<ul>
		{#each shown as item (item.url)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external articles -->
				<a href={item.url} target="_blank" rel="noopener">
					<span class="meta">{item.source} · {item.date}</span>
					<span class="title">{item.title}</span>
					<span class="author">{item.author}</span>
				</a>
			</li>
		{:else}
			<li class="none">Nothing matches “{query.trim()}”.</li>
		{/each}
	</ul>
</section>

<style>
	.reading {
		--brand: #9f3e52;
		--ink: #282828;
		--muted: #5c5550;
		--line: #ddd4cb;
		--serif: 'Climate Sectra', 'Climate Sectra Fallback', Georgia, serif;
		--sans: 'Climate Roboto', 'Climate Roboto Fallback', Arial, sans-serif;
		--pad: clamp(1.4rem, 4vw, 2.2rem);
		/* As tall as the panel may be; the list takes what's left and scrolls. */
		display: flex;
		flex-direction: column;
		max-height: calc(100dvh - 2rem);
		background: #f6f1ec;
		border-top: 5px solid var(--brand);
		color: var(--ink);
		font: 400 1rem/1.5 var(--sans);
	}
	header {
		flex: none;
		padding: var(--pad) var(--pad) 0;
	}
	h2 {
		margin: 0;
		/* Clear of the panel's close button. */
		padding-right: 2.5rem;
		font: 700 clamp(1.6rem, 3.4vw, 2.1rem) / 1.15 var(--serif);
		letter-spacing: -0.01em;
	}
	.intro {
		margin: 0.7rem 0 0;
		color: var(--muted);
	}
	.search {
		position: relative;
		margin-top: 1.1rem;
	}
	.search svg {
		position: absolute;
		top: 50%;
		left: 0.8rem;
		width: 1.1rem;
		height: 1.1rem;
		translate: 0 -50%;
		fill: none;
		stroke: var(--muted);
		stroke-width: 1.6;
		stroke-linecap: round;
		pointer-events: none;
	}
	input {
		width: 100%;
		min-height: 46px;
		padding: 0.6rem 0.8rem 0.6rem 2.5rem;
		border: 1px solid #cdc7c0;
		border-radius: 0;
		background: #fff;
		color: var(--ink);
		font: inherit;
	}
	/* One burgundy ring, not the site's blue focus shadow. */
	input:focus {
		border-color: var(--brand);
		outline: 1px solid var(--brand);
		outline-offset: -1px;
		box-shadow: none;
	}
	.count {
		margin: 0.6rem 0 0;
		color: var(--muted);
		font-size: 0.85rem;
	}
	ul {
		flex: 1 1 auto;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		margin: 1.2rem 0 0;
		padding: 0 var(--pad) var(--pad);
		list-style: none;
	}
	li {
		border-bottom: 1px solid var(--line);
	}
	li:first-child {
		border-top: 1px solid var(--line);
	}
	a {
		display: grid;
		gap: 0.2rem;
		padding: 0.95rem 0;
		color: inherit;
		text-decoration: none;
	}
	a:focus-visible {
		outline: 2px solid var(--brand);
		outline-offset: -2px;
	}
	.meta {
		color: var(--brand);
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.title {
		font: 700 1.2rem/1.25 var(--serif);
		text-decoration: underline;
		text-decoration-color: rgb(40 40 40 / 25%);
		text-underline-offset: 0.18em;
		transition: text-decoration-color 150ms ease;
	}
	a:hover .title {
		text-decoration-color: var(--brand);
	}
	.author {
		color: var(--muted);
		font-size: 0.95rem;
	}
	.none {
		padding: 1rem 0;
		color: var(--muted);
	}
</style>
