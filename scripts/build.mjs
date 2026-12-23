import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createApp } from '../backend/src/app.mjs';
import { copy, projects } from '../backend/src/content.mjs';
import { collectAssets, root } from './assets.mjs';

const assets = await collectAssets();
const manifest = await readFile(join(root, '.openai/hosting.json'), 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return null;
});
if (manifest) {
  const config = JSON.parse(manifest);
  if (!config.project_id || config.static) throw new Error('Expected Worker hosting configuration.');
  await mkdir(join(root, 'dist/.openai'), { recursive: true });
  await writeFile(join(root, 'dist/.openai/hosting.json'), JSON.stringify(config, null, 2));
}
await mkdir(join(root, 'dist/server'), { recursive: true });
const worker = `const portfolio=${JSON.stringify({ copy, projects })};\nconst assets=${JSON.stringify(assets)};\n${createApp.toString()}\nexport default {fetch:createApp({portfolio,loadAsset:async path=>Object.hasOwn(assets,path)?assets[path]:null})};\n`;
await writeFile(join(root, 'dist/server/index.js'), worker);
console.log(`Built frontend + backend Worker: ${Object.keys(assets).length} assets, ${(Buffer.byteLength(worker) / 1024 / 1024).toFixed(2)} MiB. No dependencies required.`);
