const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-key';

const db = require('../db');
const emailService = require('../services/emailService');
const harveyService = require('../services/harveyService');
const { createUnsubscribeToken } = require('../services/harveyCompliance');

test('formatLeadEmailHtml embeds legal entity info, Art. 14 GDPR source, and signed 1-click unsubscribe link', () => {
  const result = harveyService.formatLeadEmailHtml(
    { id: 12, company_name: 'Brasserie du Parc', email: 'info@brasserieduparc.be', language: 'fr' },
    false,
    {
      sender_name: 'QR Time',
      sender_email: 'contact@qrtime.be',
      legal_entity_name: 'QR Time SRL',
      legal_vat_number: 'BE 0123.456.789',
      legal_address: 'Rue de la Loi 16, 1000 Bruxelles',
    }
  );

  assert.ok(result.unsubscribeUrl);
  assert.match(result.unsubscribeUrl, /\/api\/harvey\/unsubscribe\?token=/);
  assert.match(result.html, /QR Time SRL/);
  assert.match(result.html, /BE 0123\.456\.789/);
  assert.match(result.html, /Art\. 14 RGPD/);
});

test('sendLeadEmail blocks unsubscribed leads and blacklisted emails without calling emailService.sendEmail', async () => {
  const origQuery = db.query.bind(db);
  const origSend = emailService.sendEmail;
  let sendCalls = 0;

  emailService.sendEmail = async () => {
    sendCalls++;
    return { success: true };
  };

  try {
    // 1. Lead explicitly in status='unsubscribed'
    db.query = async (sql) => {
      if (sql.includes('FROM sales_leads WHERE id = $1')) {
        return { rows: [{ id: 10, company_name: 'Cafe X', email: 'info@cafex.be', status: 'unsubscribed', language: 'fr' }] };
      }
      if (sql.includes('FROM sales_settings')) {
        return { rows: [{ sender_name: 'QR Time', sender_email: 'contact@qrtime.be', daily_send_limit: 25, b2b_generic_only: true }] };
      }
      return { rows: [] };
    };
    await assert.rejects(() => harveyService.sendLeadEmail(10), /désabonn|blacklist|Art\. 21/i);
    assert.equal(sendCalls, 0);

    // 2. Active lead whose email matches sales_unsubscribes blacklist table
    db.query = async (sql) => {
      if (sql.includes('FROM sales_leads WHERE id = $1')) {
        return { rows: [{ id: 11, company_name: 'Cafe Y', email: 'info@cafey.be', status: 'pending_review', language: 'fr' }] };
      }
      if (sql.includes('FROM sales_unsubscribes')) {
        return { rows: [{ email: 'info@cafey.be' }] };
      }
      if (sql.includes('FROM sales_settings')) {
        return { rows: [{ sender_name: 'QR Time', sender_email: 'contact@qrtime.be', daily_send_limit: 25, b2b_generic_only: true }] };
      }
      return { rows: [] };
    };
    await assert.rejects(() => harveyService.sendLeadEmail(11), /désabonn|blacklist|Art\. 21/i);
    assert.equal(sendCalls, 0);
  } finally {
    db.query = origQuery;
    emailService.sendEmail = origSend;
  }
});

