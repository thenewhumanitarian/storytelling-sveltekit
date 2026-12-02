<script lang="ts">
	import arrow from '$lib/assets/climate/arrow--white.svg';
	let {
		title,
		url,
		record,
		button = false
	}: {
		title: string;
		url: string;
		record: (event: MouseEvent, url: string) => void;
		button?: boolean;
	} = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<a
	href={url}
	target="_blank"
	rel="noopener"
	class={{ button }}
	aria-label={button ? `Read more: ${title}` : undefined}
	onclick={(event) => record(event, url)}
	onauxclick={(event) => record(event, url)}
>
	{#if button}Read more <img src={arrow} width="9" height="15" alt="" />{:else}{title}{/if}
</a>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	a {
		color: inherit;
		text-decoration: none;
	}
	a:hover,
	a:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.14em;
	}
	a:focus-visible {
		outline: 2px solid #282828;
		outline-offset: 2px;
	}
	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		justify-self: start;
		width: fit-content;
		gap: 12px;
		min-height: 44px;
		margin-top: 10px;
		padding: 8px 15px;
		background: #9f3e52;
		color: #fff;
		font:
			700 14px/1.4 'Climate Roboto',
			Roboto,
			Arial,
			sans-serif;
	}
	.button:hover,
	.button:focus-visible {
		background: #853346;
		text-decoration: none;
	}
</style>
