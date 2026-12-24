import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { renderPage } from './src/render.js';
import { siteUrl } from './src/content.js';

const root = import.meta.dirname;

// الصفحات تُبنى كـ HTML ثابت من src/content.js، فتظهر حتى بدون JavaScript
const staticPages = {
  name: 'static-pages',
  transformIndexHtml: {
    order: 'pre',
    handler: (html, ctx) => renderPage(html, ctx.path.includes('/en/') ? 'en' : 'ar'),
  },
};

export default defineConfig({
  base: new URL(siteUrl).pathname,
  plugins: [staticPages],
  build: { rollupOptions: { input: { ar: resolve(root, 'index.html'), en: resolve(root, 'en/index.html') } } },
});
