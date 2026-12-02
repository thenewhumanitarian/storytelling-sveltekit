import { onMount } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import { readingList } from './reading-list';

// One key per publisher URL keeps simultaneous opens in different tabs independent.
const prefix = 'tnh-climate:reading:opened:';

export function readingHistory() {
	const opened = new SvelteSet<string>();
	let ready = $state(false);

	onMount(() => {
		function refresh() {
			try {
				for (const { url } of readingList) {
					if (localStorage.getItem(prefix + url) === '1') opened.add(url);
					else opened.delete(url);
				}
			} catch {
				// Storage can be unavailable in private or sandboxed browsing.
			}
			ready = true;
		}
		function changed(event: StorageEvent) {
			if (event.key === null || event.key.startsWith(prefix)) refresh();
		}
		refresh();
		window.addEventListener('storage', changed);
		window.addEventListener('pageshow', refresh);
		return () => {
			window.removeEventListener('storage', changed);
			window.removeEventListener('pageshow', refresh);
		};
	});

	return {
		status(url: string) {
			if (!ready) return '';
			return opened.has(url) ? 'Read' : 'Unread';
		},
		record(event: MouseEvent, url: string) {
			if (event.button !== 0 && event.button !== 1) return;
			opened.add(url);
			try {
				localStorage.setItem(prefix + url, '1');
			} catch {
				// The current view still reflects the reader's action.
			}
		}
	};
}
