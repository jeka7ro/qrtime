const crypto = require('crypto');

const CONSUMER_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.be', 'hotmail.fr', 'hotmail.nl',
  'outlook.com', 'outlook.be', 'outlook.fr', 'live.com', 'live.be', 'live.fr', 'live.nl',
  'msn.com', 'yahoo.com', 'yahoo.fr', 'yahoo.be', 'yahoo.nl', 'icloud.com', 'me.com',
  'mac.com', 'skynet.be', 'telenet.be', 'proximus.be', 'scarlet.be', 'voo.be',
  'proton.me', 'protonmail.com', 'gmx.com', 'gmx.net', 'gmx.de', 'aol.com', 'mail.com'
]);

const FUNCTIONAL_PREFIXES = new Set([
  'info', 'contact', 'bonjour', 'hello', 'hallo', 'accueil', 'welcome', 'reception',
  'office', 'bureau', 'admin', 'administration', 'administratie', 'sales', 'ventes',
  'verkoop', 'commercial', 'commercieel', 'support', 'helpdesk', 'service', 'services',
  'team', 'equipe', 'hr', 'rh', 'jobs', 'recrutement', 'werving', 'comptabilite',
  'compta', 'boekhouding', 'accounting', 'facturation', 'facturatie', 'billing',
  'finance', 'legal', 'gdpr', 'rgpd', 'avg', 'privacy', 'direction', 'directie',
  'management', 'beheer', 'secretariat', 'secretariaat', 'general', 'algemeen',
  'reservation', 'reservations', 'reservaties', 'booking', 'bookings', 'events',
  'marketing', 'press', 'presse', 'pers', 'shop', 'store', 'winkel', 'atelier',
  'cuisine', 'keuken', 'chantier', 'werf', 'planning', 'dispatch', 'logistique',
  'logistiek', 'klanten', 'client', 'clients', 'commande', 'bestellingen'
]);

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

function getSecret(explicitSecret) {
  return explicitSecret || process.env.JWT_SECRET || 'harvey-fallback-hmac-secret';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function classifyRecipientEmail(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email || !EMAIL_RE.test(email)) {
    return { email, valid: false, isGenericB2B: false, reason: 'INVALID' };
  }

  const [localPart, domain] = email.split('@');
  if (CONSUMER_DOMAINS.has(domain)) {
    return { email, domain, valid: true, isGenericB2B: false, reason: 'PERSONAL_CONSUMER' };
  }

  const headToken = (localPart.split(/[._+-]/)[0] || '').replace(/\d+$/, '');
  if (FUNCTIONAL_PREFIXES.has(headToken)) {
    return { email, domain, valid: true, isGenericB2B: true, reason: 'GENERIC_FUNCTIONAL' };
  }

  return { email, domain, valid: true, isGenericB2B: false, reason: 'NAMED_OR_AMBIGUOUS' };
}

function filterCompliantRecipients(emails, { b2bGenericOnly = true } = {}) {
  const list = Array.isArray(emails) ? emails : [emails];
  const allowed = [];
  const blocked = [];

  for (const raw of list) {
    const cls = classifyRecipientEmail(raw);
    if (!cls.valid) continue;
    if (b2bGenericOnly && !cls.isGenericB2B) {
      blocked.push({ email: cls.email, reason: cls.reason });
      continue;
    }
    allowed.push(cls.email);
  }

  return { allowed, blocked };
}

function createUnsubscribeToken({ email, leadId = null, lang = 'fr', secret = null }) {
  const payload = {
    s: 'harvey_unsub',
    e: String(email || '').trim().toLowerCase(),
    l: leadId ? Number(leadId) : null,
    g: String(lang || 'fr').toLowerCase(),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret(secret)).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyUnsubscribeToken(token, secret = null) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto.createHmac('sha256', getSecret(secret)).update(encoded).digest('base64url');
  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length || !crypto.timingSafeEqual(bufProvided, bufExpected)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (parsed?.s !== 'harvey_unsub' || !parsed?.e) return null;
    return {
      email: String(parsed.e).toLowerCase(),
      leadId: parsed.l || null,
      lang: parsed.g || 'fr',
    };
  } catch {
    return null;
  }
}

function buildUnsubscribeUrl({ email, leadId = null, lang = 'fr', baseUrl = null, secret = null }) {
  const domain = process.env.BASE_DOMAIN || 'qrtime.be';
  const configured = baseUrl || (process.env.PUBLIC_API_URL && !process.env.PUBLIC_API_URL.includes('localhost')
    ? process.env.PUBLIC_API_URL
    : `https://${domain}`);
  const cleanBase = String(configured).replace(/\/+$/, '');
  const token = createUnsubscribeToken({ email, leadId, lang, secret });
  return `${cleanBase}/api/harvey/unsubscribe?token=${encodeURIComponent(token)}`;
}

