// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://junoxlabs.com',
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor-three', test: /node_modules[\\/]three/ },
              { name: 'vendor-motion', test: /node_modules[\\/](gsap|lenis)/ },
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom)/ },
            ],
          },
        },
      },
    },
  },
});
