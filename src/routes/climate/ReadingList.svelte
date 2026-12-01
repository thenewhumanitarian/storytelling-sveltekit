<!--
	The reading list, in the landing page's panel (the same card look as "Get involved").
	The entries live in reading-list.ts.
-->
<script lang="ts">
	import { readingList } from './reading-list';
</script>

<section class="reading" aria-labelledby="reading-title">
	<h2 id="reading-title">Reading list</h2>
	<p class="intro">
		Research and analysis on the climate cost of conflict, from our webinar speakers and others.
		We’ll keep adding to it.
	</p>
	<ul>
		{#each readingList as item (item.url)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external articles -->
				<a href={item.url} target="_blank" rel="noopener">
					<span class="meta">{item.source} · {item.date}</span>
					<span class="title">{item.title}</span>
					<span class="author">{item.author}</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.reading {
		--brand: #9f3e52;
		--ink: #282828;
		--muted: #5c5550;
		--serif: 'Climate Sectra', 'Climate Sectra Fallback', Georgia, serif;
		--sans: 'Climate Roboto', 'Climate Roboto Fallback', Arial, sans-serif;
		padding: clamp(1.4rem, 4vw, 2.2rem);
		background: #f6f1ec;
		border-top: 5px solid var(--brand);
		color: var(--ink);
		font: 400 1rem/1.5 var(--sans);
	}
	h2 {
		margin: 0;
		font: 700 clamp(1.6rem, 3.4vw, 2.1rem) / 1.15 var(--serif);
		letter-spacing: -0.01em;
	}
	.intro {
		margin: 0.7rem 0 0;
		color: var(--muted);
	}
	ul {
		display: grid;
		margin: 1.2rem 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid #ddd4cb;
	}
	li {
		border-bottom: 1px solid #ddd4cb;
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
		outline-offset: 2px;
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
</style>
