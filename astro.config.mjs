// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Live address on GitHub Pages. This repo is a project site, so the
  // site lives under the /manish-shah/ path rather than the root.
  // If a custom domain is ever connected, change these two lines:
  // site = that domain, and remove base (or set it to the domain root).
  site: 'https://roshan-shah-7.github.io/manish-shah',
  base: '/manish-shah',
});
