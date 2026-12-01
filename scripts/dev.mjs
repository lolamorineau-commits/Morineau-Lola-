// Dev server: serves www/ and rebuilds src/ into /app.js on every request.
import { context } from 'esbuild';

const ctx = await context({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'esm',
  sourcemap: true,
  outfile: 'www/app.js',
});
const { port } = await ctx.serve({ servedir: 'www', port: 5173 });
console.log(`→ http://localhost:${port}`);
