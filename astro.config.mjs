import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import astroIcon from 'astro-icon';

export default defineConfig({
  site: 'https://tuicr.ndjp.net',
  integrations: [react(), astroIcon()],
  vite: {
    plugins: [tailwindcss()],
  },
});
