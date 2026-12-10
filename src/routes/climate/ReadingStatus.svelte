<script lang="ts">
	let { status }: { status: '' | 'Read' | 'Unread' } = $props();
</script>

<span class={['reading-status', { unread: status === 'Unread' }]}>{status}</span>

<style>
	.reading-status {
		display: flex;
		align-items: center;
		gap: 0.45em;
		min-height: 1.4em;
		margin-bottom: 0.35em;
		color: #59524e;
		font:
			700 0.85rem/1.4 'Climate Roboto',
			Roboto,
			Arial,
			sans-serif;
	}
	.unread {
		color: #9f3e52;
	}
	.unread::before {
		content: '';
		width: 0.5em;
		height: 0.5em;
		border-radius: 50%;
		background: currentColor;
	}
	@media (prefers-reduced-motion: no-preference) {
		.unread::before {
			animation: breathe 4s ease-in-out infinite;
		}
	}
	@keyframes breathe {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.6;
		}
	}
</style>
