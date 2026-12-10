<!--
	The webinar recording, played in the landing page's panel. YouTube's player only loads once
	someone asks for it (the card shows a still until then), from the no-cookie domain, and starts
	straight away because the click that opened the panel counts as the go-ahead to play.
-->
<script lang="ts">
	type Props = {
		/** YouTube video id. */
		id: string;
		title: string;
		/** The event page, for the details under the video. */
		eventUrl: string;
		date: string;
		speakers: string;
	};
	let { id, title, eventUrl, date, speakers }: Props = $props();

	const src = $derived(
		`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
	);
</script>

<div class="video">
	<div class="player">
		<iframe
			{src}
			{title}
			allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
			referrerpolicy="strict-origin-when-cross-origin"
			allowfullscreen
		></iframe>
	</div>
	<div class="caption">
		<span class="kicker">Webinar · {date}</span>
		<h2>{title}</h2>
		<p>{speakers}</p>
		<a href={eventUrl} target="_blank" rel="external noopener">About the event</a>
	</div>
</div>

<style>
	.video {
		--brand: #9f3e52;
		background: #121210;
		color: #fff;
	}
	.player {
		position: relative;
		aspect-ratio: 16 / 9;
		background: #000;
	}
	iframe {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
	}
	.caption {
		display: grid;
		gap: 0.35rem;
		padding: 1rem 1.25rem 1.2rem;
		font:
			400 0.95rem/1.45 'Climate Roboto',
			'Climate Roboto Fallback',
			Arial,
			sans-serif;
	}
	.kicker {
		color: #9fe0c4;
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	h2 {
		margin: 0;
		font:
			700 clamp(1.15rem, 2.2vw, 1.45rem) / 1.2 'Climate Sectra',
			'Climate Sectra Fallback',
			Georgia,
			serif;
	}
	p {
		margin: 0;
		color: rgb(255 255 255 / 78%);
	}
	a {
		justify-self: start;
		margin-top: 0.2rem;
		color: #fff;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	a:hover {
		color: #9fe0c4;
	}
</style>
