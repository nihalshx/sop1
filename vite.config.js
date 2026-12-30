import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Replaces <!--@include name--> with the contents of partials/name.html,
// so the header and footer are written once and shared by every page.
const includes = () => ({
  name: 'html-includes',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace(/<!--@include (\w+)-->/g, (_, name) =>
        readFileSync(resolve(import.meta.dirname, 'partials', `${name}.html`), 'utf8'),
      ),
  },
});

export default defineConfig({
  plugins: [includes()],
  build: {
    rollupOptions: {
      input: ['index.html', 'collection.html', 'product.html', 'cart.html'].map((f) =>
        resolve(import.meta.dirname, f),
      ),
    },
  },
});
