import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

async function main() {
  for (const dir of ['assets', 'ports']) {
    const dest = resolve(ROOT, 'public', dir);
    await rm(dest, { recursive: true, force: true });
    await mkdir(dest, { recursive: true });
    await cp(resolve(ROOT, dir), dest, {
      recursive: true,
      filter: (src) => !src.endsWith('.DS_Store') && !src.endsWith('.vsix'),
    });
  }
  console.log('Synced assets/ and ports/ into public/ for Astro static bundle.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
