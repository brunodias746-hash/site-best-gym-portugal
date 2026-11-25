import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import '../site-config.js';
import { publicCampaignHtml, campaignRedirectHtml, campaignRouting, campaignAssetVersions } from '../scripts/campaign-state.mjs';
const config = globalThis.BGSiteConfig;
const inactive = { ...config, campaign: { ...config.campaign, active: false } };
const active = { ...config, campaign: { ...config.campaign, active: true }, inactiveCampaignRedirects: [] };
const offer = /14[,.]90|Novembro é o mês|November is the month|inscrição grátis|no joining fee/i;

test('campaign scripts and styles use stable state-specific cache versions', () => {
  const html = '<script src="/site-config.js"></script><script src="theme.js"></script><script src="./campaign-popup-v2.js"></script><link rel="stylesheet" href="theme.css"><a href="/unidades">Ginásios</a>';
  const paused = campaignAssetVersions(html, inactive);
  assert.equal((paused.match(/\?campaign=novembro-2026-paused-v1/g)||[]).length,4);
  assert.equal(campaignAssetVersions(paused, inactive),paused);
  assert.ok(campaignAssetVersions(html,active).includes('novembro-2026-active-v1'));
  assert.ok(paused.includes('<a href="/unidades">Ginásios</a>'));
});

test('inactive build removes every promotional placement and link, retaining original templates', async () => {
  const files = ['index.dc.html', 'Header.dc.html', 'Footer.dc.html', 'inscricao.dc.html', 'unidades.dc.html', 'unidade-valongo.dc.html', 'unidade-famalicao.dc.html'];
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const hidden = publicCampaignHtml(source, inactive);
    assert.ok(!offer.test(hidden), file);
    assert.ok(!/href="\/(?:campanha|en\/campaign)"/.test(hidden), file);
    assert.equal(publicCampaignHtml(source, active), source, 'one active flag restores complete source: ' + file);
    assert.ok(hidden.includes('</body>') && hidden.includes('</html>'), 'template was truncated');
  }
  assert.ok((await readFile('campanha.dc.html','utf8')).includes('data-campaign-field="offer"'));
  assert.ok((await readFile('campaign-popup-v2.js','utf8')).includes('if (!campaign.active) return;'));
});

test('temporary campaign redirects are derived and reversed without changing backend or unrelated rules', () => {
  const original = { rewrites: [{source:'/api/leads',function:{functionId:'existing-function'}}], redirects:[{source:'/registration',destination:'/franchising',statusCode:301}] };
  const paused = campaignRouting(original, inactive);
  assert.deepEqual(paused.rewrites, original.rewrites);
  assert.deepEqual(paused.redirects.slice(1), [{source:'/campanha',destination:'/',statusCode:302},{source:'/en/campaign',destination:'/en/',statusCode:302}]);
  assert.deepEqual(campaignRouting(paused, active), original);
  assert.deepEqual(campaignRouting(paused, inactive), paused, 'rebuilding is idempotent');
  const firebase = campaignRouting({redirects:[]}, inactive, true);
  assert.equal(firebase.redirects[0].regex, '^/campanha$'); assert.equal(firebase.redirects[0].type,302);
});

test('generated HTML, shared imports and direct campaign aliases expose no inactive offer', async () => {
  if (config.campaign.active) return;
  for (const locale of ['pt','en']) for (const name of await readdir('public/localized-pages/'+locale)) {
    const html = await readFile('public/localized-pages/'+locale+'/'+name,'utf8');
    assert.ok(!offer.test(html), locale+'/'+name);
  }
  for(const file of ['campanha.dc.html','campanha/index.html','en/campaign/index.html','localized-pages/pt/campanha.html','localized-pages/en/campanha.html']) {
    const html = await readFile('public/'+file,'utf8'); assert.ok(!offer.test(html));
    assert.ok(html.includes('noindex,follow')); assert.ok(html.includes('http-equiv="refresh"'));
  }
  const sitemap = await readFile('public/sitemap.xml','utf8');
  assert.ok(!sitemap.includes(config.origin+'/campanha') && !sitemap.includes(config.origin+'/en/campaign'));
  assert.ok(sitemap.includes(config.origin+'/trabalhe-connosco'));
  assert.ok(campaignRedirectHtml(true, config).includes('href="/en/"'));
});
