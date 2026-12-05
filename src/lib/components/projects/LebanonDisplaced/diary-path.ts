const root = '/stories/2025/05/22/lebanon-displacement-diaries';

export function diaryPath(language: 'en' | 'ar', slug?: string) {
	const section = language === 'ar' ? `${root}/ar` : root;
	return slug ? `${section}/diaries/${encodeURIComponent(slug)}` : `${section}/home`;
}
