// Bundles each version into ONE self-contained HTML file (CSS + JS inlined):
//   V1 « Traverse l'écran » → dist/index.html
//   V2 « Prends ta place »  → dist/v2/index.html (+ dist/v2/assets/ : vidéo, portrait, captures)
// Upload the dist/ folder (or just the HTML file you need) to any host.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';

async function bundle({ entry, dir, out }) {
  const js = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    format: 'esm',
    target: ['es2020', 'safari15'],
    write: false,
    legalComments: 'none',
  });
  const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const css = await readFile(`${dir}/style.css`, 'utf8');
  let html = await readFile(`${dir}/index.html`, 'utf8');
  html = html
    .replace('<link rel="stylesheet" href="style.css" />', () => `<style>${css}</style>`)
    .replace('<script type="module" src="app.js"></script>', () => `<script type="module">${code}</script>`);
  await mkdir(out.replace(/\/[^/]+$/, ''), { recursive: true });
  await writeFile(out, html);
  console.log(`${out}  ${(html.length / 1024).toFixed(0)} KB`);
}

await bundle({ entry: 'src/main.js', dir: 'www', out: 'dist/index.html' });
await bundle({ entry: 'v2/src/main.js', dir: 'v2', out: 'dist/v2/index.html' });
if (existsSync('v2/assets')) {
  await cp('v2/assets', 'dist/v2/assets', { recursive: true, filter: (src) => !src.endsWith('.gitkeep') });
}
