// @ts-check
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://image-processing-handbook.github.io',

  // GitHub Pages serves directory URLs, so every route ends in a slash and
  // canonicals, internal links and the sitemap all agree.
  trailingSlash: 'always',

  integrations: [mdx(), sitemap()],

  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },

  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-default',
      },
      wrap: false,
    },
  },

  build: {
    inlineStylesheets: 'auto',
  },
});
