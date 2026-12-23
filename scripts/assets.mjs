import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

export async function collectAssets() {
  const assets = {};
  async function collect(directory, prefix = '') {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const full = join(directory, entry.name);
      const path = `${prefix}/${entry.name}`;
      if (entry.isDirectory()) await collect(full, path);
      else {
        const extension = extname(entry.name);
        if (!types[extension]) throw new Error(`Unsupported frontend asset: ${relative(root, full)}`);
        const binary = ['.png', '.jpg', '.jpeg', '.webp', '.woff2'].includes(extension);
        const contents = await readFile(full);
        assets[path] = { type: types[extension], body: contents.toString(binary ? 'base64' : 'utf8'), base64: binary };
      }
    }
  }
  assets['/index.html'] = { body: await readFile(join(root, 'frontend/index.html'), 'utf8'), type: types['.html'] };
  await collect(join(root, 'frontend/src'), '/src');
  await collect(join(root, 'frontend/public'));
  return assets;
}
