const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-key';

const db = require('../db');
const stripeBilling = require('../routes/stripeBilling');
const { createApp, isAllowedOrigin } = require('../server');

async function withServer(app, fn) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
}

test('isAllowedOrigin permits QR Time root, wildcard subdomains, Railway URLs, and localhost while blocking spoofed domains', () => {
  assert.equal(isAllowedOrigin(undefined), true);
  assert.equal(isAllowedOrigin('https://qrtime.be'), true);
  assert.equal(isAllowedOrigin('https://www.qrtime.be'), true);
  assert.equal(isAllowedOrigin('https://brasserie.qrtime.be'), true);
  assert.equal(isAllowedOrigin('https://qrtime-api.up.railway.app'), true);
  assert.equal(isAllowedOrigin('http://qrtimetestbe.localhost:5188'), true);

  // Spoofed/external domains must be blocked
  assert.equal(isAllowedOrigin('https://evil-qrtime.be'), false);
  assert.equal(isAllowedOrigin('https://qrtime.be.attacker.com'), false);
  assert.equal(isAllowedOrigin('https://example.com'), false);
});

test('GET /api/health verifies database connectivity and reports 503 when DB fails', async () => {
  const origQuery = db.query.bind(db);
  try {
    db.query = async (sql) => {
      if (sql.includes('SELECT 1')) return { rows: [{ ok: 1 }] };
      return { rows: [] };
    };
    const appOk = createApp({ dbClient: db });
    await withServer(appOk, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.status, 'ok');
      assert.equal(body.database, 'connected');
    });

    const failingDb = {
      query: async () => {
        throw new Error('ECONNREFUSED');
      },
    };
    const appFail = createApp({ dbClient: failingDb });
    await withServer(appFail, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 503);
      const body = await res.json();
      assert.equal(body.status, 'error');
      assert.equal(body.database, 'disconnected');
    });
  } finally {
    db.query = origQuery;
  }
});

test('GET /api/stripe/config returns Belgian 9.90 EUR rate and configured status without leaking Romanian', async () => {
  const origKey = process.env.STRIPE_SECRET_KEY;
  const origPub = process.env.STRIPE_PUBLISHABLE_KEY;
  delete process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_PUBLISHABLE_KEY;

  const app = express();
  app.use(express.json());
  app.use('/api/stripe', stripeBilling);

  try {
    await withServer(app, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/stripe/config`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.pricePerSeatEur, 9.9);
      assert.equal(data.currency, 'EUR');
      assert.equal(data.configured, false);

      const missingRes = await fetch(`${baseUrl}/api/stripe/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName: '', adminEmail: '' }),
      });
      assert.equal(missingRes.status, 400);
      const missingJson = await missingRes.json();
      assert.doesNotMatch(missingJson.error, /Numele companiei|sunt obligatorii/i);

      const unconfRes = await fetch(`${baseUrl}/api/stripe/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName: 'Test SRL', adminEmail: 'info@test.be', seats: 10 }),
      });
      assert.equal(unconfRes.status, 503);
      const unconfJson = await unconfRes.json();
      assert.match(unconfJson.error, /Stripe/i);
    });
  } finally {
    if (origKey !== undefined) process.env.STRIPE_SECRET_KEY = origKey;
    if (origPub !== undefined) process.env.STRIPE_PUBLISHABLE_KEY = origPub;
  }
});

test('POST /api/stripe/webhook rejects unsigned requests in production', async () => {
  const origEnv = process.env.NODE_ENV;
  const origSec = process.env.STRIPE_WEBHOOK_SECRET;
  process.env.NODE_ENV = 'production';
  delete process.env.STRIPE_WEBHOOK_SECRET;

  const app = express();
  app.use(express.json());
  app.use('/api/stripe', stripeBilling);

  try {
    await withServer(app, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/stripe/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'checkout.session.completed', data: { object: {} } }),
      });
      await res.text();
      assert.ok(res.status >= 400 && res.status < 600);
    });
  } finally {
    if (origEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = origEnv;
    if (origSec !== undefined) process.env.STRIPE_WEBHOOK_SECRET = origSec;
  }
});