const FOOTER_COPY = {
  fr: {
    sourceNote: 'Source des données (Art. 14 RGPD) : coordonnées professionnelles publiques collectées depuis le site web de l’entreprise ou annuaires publics B2B.',
    unsubPrompt: 'Si vous ne souhaitez plus recevoir nos messages d’information :',
    unsubAction: 'Se désabonner en 1 clic',
    vatLabel: 'TVA / BCE',
  },
  nl: {
    sourceNote: 'Gegevensbron (Art. 14 AVG): openbare professionele bedrijfsgegevens verzameld via de bedrijfswebsite of openbare B2B-gidsen.',
    unsubPrompt: 'Wenst u geen verdere commerciële berichten te ontvangen:',
    unsubAction: 'Uitschrijven met 1 klik',
    vatLabel: 'BTW / KBO',
  },
  de: {
    sourceNote: 'Datenquelle (Art. 14 DSGVO): öffentlich zugängliche geschäftliche Kontaktdaten von der Unternehmenswebsite oder aus B2B-Verzeichnissen.',
    unsubPrompt: 'Wenn Sie keine weiteren Informationen erhalten möchten:',
    unsubAction: 'Mit 1 Klick abmelden',
    vatLabel: 'USt / Unternehmensnr.',
  },
  en: {
    sourceNote: 'Data source (Art. 14 GDPR): publicly available business contact details collected from the company website or public B2B directories.',
    unsubPrompt: 'If you no longer wish to receive messages from us:',
    unsubAction: 'Unsubscribe in 1 click',
    vatLabel: 'VAT / CBE',
  },
};

function buildLegalFooterHtml({ companyName, lang = 'fr', settings = {}, unsubscribeUrl }) {
  const l = ['fr', 'nl', 'de', 'en'].includes((lang || '').toLowerCase()) ? lang.toLowerCase() : 'fr';
  const c = FOOTER_COPY[l];
  const entityName = escapeHtml(settings.legal_entity_name || settings.sender_name || 'QR Time');
  const senderEmail = escapeHtml(settings.sender_email || 'contact@qrtime.be');
  const vat = settings.legal_vat_number ? ` &bull; ${c.vatLabel} : ${escapeHtml(settings.legal_vat_number)}` : '';
  const addr = settings.legal_address ? `<div style="margin-top: 4px;">${escapeHtml(settings.legal_address)}</div>` : '';
  const safeCo = escapeHtml(companyName || 'Votre entreprise');
  const unsubLink = unsubscribeUrl
    ? `<a href="${escapeHtml(unsubscribeUrl)}" target="_blank" style="color: #2563eb; font-weight: 700; text-decoration: underline;">${c.unsubAction}</a>`
    : `<a href="mailto:${senderEmail}?subject=Unsubscribe" style="color: #2563eb; font-weight: 700; text-decoration: underline;">${c.unsubAction}</a>`;

  return `
            <td align="center" style="background-color: #f8fafc; padding: 22px 28px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #edf2f7; line-height: 1.65;">
              <div style="font-weight: 700; color: #334155;">${entityName}${vat} &bull; <a href="mailto:${senderEmail}" style="color: #2563eb; text-decoration: none;">${senderEmail}</a></div>
              ${addr}
              <div style="margin-top: 6px; color: #64748b;">${c.sourceNote}</div>
              <div style="margin-top: 6px;">${safeCo} &bull; ${c.unsubPrompt} ${unsubLink}</div>
            </td>`;
}

const CONFIRM_COPY = {
  fr: {
    title: 'Désabonnement confirmé',
    desc: (em) => `L’adresse <strong>${em}</strong> a été retirée immédiatement de notre liste de prospection (Art. 21 RGPD). Aucun autre e-mail ne vous sera envoyé.`,
    back: 'Retour vers qrtime.be',
  },
  nl: {
    title: 'Uitschrijving bevestigd',
    desc: (em) => `Het e-mailadres <strong>${em}</strong> is onmiddellijk verwijderd uit onze prospectielijst (Art. 21 AVG). U ontvangt geen e-mails meer van ons.`,
    back: 'Terug naar qrtime.be',
  },
  de: {
    title: 'Abmeldung bestätigt',
    desc: (em) => `Die Adresse <strong>${em}</strong> wurde umgehend aus unserer Kontaktliste entfernt (Art. 21 DSGVO). Sie erhalten keine weiteren E-Mails mehr.`,
    back: 'Zurück zu qrtime.be',
  },
  en: {
    title: 'Unsubscribe Confirmed',
    desc: (em) => `The address <strong>${em}</strong> has been permanently removed from our outreach list (Art. 21 GDPR). You will receive no further emails from us.`,
    back: 'Return to qrtime.be',
  },
};

function renderUnsubscribeConfirmationHtml({ email, lang = 'fr' }) {
  const l = ['fr', 'nl', 'de', 'en'].includes((lang || '').toLowerCase()) ? lang.toLowerCase() : 'fr';
  const c = CONFIRM_COPY[l];
  const safeEmail = escapeHtml(email || '');

  return `<!doctype html>
<html lang="${l}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(c.title)} — QR Time</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; color: #0f172a; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; box-sizing: border-box; }
    .card { max-width: 480px; width: 100%; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 32px; box-shadow: 0 12px 30px rgba(15,23,42,0.06); text-align: center; }
    .badge { display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: 9999px; background: #dcfce7; color: #166534; font-weight: 800; font-size: 20px; margin-bottom: 16px; }
    h1 { margin: 0 0 12px; font-size: 22px; font-weight: 800; }
    p { margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #475569; word-break: break-word; }
    a { display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 24px; border-radius: 9999px; }
  </style>
</head>
<body>
  <main class="card">
    <div class="badge" aria-hidden="true">&#10003;</div>
    <h1>${escapeHtml(c.title)}</h1>
    <p>${c.desc(safeEmail)}</p>
    <a href="https://qrtime.be">${escapeHtml(c.back)}</a>
  </main>
</body>
</html>`;
}

module.exports = {
  CONSUMER_DOMAINS,
  FUNCTIONAL_PREFIXES,
  classifyRecipientEmail,
  filterCompliantRecipients,
  createUnsubscribeToken,
  verifyUnsubscribeToken,
  buildUnsubscribeUrl,
  buildLegalFooterHtml,
  renderUnsubscribeConfirmationHtml,
  escapeHtml,
};