test('sendLeadEmail blocks named-only B2B emails under Art. XII.13 CDE and passes List-Unsubscribe headers for generic B2B', async () => {
  const origQuery = db.query.bind(db);
  const origSend = emailService.sendEmail;
  let capturedPayload = null;

  emailService.sendEmail = async (payload) => {
    capturedPayload = payload;
    return { success: true, count: 1, recipients: payload.to, messageId: 'msg-1' };
  };

  try {
    // 1. Named personal email only -> blocked under strict B2B mode
    db.query = async (sql) => {
      if (sql.includes('FROM sales_leads WHERE id = $1')) {
        return { rows: [{ id: 20, company_name: 'Atelier Gent', email: 'jan.peeters@ateliergent.be', status: 'pending_review', language: 'nl' }] };
      }
      if (sql.includes('FROM sales_unsubscribes')) return { rows: [] };
      if (sql.includes('FROM sales_settings')) {
        return { rows: [{ sender_name: 'QR Time', sender_email: 'contact@qrtime.be', daily_send_limit: 25, b2b_generic_only: true }] };
      }
      return { rows: [] };
    };
    await assert.rejects(() => harveyService.sendLeadEmail(20), /XII\.13|générique|nomin/i);
    assert.equal(capturedPayload, null);

    // 2. Mixed emails -> keeps ONLY generic info@ and sets List-Unsubscribe headers
    db.query = async (sql) => {
      if (sql.includes('FROM sales_leads WHERE id = $1')) {
        return { rows: [{ id: 21, company_name: 'Atelier Gent', email: 'jan.peeters@ateliergent.be; info@ateliergent.be', status: 'pending_review', language: 'nl' }] };
      }
      if (sql.includes('FROM sales_unsubscribes')) return { rows: [] };
      if (sql.includes('FROM sales_settings')) {
        return {
          rows: [{
            sender_name: 'QR Time',
            sender_email: 'contact@qrtime.be',
            daily_send_limit: 25,
            b2b_generic_only: true,
            legal_entity_name: 'QR Time BV',
            legal_vat_number: 'BE 0123.456.789',
            legal_address: 'Meir 24, 2000 Antwerpen',
          }],
        };
      }
      if (sql.includes('COUNT(*)')) return { rows: [{ count: '0' }] };
      if (sql.includes('UPDATE sales_leads')) return { rows: [{ id: 21, status: 'sent', email: 'jan.peeters@ateliergent.be; info@ateliergent.be' }] };
      return { rows: [] };
    };

    const res = await harveyService.sendLeadEmail(21);
    assert.equal(res.status, 'sent');
    assert.deepEqual(capturedPayload.to, ['info@ateliergent.be']);
    assert.ok(capturedPayload.headers?.['List-Unsubscribe']);
    assert.equal(capturedPayload.headers?.['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
  } finally {
    db.query = origQuery;
    emailService.sendEmail = origSend;
  }
});

test('public /api/harvey/unsubscribe GET & POST record opt-out and reject tampered tokens', async () => {
  const origQuery = db.query.bind(db);
  const queries = [];
  db.query = async (sql, params) => {
    queries.push({ sql, params });
    if (sql.includes('INSERT INTO sales_unsubscribes')) return { rows: [{ id: 1 }] };
    if (sql.includes('UPDATE sales_leads')) return { rows: [{ id: 5 }] };
    return { rows: [] };
  };

  try {
    const publicRouter = require('../routes/harveyPublicRoutes');
    const app = express();
    app.use(express.urlencoded({ extended: false }));
    app.use('/api/harvey', publicRouter);

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    try {
      const validToken = createUnsubscribeToken({ email: 'contact@boulangerie.be', leadId: 5, lang: 'fr' });

      const getRes = await fetch(`http://127.0.0.1:${port}/api/harvey/unsubscribe?token=${encodeURIComponent(validToken)}`);
      assert.equal(getRes.status, 200);
      const html = await getRes.text();
      assert.match(html, /Désabonnement confirmé/);
      assert.ok(queries.some((q) => q.sql.includes('INSERT INTO sales_unsubscribes')));
      assert.ok(queries.some((q) => q.sql.includes("status = 'unsubscribed'")));

      const postRes = await fetch(`http://127.0.0.1:${port}/api/harvey/unsubscribe?token=${encodeURIComponent(validToken)}`, {
        method: 'POST',
      });
      assert.equal(postRes.status, 200);
      const json = await postRes.json();
      assert.equal(json.unsubscribed, true);

      const badRes = await fetch(`http://127.0.0.1:${port}/api/harvey/unsubscribe?token=tampered.token`);
      assert.equal(badRes.status, 400);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    db.query = origQuery;
  }
});

test('updateSettings upserts when sales_settings has 0 rows and persists GDPR/legal fields', async () => {
  const origQuery = db.query.bind(db);
  let inserted = null;
  db.query = async (sql, params) => {
    if (sql.includes('SELECT id FROM sales_settings')) return { rows: [] };
    if (sql.includes('INSERT INTO sales_settings')) {
      inserted = { sql, params };
      return {
        rows: [{
          id: 1,
          sender_name: params[0],
          legal_entity_name: params[5],
          legal_vat_number: params[6],
          legal_address: params[7],
          b2b_generic_only: params[8],
        }],
      };
    }
    return { rows: [] };
  };

  try {
    const saved = await harveyService.updateSettings({
      senderName: 'QR Time',
      senderEmail: 'contact@qrtime.be',
      senderPhone: '+32 2 800 00 00',
      dailySendLimit: 20,
      defaultPitch: 'pontaj_digital',
      legalEntityName: 'QR Time SRL',
      legalVatNumber: 'BE 0123.456.789',
      legalAddress: 'Bruxelles',
      b2bGenericOnly: true,
    });
    assert.ok(inserted);
    assert.equal(saved.legal_entity_name, 'QR Time SRL');
    assert.equal(saved.b2b_generic_only, true);
  } finally {
    db.query = origQuery;
  }
});
