<script lang="ts">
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
	title={button ? undefined : title}
	onclick={(event) => record(event, url)}
	onauxclick={(event) => record(event, url)}
>
	{#if button}Read more <svg
			aria-hidden="true"
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			stroke-linejoin="round"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg
		>{:else}{title}{/if}
</a>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	a {
		color: inherit;
		text-decoration: none;
	}
	a:not(.button):hover,
	a:not(.button):focus-visible {
		color: #9f3e52;
	}
	a:focus-visible {
		outline: 2px solid #282828;
		outline-offset: 2px;
	}
	.button {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-inline-start: auto;
		width: fit-content;
		gap: 12px;
		min-height: 44px;
		margin-top: 20px;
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
