import '../site-config.js';
import { copyFile, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { escape, localizeEnglish } from './localize-html.mjs';
import { publicCampaignHtml, campaignRedirectHtml, campaignRouting, campaignAssetVersions } from './campaign-state.mjs';

const config = globalThis.BGSiteConfig;
const { origin, pages } = config;
// Derive temporary routing from the same central state; preserve all other settings.
for (const name of ['firebase.json', 'vercel.json']) {
  const before = await readFile(name, 'utf8');
  const rules = JSON.parse(before);
  const next = name === 'firebase.json'
    ? { ...rules, hosting: rules.hosting.map(host => campaignRouting(host, config, true)) }
    : campaignRouting(rules, config);
  if (JSON.stringify(next) !== JSON.stringify(rules)) await writeFile(name, JSON.stringify(next, null, 2) + '\n');
}
const publicRoot = path.resolve('public');
const outputRoot = path.join(publicRoot, 'localized-pages');
await rm(publicRoot, { recursive: true, force: true });
await mkdir(publicRoot, { recursive: true });

for (const directory of ['_ds', 'assets']) {
  await cp(directory, path.join(publicRoot, directory), { recursive: true });
}
const rootEntries = await readdir('.', { withFileTypes: true });
for (const entry of rootEntries) {
  if (entry.isFile() && !entry.name.startsWith('.') &&
      (/\.(?:html|css|js|png|jpg|jpeg|webp|svg|ico|mp4)$/i.test(entry.name) || ['robots.txt', 'sitemap.xml'].includes(entry.name))) {
    if (/\.html$/i.test(entry.name)) {
      const html = await readFile(entry.name, 'utf8');
      await writeFile(path.join(publicRoot, entry.name), entry.name === 'campanha.dc.html' && !config.campaign.active
        ? campaignRedirectHtml(false, config) : campaignAssetVersions(publicCampaignHtml(html, config), config), 'utf8');
    } else await copyFile(entry.name, path.join(publicRoot, entry.name));
  }
}

const head = (ptPath, page, english) => {
  const route = english ? page.en : ptPath;
  const seo = english ? page.english : page.pt;
  return [
    `<title>${escape(seo[0])}</title>`,
    '<link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-best-gym-square-v1.png">',
    `<meta name="description" content="${escape(seo[1])}">`,
    `<link rel="canonical" href="${origin}${route}">`,
    `<link rel="alternate" hreflang="pt-PT" href="${origin}${ptPath}">`,
    `<link rel="alternate" hreflang="en" href="${origin}${page.en}">`,
    `<link rel="alternate" hreflang="x-default" href="${origin}${ptPath}">`,
    `<meta property="og:title" content="${escape(seo[0])}">`,
    `<meta property="og:description" content="${escape(seo[1])}">`,
    `<meta property="og:url" content="${origin}${route}">`,
    `<meta property="og:locale" content="${english ? 'en_GB' : 'pt_PT'}">`,
    `<meta property="og:locale:alternate" content="${english ? 'pt_PT' : 'en_GB'}">`
  ].join('\n');
};

for (const [ptPath, page] of Object.entries(pages)) {
  const basename = page.source || (ptPath === '/' ? 'index' : ptPath.slice(1));
  const source = await readFile(`${basename}.dc.html`, 'utf8');
  for (const english of [false, true]) {
    const locale = english ? 'en' : 'pt';
    let localized = source
      .replace('<html>', `<html lang="${english ? 'en' : 'pt-PT'}" data-locale="${locale}">`)
      .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n${head(ptPath, page, english)}`);
    if (english) localized = localizeEnglish(localized, page.en, config);
    localized = ptPath === '/campanha' && !config.campaign.active
      ? campaignRedirectHtml(english, config) : campaignAssetVersions(publicCampaignHtml(localized, config), config);
    const folder = path.join(outputRoot, locale);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, `${basename}.html`), localized, 'utf8');
    // Directory index files also work on ordinary static hosts without Vercel rewrites.
    const route = english ? page.en : ptPath;
    const portableFolder = path.join(publicRoot, route.replace(/^\/+|\/+$/g, ''));
    await mkdir(portableFolder, { recursive: true });
    await writeFile(path.join(portableFolder, 'index.html'), localized, 'utf8');
  }
}

await import('./generate-sitemap.mjs');
await copyFile(path.join(outputRoot, 'pt', 'index.html'), path.join(publicRoot, 'index.html'));
await copyFile('sitemap.xml', path.join(publicRoot, 'sitemap.xml'));
await copyFile(path.join('assets', 'favicon-best-gym-square-v1.ico'), path.join(publicRoot, 'favicon.ico'));
await writeFile(path.join(publicRoot, '.image-slots.state.json'), '{}\n', 'utf8');
console.log(`Generated ${Object.keys(pages).length * 2} localized HTML documents.`);
