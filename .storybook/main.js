/** @type { import('@storybook/sveltekit').StorybookConfig } */
const config = {
	stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|ts|svelte)'],
	addons: ['@chromatic-com/storybook', '@storybook/addon-docs'],
	framework: {
		name: '@storybook/sveltekit',
		options: {}
	}
};
export default config;
