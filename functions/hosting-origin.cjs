/* Verified connected website hosts. This policy does not configure domains/DNS. */
const hostingHosts = new Set(['bestgym.pt', 'www.bestgym.pt', 'bestgym.web.app', 'bestgym.firebaseapp.com']);

function matchesHostingOrigin(headers, emulator) {
  const { origin, host } = headers;
  const forwardedHost = headers['x-forwarded-host'];
  const fetchSite = headers['sec-fetch-site'];
  if (fetchSite && fetchSite !== 'same-origin') return false;
  try {
    const url = new URL(origin);
    if (url.origin !== origin) return false;
    if (emulator) {
      return url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname) &&
        (url.host === host || url.host === forwardedHost);
    }
    if (url.protocol !== 'https:' || !hostingHosts.has(url.host)) return false;
    if (hostingHosts.has(host)) return url.host === host;
    if (hostingHosts.has(forwardedHost)) return url.host === forwardedHost;
    // Hosting can replace Host when proxying to Functions. Keep Fetch Metadata
    // validation for same-origin browser requests, as in the existing adapter.
    return fetchSite === 'same-origin';
  } catch { return false; }
}
module.exports = { matchesHostingOrigin };
