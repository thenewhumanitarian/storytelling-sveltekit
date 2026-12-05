<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import '@knight-lab/timelinejs/dist/css/timeline.css';

	let timelineContainer: HTMLDivElement;
	const sheetId = $derived(page.params.sheetId);

	onMount(() => {
		import('@knight-lab/timelinejs').then(({ Timeline }) => {
			const options = {
				initial_zoom: 3,
				timenav_position: 'bottom',
				font: 'Roboto',
				theme: 'timeline'
			};

			new Timeline(
				timelineContainer,
				`https://docs.google.com/spreadsheets/d/${sheetId}/pubhtml`, // Dynamically use the sheetId
				options
			);
		});
	});
</script>

<div id="timeline--wrapper" bind:this={timelineContainer}></div>

<style>
	#timeline--wrapper {
		aspect-ratio: 1/1;
	}

	@media screen and (max-width: 600px) {
		#timeline--wrapper {
			aspect-ratio: 1/2;
		}
	}
</style>
