import { collectAssets } from '../../scripts/assets.mjs';
import { createApp } from './app.mjs';
import { copy, projects } from './content.mjs';

const assets = await collectAssets();

export const fetchPortfolio = createApp({
  portfolio: { copy, projects },
  loadAsset: async path => Object.hasOwn(assets, path) ? assets[path] : null,
});
