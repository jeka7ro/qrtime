const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-key';

const {
  classifyRecipientEmail,
  filterCompliantRecipients,
  createUnsubscribeToken,
  verifyUnsubscribeToken,
  buildUnsubscribeUrl,
  buildLegalFooterHtml,
  renderUnsubscribeConfirmationHtml,
} = require('../services/harveyCompliance');

test('classifyRecipientEmail allows functional generic corporate B2B inboxes and blocks named or webmail addresses', () => {
  for (const okEmail of [
    'info@brasserie-bruxelles.be',
    'contact@atelier-gent.be',
    'sales@pme-liege.be',
    'accueil@hotel-namur.be',
    'administratie@bouwbedrijf.be',
    'bureau.namur@architectes.be',
    'rh-belgique@groupe-indus.be',
  ]) {
    const res = classifyRecipientEmail(okEmail);
    assert.equal(res.valid, true, okEmail);
    assert.equal(res.isGenericB2B, true, okEmail);
    assert.equal(res.reason, 'GENERIC_FUNCTIONAL', okEmail);
  }

  for (const personalWebmail of [
    'info@gmail.com',
    'jean.dupont@gmail.com',
    'brasserie@skynet.be',
    'contact@telenet.be',
    'atelier@proximus.be',
    'dir@hotmail.be',
    'someone@outlook.com',
  ]) {
    const res = classifyRecipientEmail(personalWebmail);
    assert.equal(res.isGenericB2B, false, personalWebmail);
    assert.equal(res.reason, 'PERSONAL_CONSUMER', personalWebmail);
  }

  for (const namedCorp of [
    'jean.dupont@atelier-gent.be',
    'm.peeters@bouwbedrijf.be',
    'sophie_dubois@pme-liege.be',
    'marc@brasserie-bruxelles.be',
  ]) {
    const res = classifyRecipientEmail(namedCorp);
    assert.equal(res.isGenericB2B, false, namedCorp);
    assert.equal(res.reason, 'NAMED_OR_AMBIGUOUS', namedCorp);
  }
});

test('filterCompliantRecipients isolates generic B2B emails in strict mode and keeps all valid when relaxed', () => {
  const input = ['jean.dupont@firma.be', 'info@firma.be', 'contact@gmail.com', 'sales@firma.be'];

  const strict = filterCompliantRecipients(input, { b2bGenericOnly: true });
  assert.deepEqual(strict.allowed, ['info@firma.be', 'sales@firma.be']);
  assert.equal(strict.blocked.length, 2);
  assert.deepEqual(strict.blocked.map((b) => b.email), ['jean.dupont@firma.be', 'contact@gmail.com']);

  const relaxed = filterCompliantRecipients(input, { b2bGenericOnly: false });
  assert.deepEqual(relaxed.allowed, input);
  assert.equal(relaxed.blocked.length, 0);
});

test('createUnsubscribeToken and verifyUnsubscribeToken authenticate payloads and reject tampering', () => {
  const token = createUnsubscribeToken({ email: 'Info@Firma.be', leadId: 42, lang: 'nl' });
  const decoded = verifyUnsubscribeToken(token);
  assert.equal(decoded.email, 'info@firma.be');
  assert.equal(decoded.leadId, 42);
  assert.equal(decoded.lang, 'nl');

  // Tamper payload character or signature
  const [p, s] = token.split('.');
  const tampered = `${p}.${s.slice(0, -1)}${s.slice(-1) === 'a' ? 'b' : 'a'}`;
  assert.equal(verifyUnsubscribeToken(tampered), null);
  assert.equal(verifyUnsubscribeToken('not.a.valid.token'), null);
  assert.equal(verifyUnsubscribeToken(''), null);
});

test('buildUnsubscribeUrl generates production public URL for emails', () => {
  const url = buildUnsubscribeUrl({
    email: 'contact@entreprise.be',
    leadId: 7,
    lang: 'fr',
    baseUrl: 'https://qrtime.be',
  });
  assert.match(url, /^https:\/\/qrtime\.be\/api\/harvey\/unsubscribe\?token=/);
});

test('buildLegalFooterHtml renders legal entity, BCE/VAT, address, Art. 14 GDPR notice, 1-click opt-out, and escapes XSS', () => {
  const htmlFr = buildLegalFooterHtml({
    companyName: 'Boulangerie <Test>',
    lang: 'fr',
    settings: {
      legal_entity_name: 'QR Time SRL',
      legal_vat_number: 'BE 0123.456.789',
      legal_address: 'Rue de la Loi 16, 1000 Bruxelles',
      sender_email: 'contact@qrtime.be',
    },
    unsubscribeUrl: 'https://qrtime.be/api/harvey/unsubscribe?token=abc',
  });

  assert.match(htmlFr, /QR Time SRL/);
  assert.match(htmlFr, /BE 0123\.456\.789/);
  assert.match(htmlFr, /Rue de la Loi 16, 1000 Bruxelles/);
  assert.match(htmlFr, /Art\. 14/);
  assert.match(htmlFr, /href="https:\/\/qrtime\.be\/api\/harvey\/unsubscribe\?token=abc"/);
  assert.doesNotMatch(htmlFr, /Boulangerie <Test>/);
  assert.match(htmlFr, /Boulangerie &lt;Test&gt;/);

  const htmlNl = buildLegalFooterHtml({
    companyName: 'Bakkerij Gent',
    lang: 'nl',
    settings: { legal_entity_name: 'QR Time BV' },
    unsubscribeUrl: 'https://qrtime.be/api/harvey/unsubscribe?token=xyz',
  });
  assert.match(htmlNl, /Uitschrijven/);
  assert.match(htmlNl, /AVG/);
});

test('renderUnsubscribeConfirmationHtml renders localized confirmation without script injection', () => {
  const html = renderUnsubscribeConfirmationHtml({ email: '<script>x</script>@test.be', lang: 'nl' });
  assert.match(html, /&lt;script&gt;x&lt;\/script&gt;@test\.be/);
  assert.doesNotMatch(html, /<script>x<\/script>/);
  assert.match(html, /Uitschrijving bevestigd/);
});
