<script lang="ts">
	/*
	 * Landing page for "The Climate Cost of Conflict", in the full-bleed look of the wall prototype
	 * at /climate but without the live wall: the photos rotate behind the page, Jessica's project
	 * text sits on it, with the webinar, Tammam's letter (placeholder) and "Get in touch" beside it.
	 * "Get in touch" opens the private tips form in a panel.
	 */
	import { onMount, untrack } from 'svelte';
	import { Dialog } from 'bits-ui';
	import { prefersReducedMotion } from 'svelte/motion';
	import SharePopover from './SharePopover.svelte';
	import ClimateSeo from './ClimateSeo.svelte';
	import ClimateAnalytics from './ClimateAnalytics.svelte';
	import ClimateFonts from './ClimateFonts.svelte';
	import NewsletterSignup from './NewsletterSignup.svelte';
	import GetInvolvedForm from './GetInvolvedForm.svelte';
	import ReadingList from './ReadingList.svelte';
	import WebinarVideo from './WebinarVideo.svelte';
	import { backdrops as photos, backdropSizes } from './backdrops';
	import { webinar } from './event';
	import type { PageProps } from './$types';

	// Tammam's portrait: square, black and white (made with sharp from his author photo).
	const portraitFiles = import.meta.glob<string>(
		'/src/lib/assets/climate/people/tammam-*.{avif,webp}',
		{
			eager: true,
			query: '?url',
			import: 'default'
		}
	);
	const portraitSet = (format: 'avif' | 'webp') =>
		[96, 160, 240, 300]
			.map((w) => `${portraitFiles[`/src/lib/assets/climate/people/tammam-${w}.${format}`]} ${w}w`)
			.join(', ');
	const portrait = {
		avif: portraitSet('avif'),
		webp: portraitSet('webp'),
		src: portraitFiles['/src/lib/assets/climate/people/tammam-160.webp'],
		placeholder:
			'data:image/webp;base64,UklGRmQAAABXRUJQVlA4IFgAAADwAQCdASoQABAAA4BaJaQAApMjxvszj4AA/ulCm0RmKhDJ6Z69fq4dk1sDXD6ddwl9BbEcrXz4XGu2J1RNeWyAUUVQu471pZKTpXu16icTG+pYcrL0wAAA'
	};
	let portraitLoaded = $state(false);

	// Calls back once an image has loaded, including one that finished before hydration.
	function whenLoaded(img: HTMLImageElement, done: () => void) {
		const check = () => img.naturalWidth && done();
		if (img.complete) check();
		img.addEventListener('load', check);
		return { destroy: () => img.removeEventListener('load', check) };
	}

	// Let a tall intro scroll far enough to reveal its last button before it sticks.
	let introHeight = $state(0);

	function pinCreditWhenItFits(footer: HTMLElement) {
		const content = footer.parentElement!;
		const intro = content.querySelector<HTMLElement>('.intro')!;
		function update() {
			const top = parseFloat(getComputedStyle(intro).top);
			const bottom = parseFloat(getComputedStyle(content).paddingBottom);
			footer.classList.toggle(
				'pinned-credit',
				top + intro.offsetHeight + footer.offsetHeight + bottom <=
					document.documentElement.clientHeight
			);
		}
		const observer = new ResizeObserver(update);
		observer.observe(intro);
		observer.observe(footer);
		window.addEventListener('resize', update);
		update();
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', update);
		};
	}

	let { data, form }: PageProps = $props();

	// Tammam's letter/op-ed: hidden until there is a link.
	const letterUrl: string | null = null;
	// The launch article (1 December 2026), in the card where the letter was.
	const launchArticle = {
		url: 'https://www.thenewhumanitarian.org/about-us/2026/12/01/climate-cost-conflict-introducing-our-new-project',
		title: 'The Climate Cost of Conflict: Introducing our new project',
		summary:
			'War inflicts an environmental and human toll that stretches far beyond the battlefield, and lingers long after the fighting ends.',
		// The article's header image, from TNH's own image CDN.
		image:
			'https://assets.thenewhumanitarian.org/s3fs-public/styles/responsive_large_2x/public/2026-12/header-cc-00.jpg.webp?itok=_ow3qCnk',
		imageAlt:
			'Smoke rises in southern Lebanon following an Israeli strike, as seen from Zawtar al-Gharbiyeh, southern Lebanon, 13 September 2026.'
	};
	// The reading list (button under the text, and its panel) is switched off for now (editors,
	// 1 December). Set to true to bring it back; the entries are in reading-list.ts.
	const readingListOn = true;

	// Slideshow: starts on the photo the server picked, fades to the next every 25 seconds, and
	// only fetches a photo once the one before it has loaded.
	const first = untrack(() =>
		Math.min(photos.length - 1, Math.floor(data.photoSeed * photos.length))
	);
	let current = $state(first);
	let previous = $state(-1);
	let mounted = $state(photos.map((_, index) => index === first));
	let loaded = $state(photos.map(() => false));
	const credit = $derived(photos[current].credit);

	function slideImage(img: HTMLImageElement, index: number) {
		const done = () => {
			if (img.naturalWidth) loaded[index] = true;
		};
		if (img.complete) done();
		img.addEventListener('load', done);
		return { destroy: () => img.removeEventListener('load', done) };
	}

	// Once the photo on screen has loaded, fetch the next one in the background.
	$effect(() => {
		if (!loaded[current]) return;
		const next = (current + 1) % photos.length;
		if (untrack(() => mounted[next])) return;
		const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 1500));
		idle(() => (mounted[next] = true));
	});

	onMount(() => {
		const timer = setInterval(() => {
			if (prefersReducedMotion.current || document.hidden) return;
			const next = (current + 1) % photos.length;
			if (!loaded[next]) return;
			previous = current;
			current = next;
		}, 25_000);
		return () => clearInterval(timer);
	});

	// Open on load when a tip was just posted without JavaScript, so its result shows.
	let tipsOpen = $state(untrack(() => Boolean(form)));
	// The one panel shows the tips form, the reading list or the webinar recording, whichever
	// button opened it.
	let panel = $state<'tips' | 'reading' | 'video'>('tips');
	const showTips = () => (panel = 'tips');

	// The recording plays in the panel. The links point at YouTube, so a new tab (or no
	// JavaScript) still gets the video.
	function watchWebinar(event: MouseEvent) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		panel = 'video';
		tipsOpen = true;
	}
	const thumbnail = `https://i.ytimg.com/vi_webp/${webinar.recording.id}/maxresdefault.webp`;

	// While the panel is open the page behind it doesn't scroll. Done here rather than by Bits UI,
	// whose lock hides the scrollbar and so widens the page by its width: everything jumped sideways.
	// The scrollbar's space is always reserved (scrollbar-gutter below), so hiding overflow is enough.
	$effect(() => {
		if (!tipsOpen) return;
		const root = document.documentElement;
		root.classList.add('landing-locked');
		return () => root.classList.remove('landing-locked');
	});

	// Links from elsewhere (the wall's About box) to /#get-in-touch open the tips form straight away.
	onMount(() => {
		if (location.hash !== '#get-in-touch') return;
		panel = 'tips';
		tipsOpen = true;
	});

	// Whether the panel was last closed from the keyboard (Escape or Enter on a button).
	let keyboardClose = $state(false);
	onMount(() => {
		const pointer = () => (keyboardClose = false);
		const key = () => (keyboardClose = true);
		window.addEventListener('pointerdown', pointer, true);
		window.addEventListener('keydown', key, true);
		return () => {
			window.removeEventListener('pointerdown', pointer, true);
			window.removeEventListener('keydown', key, true);
		};
	});
