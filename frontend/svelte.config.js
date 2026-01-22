import { mdsvex, escapeSvelte } from 'mdsvex';
import { getSingletonHighlighter } from 'shiki';
import { remarkExtractHeaders } from './remark-extract-headers.js';
import { remarkRemoveSkipTags } from './remark-remove-skip-tag.js';

import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
	preprocess: [vitePreprocess(), mdsvex({
		extensions: ['.md'],
		smartypants: true,
		highlight: {
			// https://joyofcode.xyz/sveltekit-markdown-blog
			highlighter: async (code, lang = 'text') => {
				const highlighter = await getSingletonHighlighter({
					themes: ['catppuccin-latte'],
					langs: ['html', 'javascript', 'typescript', 'python', 'bash', 'diff']
				});
				await highlighter.loadLanguage('html', 'javascript', 'typescript', 'python', 'bash', 'diff');
				const html = escapeSvelte(highlighter.codeToHtml(code, { lang, theme: 'catppuccin-latte' }));
				return `{@html \`${html}\` }`;
			}
		},
		remarkPlugins: [
			remarkRemoveSkipTags, // removes headlines with #skip tag
			remarkExtractHeaders // create Ids for Table of Contents & Anchors
		]
	})],
	kit: {
		adapter: adapter()
	},
	extensions: ['.svelte', '.md']
};

export default config;
