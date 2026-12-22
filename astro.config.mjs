import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://your-domain.com',
  trailingSlash: 'always',
  build: {
    assets: 'assets',
  },
  vite: {
    css: {
      preprocessorOptions: {
        css: {
          charset: false,
        },
      },
    },
  },
});