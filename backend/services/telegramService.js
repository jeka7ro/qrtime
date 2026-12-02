/**
 * Serviciu Notificări Telegram pentru Evenimente SuperAdmin
 * Trimite alerte instantanee la crearea de conturi noi (Demo / Abonament / Stripe / Google)
 * FĂRĂ EMOJI (conform regulilor stricte ale proiectului)
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Trimite un mesaj generic în canalul / chat-ul configurat de Telegram
 */
async function sendTelegramMessage(text, options = {}) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn('[Telegram] Notificarea nu s-a trimis: TELEGRAM_BOT_TOKEN sau TELEGRAM_CHAT_ID lipsesc din .env');
    return { success: false, reason: 'Config lipsa' };
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const body = {
    chat_id: chatId,
    text: text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...options
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000)
    });

    const data = await response.json();
    if (!data.ok) {
      console.error('[Telegram] Eroare API Telegram:', data.description);
      return { success: false, error: data.description };
    }

    return { success: true, messageId: data.result?.message_id };
  } catch (error) {
    console.error('[Telegram] Eroare retea / trimitere:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Notificare formatată la crearea unui cont nou (Demo / Abonament / etc.)
 */
async function sendNewAccountAlert({
  companyName,
  contactName,
  phone,
  email,
  cui,
  address,
  city,
  county,
  employeesCount,
  planName,
  planPrice,
  mode,
  subdomain,
  notes,
  clientIp,
  dpaAccepted,
  initialPassword,
  loginUrl,
  isSuspectDuplicate,
  duplicateReason,
  isPersonalAccount
}) {
  const isPhysical = Boolean(isPersonalAccount) || 
                     (!cui && Boolean(contactName)) ||
                     /persoan[aă]\s+fizic[aă]/i.test(companyName || '') || 
                     /persoan[aă]\s+fizic[aă]/i.test(notes || '') ||
                     /cont\s+personal/i.test(companyName || '');

  const entityLabel = isPhysical ? 'PARTICULIER (B2C)' : 'ENTREPRISE (B2B)';

  const cleanPhone = phone ? String(phone).replace(/[^0-9+]/g, '') : '';
  const waPhone = cleanPhone.startsWith('0') ? '32' + cleanPhone.slice(1) : cleanPhone.replace('+', '');
  const priceDisplay = planPrice ? `${planPrice} EUR` : '9.90 EUR';
  const typeDisplay = mode === 'subscribe' ? 'DEMANDE ABONNEMENT DIRECT' : 'DEMANDE DEMO GRATUITE (15 JOURS)';
  const addressFull = [address, city, county].filter(Boolean).join(', ') || 'Non spécifiée';

  let text = '';
  text += `<b>[NOUVEAU COMPTE CREE - QR TIME]</b>\n`;
  text += `<b>Type Client:</b> <b>${entityLabel}</b>\n`;
  text += `<b>Flux:</b> ${escapeHtml(typeDisplay)}\n`;

  if (isSuspectDuplicate) {
    text += `\n<b>[ALERTE - DOUBLON SUSPECT]</b>\n`;
    text += `<b>Motif:</b> ${escapeHtml(duplicateReason || 'Données récurrentes détectées')}\n`;
  }

  text += `\n<b>${isPhysical ? 'IDENTITE &amp; CONTACT:' : 'ENTREPRISE &amp; CONTACT:'}</b>\n`;
  if (isPhysical) {
    text += `<b>Titulaire / Nom:</b> <b>${escapeHtml(contactName || companyName || 'Non spécifié')}</b>\n`;
    text += `<b>Statut:</b> Particulier (Usage individuel / Sans TVA)\n`;
  } else {
    text += `<b>Entreprise:</b> <b>${escapeHtml(companyName || 'Non spécifiée')}</b>\n`;
    if (cui) {
      text += `<b>N° TVA / BCE:</b> <code>${escapeHtml(cui)}</code>\n`;
    }
    text += `<b>Personne de Contact:</b> <b>${escapeHtml(contactName || 'Non spécifié')}</b>\n`;
  }
  text += `<b>Téléphone Direct:</b> ${cleanPhone ? `<code>${escapeHtml(cleanPhone)}</code>` : 'Non spécifié'}\n`;
  text += `<b>Email:</b> <code>${escapeHtml(email || 'Non spécifié')}</code>\n`;
  text += `<b>Adresse / Siège:</b> ${escapeHtml(addressFull)}\n`;

  text += `\n<b>CONFIGURATION COMPTE:</b>\n`;
  text += `<b>Collaborateurs:</b> ${employeesCount || 10}\n`;
  text += `<b>Tarif estimé:</b> ${escapeHtml(priceDisplay)} / employé\n`;
  if (planName) {
    text += `<b>Offre:</b> ${escapeHtml(planName)}\n`;
  }
  if (subdomain) {
    text += `<b>Sous-domaine:</b> <code>${escapeHtml(subdomain)}</code>\n`;
  }
  if (initialPassword) {
    text += `<b>Mot de passe initial :</b> <code>${escapeHtml(initialPassword)}</code>\n`;
  }
  if (loginUrl) {
    text += `<b>Lien de connexion :</b> <a href="${escapeHtml(loginUrl)}">${escapeHtml(loginUrl)}</a>\n`;
  }

  text += `\n<b>DETAILS TECHNIQUES &amp; CONFORMITE :</b>\n`;
  text += `<b>IP Client :</b> <code>${escapeHtml(clientIp || 'Enregistrée')}</code>\n`;
  text += `<b>DPA Art. 28 RGPD :</b> ${dpaAccepted ? 'Accepté électroniquement' : 'Enregistré'}\n`;
  if (notes) {
    text += `<b>Notes / Message :</b> ${escapeHtml(notes)}\n`;
  }

  // Butoane inline de actiune rapida
  const inlineKeyboard = [];
  const row1 = [];

  if (cleanPhone) {
    const waLoginMessage = encodeURIComponent(
      `Bonjour,\n\n` +
      `Votre compte QR Time pour ${companyName || 'votre entreprise'} est prêt :\n` +
      `Lien : ${loginUrl || `https://${process.env.BASE_DOMAIN || 'qrtime.be'}`}\n` +
      `Email : ${email}\n` +
      (initialPassword ? `Mot de passe initial : ${initialPassword}\n\n` : '\n') +
      `Accédez à votre espace d'administration.`
    );
    row1.push({
      text: 'Envoyer sur WhatsApp',
      url: `https://wa.me/${waPhone}?text=${waLoginMessage}`
    });
  }

  if (loginUrl && loginUrl.startsWith('http')) {
    row1.push({
      text: 'Ouvrir le panneau client',
      url: loginUrl
    });
  }

  if (row1.length > 0) {
    inlineKeyboard.push(row1);
  }

  const options = inlineKeyboard.length > 0 ? {
    reply_markup: {
      inline_keyboard: inlineKeyboard
    }
  } : {};

  return sendTelegramMessage(text, options);
}

module.exports = {
  sendTelegramMessage,
  sendNewAccountAlert
};
