<script lang="ts">
	import { page } from '$app/state';
	import { diaryPath } from './diary-path';

	const isArabic = $derived(page.route.id?.includes('/ar/'));
	const englishUrl = $derived(diaryPath('en', page.params.slug));
	const arabicUrl = $derived(diaryPath('ar', page.params.slug));

	function handleChange(event: Event) {
		event.preventDefault();
		if (event.target instanceof HTMLSelectElement && event.target.value) {
			window.location.href = event.target.value;
		}
	}
</script>

<nav class="flex items-center justify-end gap-2 bg-transparent px-2 py-1 sm:px-0">
	<label for="lang-switcher" class="sr-only">Language selector</label>
	<select
		id="lang-switcher"
		class="appearance-none bg-transparent px-3 py-2 pr-6 text-xs text-lebblack focus:border-burgundy focus:outline-hidden focus:ring-2 focus:ring-burgundy sm:pr-8 sm:text-base cursor-pointer"
		onchange={handleChange}
	>
		<option value={englishUrl} selected={!isArabic}>English</option>
		<option value={arabicUrl} selected={isArabic}>العربية</option>
	</select>
</nav>
