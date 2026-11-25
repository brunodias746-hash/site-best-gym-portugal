import { escape, htmlTokens } from './localize-html.mjs';

const campaignPaths = new Set(['/campanha', '/en/campaign']);

// Stable state-specific URLs avoid stale campaign scripts/styles on return visits.
export function campaignAssetVersions(html, { campaign }) {
  const version = encodeURIComponent(campaign.id + (campaign.active ? '-active-v1' : '-paused-v1'));
  return Array.from(htmlTokens(html), token => {
    // The tokenizer deliberately treats complete script blocks as opaque.
    if (token.kind === 'opaque') return token.raw.replace(
      /^(<script\b[^>]*?\bsrc\s*=\s*["'])((?:\.?\/)?(?:site-config\.js|theme\.js|campaign-popup-v2\.js))(["'])/i,
      (_, before, url, quote) => before + url + '?campaign=' + version + quote
    );
    if (token.kind !== 'open') return token.raw;
    const attr = token.name === 'script' ? 'src' : token.name === 'link' ? 'href' : null;
    const value = attr && token.attrs[attr];
    if (value && /^(?:\.?\/)?(?:site-config\.js|theme\.js|theme\.css|campaign-popup-v2\.js)$/.test(value)) {
      return token.update({ [attr]: value + '?campaign=' + version });
    }
    return token.raw;
  }).join('');
}

// Omit inactive promotions from delivered HTML, retaining source templates verbatim.
export function publicCampaignHtml(html, { campaign }) {
  if (campaign.active) return html;
  let depth = 0;
  return Array.from(htmlTokens(html), token => {
    if (depth) {
      if (token.kind === 'open' && !token.void) depth++;
      if (token.kind === 'close') depth--;
      return '';
    }
    if (token.kind === 'open' && (Object.hasOwn(token.attrs, 'data-campaign-placement') ||
        (token.name === 'a' && campaignPaths.has(token.attrs.href)))) {
      if (!token.void) depth = 1;
      return '';
    }
    return token.raw;
  }).join('');
}

export function campaignRedirectHtml(english, { origin, pages }) {
  const target = english ? '/en/' : '/', seo = english ? pages['/'].english : pages['/'].pt;
  return `<!DOCTYPE html>
<html lang="${english ? 'en' : 'pt-PT'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(seo[0])}</title><meta name="robots" content="noindex,follow">
<meta http-equiv="refresh" content="0;url=${target}">
<link rel="canonical" href="${origin}${target}">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-best-gym-square-v1.png">
</head><body><a href="${target}">${english ? 'Go to the homepage' : 'Ir para a página inicial'}</a></body></html>\n`;
}

// Manage only these two temporary redirects. One flag + normal build restores them.
export function campaignRouting(rules, { inactiveCampaignRedirects }, firebase = false) {
  const redirects = (rules.redirects || []).filter(rule => !campaignPaths.has(rule.source) &&
    !['^/campanha$', '^/en/campaign$'].includes(rule.regex));
  redirects.push(...inactiveCampaignRedirects.map(rule => firebase
    ? { regex: '^' + rule.source + '$', destination: rule.destination, type: rule.type }
    : { source: rule.source, destination: rule.destination, statusCode: rule.type }));
  return { ...rules, redirects };
}
