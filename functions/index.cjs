const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const handler = require('./shared/api/leads.js');
const { matchesHostingOrigin } = require('./hosting-origin.cjs');

const resendKey = defineSecret('RESEND_API_KEY');
const sender = defineString('FORM_EMAIL_FROM', { default: 'BEST GYM <formularios@forms.bestgym.pt>' });

exports.bestgymLeads = onRequest({
  region: 'europe-west1',
  secrets: [resendKey],
  cors: false,
  timeoutSeconds: 45,
  maxInstances: 5
}, (req, res) => {
  const emulator = process.env.FUNCTIONS_EMULATOR === 'true';
  const env = {
    RESEND_API_KEY: emulator ? undefined : process.env.RESEND_API_KEY,
    FORM_EMAIL_FROM: sender.value()
  };
  if (req.method !== 'POST' || !req.headers.origin) return handler(req, res, { env });

  if (!matchesHostingOrigin(req.headers, emulator)) {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    return res.status(403).json({ ok: false });
  }

  return handler({
    method: req.method,
    headers: { ...req.headers, host: new URL(req.headers.origin).host },
    query: req.query,
    body: req.body,
    rawBody: req.rawBody,
    socket: req.socket
  }, res, { env });
});
