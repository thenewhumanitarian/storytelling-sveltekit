/*
 * The landing page's reading list: research and analysis worth reading alongside the project.
 * Compiled by Jessica (1 December 2026), newest first. Publisher, format and date checked against
 * each source's own page where it could be read (BMJ, ScienceDirect and SSRN block automated
 * checks; their details come from the list, the journal's ISSN and the BMJ page read earlier).
 *
 * To add one, copy an entry. `kind` decides which filter it sits under; `format` is the label
 * shown ("Report", "Editorial"...). Other formats (podcasts, film) can get their own kind.
 */

export type ReadingKind = 'academic' | 'report' | 'analysis';

export type Reading = {
	title: string;
	author: string;
	/** Who published it: the journal, organisation or outlet. */
	source: string;
	/** What kind of piece, as shown: "Journal article", "Report", "Editorial"... */
	format: string;
	kind: ReadingKind;
	/** Shown as written: "November 2026", or just the year when that's all there is. */
	date: string;
	url: string;
};

/** The filters, in the order they show. */
export const readingKinds: { kind: ReadingKind; label: string }[] = [
	{ kind: 'academic', label: 'Academic' },
	{ kind: 'report', label: 'Reports' },
	{ kind: 'analysis', label: 'Analysis and news' }
];

export const readingList: Reading[] = [
	{
		title:
			'Environmental War Crimes: How Israel’s military assault has turned Gaza into a toxic wasteland, threatening human survival',
		author: 'Lama Abdul Samad, Martin Butcher and Gabriel Naumann',
		source: 'Oxfam, with the Conflict and Environment Observatory',
		format: 'Report',
		kind: 'report',
		date: 'November 2026',
		url: 'https://www.oxfam.org/en/research/environmental-war-crimes'
	},
	{
		title:
			'Beyond the blast radius: Climate harm and IHL’s “widespread, long-term and severe” threshold for absolutely prohibited environmental damage',
		author: 'Giorgia Pane',
		source: 'ICRC Humanitarian Law & Policy blog',
		format: 'Analysis',
		kind: 'analysis',
		date: 'November 2026',
		url: 'https://blogs.icrc.org/law-and-policy/2026/11/19/beyond-the-blast-radius-climate-harm-and-ihls-widespread-long-term-and-severe-threshold-for-absolutely-prohibited-environmental-damage'
	},
	{
		title: 'Measuring the impact of conflict on the climate',
		author: 'Benjamin Neimark',
		source: 'The BMJ',
		format: 'Editorial',
		kind: 'academic',
		date: 'October 2026',
		url: 'https://www.bmj.com/content/395/bmj-2026-101023'
	},
	{
		title:
			'Protected Nature in Armed Conflict: Analysis and Selected Case Studies on War and Conservation',
		author: 'Marie Schellens, Christina Parandii, Genevieve Hull and Wim Zwijnenburg',
		source: 'PAX',
		format: 'Report',
		kind: 'report',
		date: 'October 2026',
		url: 'https://paxforpeace.nl/publications/protected-nature-in-armed-conflict'
	},
	{
		title: 'Militaries and conflict: Critical gaps in climate action',
		author: 'Grace Alexander',
		source: 'Conflict and Environment Observatory',
		format: 'Report',
		kind: 'report',
		date: 'October 2026',
		url: 'https://ceobs.org/militaries-and-conflict-critical-gaps-in-climate-action'
	},
	{
		title: 'From conflict to climate crisis: How wars shape the future environment',
		author: 'Doorgha Ragoobur, Sarah A. Saran and Soroush Abolfathi',
		source: 'Journal of Environmental Management',
		format: 'Journal article',
		kind: 'academic',
		date: '2026',
		url: 'https://www.sciencedirect.com/science/article/pii/S0301479726011527'
	},
	{
		title: 'Climate Damage Caused by Russia’s War in Ukraine, 24 February 2022–23 February 2026',
		author: 'Lennard de Klerk et al.',
		source: 'Initiative on GHG Accounting of War',
		format: 'Report',
		kind: 'report',
		date: 'February 2026',
		url: 'https://en.ecoaction.org.ua/wp-content/uploads/2026/02/Climate-Damage-Caused-by-War-48-months_ENs.pdf'
	},
	{
		title: 'The contribution of armed forces and war to climate change',
		author: 'Neta C. Crawford',
		source: 'One Earth',
		format: 'Comment',
		kind: 'academic',
		date: 'December 2025',
		url: 'https://research-portal.st-andrews.ac.uk/en/publications/the-contribution-of-armed-forces-and-war-to-climate-change'
	},
	{
		title: 'Ukraine to claim $44bn in climate damages from Russia',
		author: 'Chris Murphy',
		source: 'The War On Climate',
		format: 'News',
		kind: 'analysis',
		date: 'November 2025',
		url: 'https://www.thewaronclimate.org/news/ukraine-to-claim-44bn-in-climate-damages/'
	},
	{
		title:
			'War on the Climate: A Multitemporal Study of Greenhouse Gas Emissions of the Israel-Gaza Conflict',
		author:
			'Benjamin Neimark, Frederick Out-Larbi, Reuben Larbi, Patrick Bigger, Linsey Cottrell, Lennard de Klerk and Mykola Shlapak',
		source: 'SSRN',
		format: 'Preprint',
		kind: 'academic',
		date: '2025',
		url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5274707'
	},
	{
		title: 'Militarism: A Leading Cause of Environmental and Climate Crises',
		author: 'Manabendra Nath Bera',
		source: 'International Union of Scientists',
		format: 'Commentary',
		kind: 'analysis',
		date: 'April 2025',
		url: 'https://www.iuscientists.org/militarism-and-climate-crises/'
	},
	{
		title: 'Impact of war on the environment: Ecocide',
		author: 'Yohannes Desalegn Wirtu and Umer Abdela',
		source: 'Frontiers in Environmental Science',
		format: 'Review article',
		kind: 'academic',
		date: 'February 2025',
		url: 'https://doi.org/10.3389/fenvs.2025.1539520'
	},
	{
		title: 'Confronting military greenhouse gas emissions',
		author: 'Benjamin Neimark et al.',
		source: 'Queen Mary University of London',
		format: 'Policy brief',
		kind: 'report',
		date: '2024',
		// The brief's own page: the PDF link on the original list moved and now returns 404.
		url: 'https://www.qmul.ac.uk/business-school/research/military-emissions/'
	},
	{
		title: 'Climate Collateral: How military spending accelerates climate breakdown',
		author: 'Mark Akkerman et al.',
		source: 'Transnational Institute, Stop Wapenhandel and Tipping Point North South',
		format: 'Report',
		kind: 'report',
		date: '2022',
		url: 'https://transformdefence.org/publication/climate-collateral-how-military-spending-accelerates-climate-breakdown/'
	}
];
