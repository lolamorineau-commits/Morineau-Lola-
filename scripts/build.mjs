// Bundles each version into ONE self-contained HTML file (CSS + JS inlined):
//   V1 « Traverse l'écran » → dist/index.html
//   V2 « Prends ta place »  → dist/v2/index.html (+ dist/v2/assets/ : vidéo, portrait, captures)
// Upload the dist/ folder (or just the HTML file you need) to any host.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

// Images under assets/ (in the HTML or in config.js) are embedded, so the page stays one file.
async function inlineImages(html, dir) {
  const refs = [...new Set([...html.matchAll(/(["'])(assets\/[^"']+\.(?:jpe?g|png|webp))\1/gi)].map((m) => m[2]))];
  for (const ref of refs) {
    if (!existsSync(`${dir}/${ref}`)) continue;
    const ext = ref.split('.').pop().toLowerCase();
    const uri = `data:${MIME[ext]};base64,${(await readFile(`${dir}/${ref}`)).toString('base64')}`;
    html = html.replaceAll(`"${ref}"`, `"${uri}"`).replaceAll(`'${ref}'`, `'${uri}'`);
  }
  return html;
}

async function bundle({ entry, dir, out, inline = false }) {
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
  if (inline) html = await inlineImages(html, dir);
  await mkdir(out.replace(/\/[^/]+$/, ''), { recursive: true });
  await writeFile(out, html);
  console.log(`${out}  ${(html.length / 1024).toFixed(0)} KB`);
}

await bundle({ entry: 'src/main.js', dir: 'www', out: 'dist/index.html' });
await bundle({ entry: 'v2/src/main.js', dir: 'v2', out: 'dist/v2/index.html', inline: true });
if (existsSync('v2/assets')) {
  await cp('v2/assets', 'dist/v2/assets', { recursive: true, filter: (src) => !src.endsWith('.gitkeep') });
}
