const { test } = require('node:test');
const assert = require('node:assert/strict');
const { matchesHostingOrigin } = require('../functions/hosting-origin.cjs');

test('official and Firebase website origins are accepted directly or through Hosting', () => {
  for (const host of ['bestgym.pt','www.bestgym.pt','bestgym.web.app','bestgym.firebaseapp.com']) {
    const headers = { host, origin: 'https://' + host, 'sec-fetch-site': 'same-origin' };
    assert.equal(matchesHostingOrigin(headers, false), true, host);
    assert.equal(matchesHostingOrigin({ ...headers, host: 'function.internal', 'x-forwarded-host': host }, false), true);
    assert.equal(matchesHostingOrigin({ ...headers, host: 'function.internal' }, false), true);
  }
});

test('foreign sites, mismatched hosts, malformed origins and cross-site metadata are rejected', () => {
  const allowed = { host: 'bestgym.pt', origin: 'https://bestgym.pt', 'sec-fetch-site': 'same-origin' };
  for(const origin of ['https://attacker.example','https://bestgym.pt.attacker.example','https://kiosk.bestgym.pt','http://bestgym.pt','https://bestgym.pt:8443','https://bestgym.pt/path','null','']) {
    assert.equal(matchesHostingOrigin({ ...allowed, origin }, false), false, origin);
  }
  assert.equal(matchesHostingOrigin({ ...allowed, host:'bestgym.web.app' }, false), false);
  assert.equal(matchesHostingOrigin({ ...allowed, 'sec-fetch-site':'cross-site' }, false), false);
  assert.equal(matchesHostingOrigin({ host:'function.internal', origin:'https://bestgym.pt' }, false), false);
});

test('local HTTP origins are allowed only in the emulator and with matching local hosts', () => {
  assert.equal(matchesHostingOrigin({host:'localhost:5000',origin:'http://localhost:5000','sec-fetch-site':'same-origin'}, true), true);
  assert.equal(matchesHostingOrigin({host:'localhost:5000',origin:'http://localhost:5000'}, false), false);
  assert.equal(matchesHostingOrigin({host:'localhost:5000',origin:'http://localhost:5001'}, true), false);
});