</script>

<ClimateAnalytics />
<ClimateFonts />
<ClimateSeo
	name="The Climate Cost of Conflict"
	description="War carries a climate cost that extends far beyond the battlefield and lasts long after the fighting ends. A multi-year project from The New Humanitarian."
	route="/climate"
/>

<svelte:head>
	<link
		rel="preload"
		as="image"
		type="image/avif"
		imagesrcset={photos[first].avif}
		imagesizes={backdropSizes}
		fetchpriority="high"
	/>
</svelte:head>

<Dialog.Root bind:open={tipsOpen}>
	<div class="landing">
		<div class="scene" aria-hidden="true">
			{#each photos as photo, index (photo.slug)}
				{#if mounted[index]}
					<div
						class="slide"
						class:current={index === current}
						class:previous={index === previous}
						style:--focus={photo.focus}
						style:--shade={photo.shade}
					>
						<div class="placeholder" style:background-image={`url(${photo.placeholder})`}></div>
						<picture>
							<source type="image/avif" srcset={photo.avif} sizes={backdropSizes} />
							<img
								src={photo.src}
								srcset={photo.webp}
								sizes={backdropSizes}
								alt=""
								width={photo.width}
								height={photo.height}
								fetchpriority={index === first ? 'high' : 'low'}
								decoding="async"
								class:loaded={loaded[index]}
								use:slideImage={index}
							/>
						</picture>
					</div>
				{/if}
			{/each}
		</div>

		<header class="masthead">
			<div class="share">
				<SharePopover
					title="The Climate Cost of Conflict | The New Humanitarian"
					message="The Climate Cost of Conflict"
				/>
			</div>
			<a
				class="wordmark"
				href="https://www.thenewhumanitarian.org/"
				aria-label="The New Humanitarian home"
			>
				<img src="/images/climate/tnh-wordmark-white.svg" alt="" width="165" height="44" />
			</a>
			<Dialog.Trigger class="landing-button masthead-cta" onclick={showTips}
				>Get in touch</Dialog.Trigger
			>
		</header>

		<main class="content">
			<div class="intro-track">
				<section class="intro" bind:clientHeight={introHeight} style:--intro-h={`${introHeight}px`}>
					<h1>The Climate Cost of Conflict</h1>
					<p class="lead">
						War carries a climate cost that extends far beyond the battlefield and lasts long after
						the fighting ends.
					</p>
					<div class="text">
						<p>
							The New Humanitarian’s Climate Cost of Conflict is a multi-year project bringing
							together data, on-the-ground reporting, and expertise from across the climate,
							humanitarian, and peacebuilding fields. Together, this work will explore how
							militarisation and conflict are driving emissions, polluting water and farmland, and
							disrupting climate adaptation efforts. We connect evidence with the experiences of
							people living with the fallout, including in crises that rarely make the headlines.
						</p>
						<p>
							Bookmark this page for ongoing reporting and research, and
							<Dialog.Trigger class="text-link" onclick={showTips}>get in touch</Dialog.Trigger> to share
							story ideas, data, or research leads we should be following.
						</p>
					</div>
					<!-- A second way into the webinar, under the text (wide screens; narrow ones show the
				     webinar card straight after the text anyway). -->
					<div class="intro-actions">
						<a
							class="landing-button intro-cta"
							href={webinar.recording.url}
							target="_blank"
							rel="external noopener"
							onclick={watchWebinar}
						>
							<svg class="play-icon" viewBox="0 0 16 16" aria-hidden="true"
								><path d="M4.5 2.8v10.4L13 8z" /></svg
							>
							Watch the webinar
						</a>
						{#if readingListOn}
							<Dialog.Trigger
								class="landing-button quiet-button"
								onclick={() => (panel = 'reading')}
							>
								<svg viewBox="0 0 20 20" aria-hidden="true"
									><path
										d="M10 5.2C8.4 4 6.2 3.5 3 3.6v11.6c3.2-.1 5.4.4 7 1.6 1.6-1.2 3.8-1.7 7-1.6V3.6c-3.2-.1-5.4.4-7 1.6Z"
									/><path d="M10 5.2v11.6" /></svg
								>
								Reading list
							</Dialog.Trigger>
						{/if}
					</div>
				</section>
			</div>

			<aside class="cards" aria-label="Webinar, letter and getting involved">
				<!-- The webinar recording: the still (YouTube's own thumbnail) opens the player in the
				     panel, so YouTube loads nothing until someone asks to watch. -->
				<div class="card webinar">
					<a
						class="video-still"
						href={webinar.recording.url}
						target="_blank"
						rel="external noopener"
						onclick={watchWebinar}
						aria-label={`Watch the webinar: ${webinar.title}`}
					>
						<img src={thumbnail} alt="" width="1280" height="720" loading="lazy" decoding="async" />
						<span class="play" aria-hidden="true"
							><svg viewBox="0 0 16 16"><path d="M4.5 2.8v10.4L13 8z" /></svg></span
						>
					</a>
					<span class="kicker">Webinar · {webinar.date}, {webinar.time}</span>
					<span class="card-title">{webinar.title}</span>
					<span class="card-text">{webinar.speakers}</span>
					<div class="card-links">
						<a
							class="landing-button card-button"
							href={webinar.recording.url}
							target="_blank"
							rel="external noopener"
							onclick={watchWebinar}>Watch the recording</a
						>
						<a class="card-link" href={webinar.url} target="_blank" rel="external noopener"
							>About the event</a
						>
					</div>
				</div>

				<div class="card article">
					<img
						class="card-image"
						src={launchArticle.image}
						alt={launchArticle.imageAlt}
						width="640"
						height="360"
						decoding="async"
					/>
					<span class="kicker">Introducing the project · 1 December 2026</span>
					<span class="card-title">{launchArticle.title}</span>
					<span class="card-text">{launchArticle.summary}</span>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- thenewhumanitarian.org article -->
					<a class="landing-button card-button" href={launchArticle.url}>Read the article</a>
				</div>

				<!-- Hidden until there is something to link to (editors, 1 December): the op-ed's format
				     and authors aren't settled. Set letterUrl to show it again. -->
				{#if letterUrl}
					<div class="card letter" class:soon={!letterUrl}>
						<span class="kicker">{letterUrl ? 'Op-ed' : 'Op-ed · Coming soon'}</span>
						<div class="letter-row">
							<div class="portrait" style:background-image={`url(${portrait.placeholder})`}>
								<picture>
									<source type="image/avif" srcset={portrait.avif} sizes="4.5rem" />
									<img
										src={portrait.src}
										srcset={portrait.webp}
										sizes="4.5rem"
										alt=""
										width="72"
										height="72"
										loading="lazy"
										decoding="async"
										class:loaded={portraitLoaded}
										use:whenLoaded={() => (portraitLoaded = true)}
									/>
								</picture>
							</div>
							<div class="letter-text">
								<span class="card-title">A letter from Tammam</span>
								{#if letterUrl}
									<a class="landing-button card-button" href={letterUrl}>Read the letter</a>
								{:else}
									<span class="card-text">His letter on the project will be published here.</span>
								{/if}
							</div>
						</div>
					</div>
				{/if}

				<div class="card">
					<span class="kicker">Get involved</span>
					<span class="card-title">Share a tip, idea or lead</span>
					<span class="card-text"
						>The project is just getting started. If you work in this space, or have research,
						stories or ideas to share, we’d love to hear from you.</span
					>
					<Dialog.Trigger class="landing-button card-button" onclick={showTips}
						>Get in touch</Dialog.Trigger
					>
				</div>

				<div class="card updates">
					<span class="kicker">Stay informed</span>
					<span class="card-text"
						>Get The New Humanitarian’s environment and disasters coverage in your inbox.</span
					>
					<NewsletterSignup />
				</div>
			</aside>

			<footer class="footer" {@attach pinCreditWhenItFits}>
				{#key current}
					<span class="credit"
						>Photo:
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={credit.profile} target="_blank" rel="noopener">{credit.name}</a> /
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={credit.page} target="_blank" rel="noopener">{credit.source}</a></span
					>
				{/key}
				<a href="https://www.thenewhumanitarian.org/legal/privacy-policy">Privacy</a>
			</footer>
		</main>
	</div>

	<Dialog.Portal>
		<Dialog.Overlay class="landing-overlay" />
		<!-- Scroll is locked by the effect above (keeps the scrollbar, so nothing shifts). Focus goes
		     back to the button that opened it only after keyboard use, so a mouse close leaves no ring. -->
		<Dialog.Content
			class={panel === 'video' ? 'landing-dialog video-dialog' : 'landing-dialog'}
			preventScroll={false}
			onCloseAutoFocus={(event) => {
				if (!keyboardClose) event.preventDefault();
			}}
		>
			<Dialog.Title class="visually-hidden"
				>{panel === 'reading'
					? 'Reading list'
					: panel === 'video'
						? 'Webinar recording'
						: 'Get in touch'}</Dialog.Title
			>
			<Dialog.Close class="landing-close" aria-label="Close">
				<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
			</Dialog.Close>
			{#if panel === 'reading'}
				<ReadingList />
			{:else if panel === 'video'}
				<WebinarVideo
					id={webinar.recording.id}
					title={webinar.title}
					eventUrl={webinar.url}
					date={webinar.date}
					speakers={webinar.speakers}
				/>
			{:else}
				<GetInvolvedForm stamp={data.formStamp} {form} />
			{/if}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	@font-face {
		font-family: 'Climate Roboto';
		src: url('/fonts/roboto-v29-latin-regular.woff2') format('woff2');
		font-display: swap;
		font-weight: 400;
	}
	@font-face {
		font-family: 'Climate Roboto';
		src: url('/fonts/roboto-v29-latin-700.woff2') format('woff2');
		font-display: swap;
		font-weight: 700;
	}
	@font-face {
		font-family: 'Climate Sectra';
		src: url('/fonts/GT-Sectra-Fine-Regular.woff2') format('woff2');
		font-display: swap;
		font-weight: 400;
	}
	@font-face {
		font-family: 'Climate Sectra';
		src: url('/fonts/GT-Sectra-Fine-Bold.woff2') format('woff2');
		font-display: swap;
		font-weight: 700;
	}

	/* The site sets overflow-x: hidden on html and body, which turns body into a scroll container
	   that never scrolls and stops anything sticking. clip hides sideways overflow without that. */
	:global(html:has(.landing)),
	:global(body:has(.landing)) {
		overflow-x: clip;
		background: #1d1d1b;
	}
	/* Always keep the scrollbar's space, so locking scroll for the panel shifts nothing. */
	:global(html:has(.landing)) {
		scrollbar-gutter: stable;
	}
	:global(html.landing-locked) {
		overflow-y: hidden;
	}
	/* The site-wide body font (Roboto, Open Sans) would make the browser fetch another, unused Roboto
	   file alongside the page's own. */
	:global(body:has(.landing)) {
		font-family: 'Climate Roboto', 'Climate Roboto Fallback', Arial, sans-serif;
	}
	.landing {
		--brand: #9f3e52;
		--brand-hover: #803244;
		--serif: 'Climate Sectra', 'Climate Sectra Fallback', Georgia, serif;
		--sans: 'Climate Roboto', 'Climate Roboto Fallback', Arial, sans-serif;
		--pad-x: clamp(1.1rem, 5vw, 5rem);
		--masthead-height: clamp(4rem, calc(8svh + 0.5rem), 5rem);
		position: relative;
		display: grid;
		grid-template-rows: auto 1fr;
		min-height: 100vh;
		min-height: 100svh;
		color: #fff;
		font: 400 1rem/1.5 var(--sans);
	}
	.landing :where(h1, p) {
		margin: 0;
	}

	/* One focus style: no browser blue, a white ring only for keyboard focus. */
	.landing :global(:focus) {
		outline: none;
		box-shadow: none;
	}
	.landing :global(:focus-visible) {
		outline: 2px solid #fff;
		outline-offset: 3px;
	}

	/* The photos, fixed behind the whole page and shaded towards the text. */
	.scene {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		background: #1d1d1b;
	}
	.scene::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 3;
		background:
			linear-gradient(
				90deg,
				rgb(18 18 14 / 86%) 0%,
				rgb(18 18 14 / 70%) 42%,
				rgb(18 18 14 / 35%) 70%,
				rgb(18 18 14 / 45%) 100%
			),
			linear-gradient(180deg, rgb(18 18 14 / 25%), rgb(18 18 14 / 0%) 25%);
	}
	.slide {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 4s ease-in-out;
	}
	.slide.previous {
		z-index: 1;
		opacity: 1;
		transition: none;
	}
	.slide.current {
		z-index: 2;
		opacity: 1;
	}
	.slide::after {
		content: '';
		position: absolute;
		inset: 0;
		background: rgb(18 18 14 / calc(var(--shade, 0) * 100%));
	}
	.placeholder {
		position: absolute;
		inset: -6%;
		background-size: cover;
		background-position: var(--focus);
		filter: blur(22px);
	}
	.slide picture,
	.slide img {
		position: absolute;
		inset: 0;
	}
	.slide img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: var(--focus);
		opacity: 0;
		transition: opacity 700ms ease;
	}
	.slide img.loaded {
		opacity: 1;
	}

	/* Masthead: the TNH dark bar. */
	/* Stays at the top while the page scrolls. */
	.masthead {
		position: sticky;
		top: 0;
		z-index: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		height: var(--masthead-height);
		padding-inline: max(0.5rem, calc((var(--masthead-height) - 2.75rem) / 2));
		background: rgb(40 40 40 / 90%);
		backdrop-filter: blur(12px);
		box-shadow: inset 0 -1px rgb(255 255 255 / 9%);
	}
	.share {
		justify-self: start;
	}
	/* The share button's box sits on the text edge, like the Get in touch button on the right. */
	.share :global(.share-trigger) {
		margin-left: 0;
	}
	.wordmark img {
		display: block;
		width: clamp(7.5rem, 14vw, 10.3rem);
		height: auto;
	}
	.landing :global(.landing-button) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0.68rem 1.15rem;
		border: 0;
		border-radius: 0;
		background: var(--brand);
		color: #fff;
		font: 700 0.93rem/1.3 var(--sans);
		cursor: pointer;
		transition: background-color 150ms ease;
	}
	.landing :global(.landing-button:hover) {
		background: var(--brand-hover);
	}
	.landing :global(.masthead-cta) {
		justify-self: end;
		min-height: 2.75rem;
	}

	/* Content: the text on the left, the cards beside it. */
	.content {
		--content-top-gap: clamp(1.25rem, 3.5vh, 2.5rem);
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: minmax(0, 40rem) minmax(17rem, 23rem);
		justify-content: space-between;
		align-items: start;
		gap: 2.5rem clamp(2rem, 5vw, 5rem);
		padding: var(--content-top-gap) var(--pad-x) 1.5rem;
		text-shadow: 0 1px 10px rgb(0 0 0 / 35%);
	}
	h1 {
		/* Pull the large type up by its built-in top space, so the letters line up with the first card. */
		margin-top: -0.12em;
		font: 700 clamp(2.6rem, 6vw, 4.6rem) / 1 var(--serif);
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	.lead {
		margin-top: 1rem;
		max-width: 34rem;
		font-size: clamp(1.05rem, 1.6vw, 1.2rem);
		font-weight: 700;
		line-height: 1.45;
	}
	.text {
		margin-top: 1.4rem;
		color: rgb(255 255 255 / 88%);
		font-size: 0.97rem;
		line-height: 1.6;
	}
	.text p + p {
		margin-top: 0.85rem;
	}
	.text a {
		color: #fff;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-color: rgb(255 255 255 / 45%);
		text-underline-offset: 0.2em;
	}
	.text a:hover {
		text-decoration-color: #fff;
	}
	/* "get in touch" in the text opens the same tips form as the buttons, styled as a link. */
	.text :global(.text-link) {
		display: inline;
		padding: 0;
		border: 0;
		background: none;
		color: #fff;
		font: inherit;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-color: rgb(255 255 255 / 45%);
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	.text :global(.text-link:hover) {
		text-decoration-color: #fff;
	}

	/* Cards: dark glass, like the wall's panels. */
	.intro-track {
		grid-area: 1 / 1;
		align-self: stretch;
	}
	.intro {
		position: sticky;
		top: min(
			calc(var(--masthead-height) + var(--content-top-gap)),
			calc(100svh - var(--intro-h, 0px) - 1.5rem)
		);
	}
	.cards {
		grid-column: 2;
		grid-row: 1;
		display: grid;
		gap: 0.85rem;
	}
	.card {
		display: grid;
		gap: 0.35rem;
		padding: 1.05rem 1.15rem 1.15rem;
		border-radius: 0;
		background:
			linear-gradient(160deg, rgb(255 255 255 / 14%), rgb(255 255 255 / 4%) 60%),
			rgb(30 30 28 / 70%);
		backdrop-filter: blur(18px) saturate(150%);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 35%),
			0 18px 50px rgb(0 0 0 / 35%);
		color: #fff;
		text-decoration: none;
		text-shadow: none;
	}
	/* Label across the top like the other cards; portrait and title side by side, top-aligned. */
	.letter-row {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		align-items: start;
		gap: 1rem;
		margin-top: 0.3rem;
	}
	.letter-text {
		display: grid;
		gap: 0.35rem;
	}
	/* The one round element in the cards: an author portrait. */
	.portrait {
		position: relative;
		width: 4.5rem;
		height: 4.5rem;
		overflow: hidden;
		border-radius: 50%;
		background-size: cover;
		box-shadow: 0 0 0 1px rgb(255 255 255 / 25%);
	}
	.portrait img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0;
		transition: opacity 500ms ease;
	}
	.portrait img.loaded {
		opacity: 1;
	}
	.kicker {
		color: #9fe0c4;
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.card-title {
		font: 700 1.25rem/1.2 var(--serif);
	}
	.card-text {
		color: rgb(255 255 255 / 82%);
		font-size: 0.9rem;
		line-height: 1.45;
	}
	/* The whole launch article card opens the article: its one link stretches over the card, so
	   screen readers and the keyboard still meet a single "Read the article". */
	.card.article {
		position: relative;
		cursor: pointer;
	}
	.card.article :global(.card-button)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.card.article:hover :global(.card-button) {
		background: var(--brand-hover);
	}
	.card.article:hover .card-title {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.15em;
	}
	.card.article:hover .card-image {
		filter: brightness(1.08);
	}
	.card.article:has(:global(.card-button:focus-visible)) {
		outline: 2px solid #fff;
		outline-offset: 3px;
	}
	.card.article :global(.card-button:focus-visible) {
		outline: none;
	}
	/* The launch article's header image, across the top of its card. */
	.card-image {
		display: block;
		width: calc(100% + 2.3rem);
		max-width: none;
		height: auto;
		aspect-ratio: 16 / 9;
		margin: -1.05rem -1.15rem 0.55rem;
		object-fit: cover;
		background: rgb(255 255 255 / 6%);
		transition: filter 200ms ease;
	}
	/* The webinar card: the recording's still across the top, like the article's image. */
	.video-still {
		position: relative;
		display: block;
		width: calc(100% + 2.3rem);
		margin: -1.05rem -1.15rem 0.55rem;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		background: rgb(255 255 255 / 6%);
	}
	.video-still img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.video-still .play {
		position: absolute;
		left: 0.75rem;
		bottom: 0.75rem;
		display: grid;
		place-items: center;
		width: 2.6rem;
		height: 2.6rem;
		background: var(--brand);
		box-shadow: 0 6px 18px rgb(0 0 0 / 35%);
	}
	.video-still .play svg {
		width: 1.15rem;
		height: 1.15rem;
		fill: #fff;
	}
	.video-still:hover .play {
		background: var(--brand-hover);
	}
	.video-still:focus {
		outline: none;
	}
	.video-still:focus-visible {
		outline: 2px solid #fff;
		outline-offset: -4px;
	}
	.card-links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1.1rem;
	}
	.card-link {
		margin-top: 0.5rem;
		color: #fff;
		font-size: 0.9rem;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	.card-link:hover {
		color: #9fe0c4;
	}
	.landing .intro-cta .play-icon {
		width: 0.85rem;
		height: 0.85rem;
		fill: currentColor;
		stroke: none;
	}
	.landing .intro-cta:hover .play-icon {
		transform: none;
	}
	.soon .card-title,
	.soon .card-text {
		opacity: 0.85;
	}
	.landing :global(.card-button) {
		justify-self: start;
		margin-top: 0.5rem;
	}
	/* Webinar (burgundy) and reading list (quiet) under the text, the same size. */
	.intro-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin-top: 1.6rem;
	}
	.landing .intro-cta,
	.landing :global(.quiet-button) {
		gap: 0.55rem;
		padding-inline: 1.3rem;
		font-size: 1rem;
	}
	.landing :global(.quiet-button) {
		background: rgb(255 255 255 / 8%);
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 45%);
	}
	.landing :global(.quiet-button:hover) {
		background: rgb(255 255 255 / 16%);
	}
	.landing :global(.quiet-button svg) {
		width: 1.15rem;
		height: 1.15rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.intro-cta svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform 150ms ease;
	}
	.intro-cta:hover svg {
		transform: translateX(3px);
	}
	.updates :global(form) {
		margin-top: 0.4rem;
	}

	.footer {
		grid-column: 1;
		grid-row: 2;
		align-self: end;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.4rem;
		padding-top: 1rem;
		text-shadow: none;
		color: rgb(255 255 255 / 75%);
		font-size: 0.8rem;
	}
	@media (width > 960px) {
		.footer:global(.pinned-credit) {
			grid-row: 1;
			position: sticky;
			bottom: 1.5rem;
		}
	}
	.footer a {
		color: inherit;
	}
	.footer a:hover {
		color: #fff;
	}
	.credit {
		animation: credit-in 900ms ease;
	}
	@keyframes credit-in {
		from {
			opacity: 0;
		}
	}

	/* Get in touch: the tips form in a panel over the page. */
	:global(.landing-overlay) {
		position: fixed;
		inset: 0;
		z-index: 90;
		background: rgb(19 17 15 / 60%);
		backdrop-filter: blur(10px);
	}
	:global(.landing-dialog) {
		position: fixed;
		z-index: 91;
		top: 50%;
		left: 50%;
		translate: -50% -50%;
		width: min(44rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		box-shadow: 0 30px 80px rgb(0 0 0 / 45%);
	}
	/* The recording: wider, dark, and the close button above the video rather than on it. */
	:global(.landing-dialog.video-dialog) {
		width: min(64rem, calc(100vw - 2rem), calc((100dvh - 9rem) * 16 / 9 + 0px));
		min-width: min(20rem, calc(100vw - 2rem));
		overflow: visible;
	}
	:global(.video-dialog .landing-close) {
		top: -2.8rem;
		right: 0;
		background: rgb(255 255 255 / 14%);
		color: #fff;
	}
	:global(.video-dialog .landing-close:hover) {
		background: rgb(255 255 255 / 26%);
	}
	:global(.landing-dialog:focus),
	:global(.landing-dialog:focus-visible) {
		outline: none;
	}
	:global(.landing-close) {
		position: absolute;
		top: 1.1rem;
		right: 0.9rem;
		z-index: 1;
		display: grid;
		place-items: center;
		width: 2.2rem;
		height: 2.2rem;
		border: 0;
		border-radius: 50%;
		background: rgb(40 40 40 / 8%);
		color: #282828;
		cursor: pointer;
	}
	:global(.landing-close:hover) {
		background: rgb(40 40 40 / 16%);
	}
	:global(.landing-close:focus) {
		outline: none;
		box-shadow: none;
	}
	:global(.landing-close:focus-visible) {
		outline: 2px solid #9f3e52;
		outline-offset: 2px;
	}
	:global(.landing-close svg) {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
	}
	:global(.visually-hidden) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 960px) {
		.content {
			grid-template-columns: minmax(0, 42rem);
			justify-content: center;
		}
		.intro-track,
		.cards,
		.footer {
			grid-column: 1;
			grid-row: auto;
		}
		.intro {
			position: static;
		}
		.landing .intro-cta {
			display: none;
		}
		/* Line the header buttons up with the edges of the text column below. */
		.masthead {
			padding-inline: max(var(--pad-x), calc((100% - 42rem) / 2));
		}
		.scene::after {
			background: linear-gradient(
				180deg,
				rgb(18 18 14 / 60%),
				rgb(18 18 14 / 72%) 40%,
				rgb(18 18 14 / 82%)
			);
		}
	}
	@media (max-width: 650px) {
		.landing :global(.masthead-cta) {
			padding: 0.5rem 0.8rem;
			font-size: 0.85rem;
		}
	}
	@media (max-width: 360px) {
		.wordmark img {
			width: 6.25rem;
		}
	}
	@media (prefers-reduced-transparency: reduce) {
		.masthead {
			background: #282828;
			backdrop-filter: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.slide,
		.slide img {
			transition: none;
		}
		.credit {
			animation: none;
		}
	}
</style>
