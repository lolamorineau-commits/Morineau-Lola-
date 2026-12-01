// Dev server: serves a version's folder and rebuilds its sources into /app.js on every request.
//   npm run dev     → V1 « Traverse l'écran » on http://localhost:5173
//   npm run dev:v2  → V2 « Prends ta place »  on http://localhost:5174
import { context } from 'esbuild';

const v2 = process.argv[2] === 'v2';
const dir = v2 ? 'v2' : 'www';
const ctx = await context({
  entryPoints: [v2 ? 'v2/src/main.js' : 'src/main.js'],
  bundle: true,
  format: 'esm',
  sourcemap: true,
  outfile: `${dir}/app.js`,
});
const { port } = await ctx.serve({ servedir: dir, port: v2 ? 5174 : 5173 });
console.log(`→ http://localhost:${port}`);
