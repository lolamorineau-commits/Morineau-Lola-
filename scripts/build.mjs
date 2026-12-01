// Bundles the page into ONE self-contained file: dist/index.html (CSS + JS inlined).
// Upload that single file to any host (Netlify drop, GitHub Pages, Vercel, o2switch…).
// A copy goes to docs/ for GitHub Pages.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const js = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['es2020', 'safari15'],
  write: false,
  legalComments: 'none',
});
const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = await readFile('www/style.css', 'utf8');
let html = await readFile('www/index.html', 'utf8');
html = html
  .replace('<link rel="stylesheet" href="style.css" />', () => `<style>${css}</style>`)
  .replace('<script type="module" src="app.js"></script>', () => `<script type="module">${code}</script>`);
await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', html);
// docs/ is what GitHub Pages serves (Settings → Pages → branch, folder /docs)
await mkdir('docs', { recursive: true });
await writeFile('docs/index.html', html);
await writeFile('docs/.nojekyll', '');
console.log(`dist/index.html + docs/index.html  ${(html.length / 1024).toFixed(0)} KB`);
