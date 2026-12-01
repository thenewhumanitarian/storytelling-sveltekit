/*
 * The landing page's reading list: research and analysis worth reading alongside the project.
 * Newest first. To add one, copy an entry; `date` is shown as written ("October 2026").
 * Titles and details as published (checked against the source pages).
 */

export type Reading = {
	title: string;
	author: string;
	/** Where it was published, and what kind of piece. */
	source: string;
	date: string;
	url: string;
};

export const readingList: Reading[] = [
	{
		title: 'Measuring the impact of conflict on the climate',
		author: 'Benjamin Neimark',
		source: 'The BMJ · Editorial',
		date: 'October 2026',
		url: 'https://www.bmj.com/content/bmj/395/bmj-2026-101023.full.pdf'
	},
	{
		title: 'The contribution of armed forces and war to climate change',
		author: 'Neta C. Crawford',
		source: 'One Earth · Comment',
		date: 'December 2025',
		url: 'https://research-portal.st-andrews.ac.uk/en/publications/the-contribution-of-armed-forces-and-war-to-climate-change/'
	}
];
