const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-key';

const { evaluateModules } = require('../utils/modulesHelper');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { parseRecipients, ensurePublicUrl } = require('../services/emailService');
const harveyService = require('../services/harveyService');

function makeRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test('evaluateModules evaluates booleans and future/past expiration strings without mutating input', () => {
  const past = new Date(Date.now() - 86400_000).toISOString();
  const future = new Date(Date.now() + 86400_000).toISOString();
  const input = { leaves: true, billing: false, erp: past, shifts: future };

  const out = evaluateModules(input);

  assert.equal(out.leaves, true);
  assert.equal(out.billing, false);
  assert.equal(out.erp, false);
  assert.equal(out.shifts, future);
  assert.equal(input.erp, past);
});

test('authenticateToken rejects missing, literal null/undefined, expired, and tampered JWTs', () => {
  for (const header of [undefined, '', 'Bearer null', 'Bearer undefined', 'Bearer invalid.jwt.token']) {
    const res = makeRes();
    let called = false;
    authenticateToken({ headers: header !== undefined ? { authorization: header } : {} }, res, () => {
      called = true;
    });
    assert.equal(called, false);
    assert.equal(res.statusCode, 401);
  }

  const expired = jwt.sign({ id: 1, role: 'SUPERADMIN' }, process.env.JWT_SECRET, { expiresIn: -10 });
  const resExp = makeRes();
  authenticateToken({ headers: { authorization: `Bearer ${expired}` } }, resExp, () => {});
  assert.equal(resExp.statusCode, 401);
  assert.equal(resExp.body.code, 'TOKEN_EXPIRED');
});

test('authenticateToken + requireRole authorize matching roles and forbid mismatched roles', () => {
  const token = jwt.sign({ id: 2, email: 'admin@qrtime.be', role: 'TENANT_ADMIN', tenant_id: 1 }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const resAuth = makeRes();
  let nextAuth = false;

  authenticateToken(req, resAuth, () => {
    nextAuth = true;
  });
  assert.equal(nextAuth, true);
  assert.equal(req.user.tenant_id, 1);

  const resForbidden = makeRes();
  let nextSuper = false;
  requireRole('SUPERADMIN')(req, resForbidden, () => {
    nextSuper = true;
  });
  assert.equal(nextSuper, false);
  assert.equal(resForbidden.statusCode, 403);
  assert.equal(resForbidden.body.code, 'FORBIDDEN');
});

test('parseRecipients deduplicates, splits mixed delimiters, strips brackets/quotes, and filters invalid emails', () => {
  const parsed = parseRecipients(' "Contact@Firma.be" ; <info@firma.be>, invalid@@x\ncontact@firma.be / sales@firma.be ');
  assert.deepEqual(parsed, ['contact@firma.be', 'info@firma.be', 'sales@firma.be']);
});

test('ensurePublicUrl rewrites localhost URLs to tenant production domain and keeps https URLs intact', () => {
  assert.equal(
    ensurePublicUrl('http://localhost:5188/reset-password?token=abc', 'demo'),
    'https://demo.qrtime.be/reset-password?token=abc'
  );
  assert.equal(
    ensurePublicUrl('https://qrtime.be/login', 'demo'),
    'https://qrtime.be/login'
  );
});

test('harveyService.detectLeadLanguage maps Wallonia/Brussels to FR, Flanders/NL (even with Belgium) to NL, Germany to DE', () => {
  assert.equal(harveyService.detectLeadLanguage('Bruxelles', 'Belgium', 'Rue de la Loi 16'), 'fr');
  assert.equal(harveyService.detectLeadLanguage('Liège', 'Belgium', 'Place Saint-Lambert'), 'fr');
  assert.equal(harveyService.detectLeadLanguage('Antwerpen', 'Belgium', 'Meir 24, België'), 'nl');
  assert.equal(harveyService.detectLeadLanguage('Gent', 'BE', 'Korenmarkt, Belgium'), 'nl');
  assert.equal(harveyService.detectLeadLanguage('Berlin', 'Germany', ''), 'de');
});

test('harveyService.formatLeadEmailHtml localizes Belgian FR/NL templates with zero Romanian residues', () => {
  const frMail = harveyService.formatLeadEmailHtml({ company_name: 'Brasserie Test', language: 'fr' });
  assert.match(frMail.html, /<html lang="fr">/);
  assert.match(frMail.html, /qrtime\.be/);
  assert.doesNotMatch(frMail.html, /\b(RON|București|Sediu|Credențiale|CNP)\b/);

  const nlMail = harveyService.formatLeadEmailHtml({ company_name: 'Bakkerij Test', language: 'nl' });
  assert.match(nlMail.html, /<html lang="nl">/);
  assert.match(nlMail.html, /Gratis Proefperiode/);
  assert.doesNotMatch(nlMail.html, /\b(RON|București|Sediu|Credențiale|CNP)\b/);
});
