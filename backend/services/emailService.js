/**
 * Email Service using Brevo (Sendinblue) Transactional API
 */

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';
const db = require('../db');

/**
 * Convertește URL-urile webp-express în PNG original pentru compatibilitate maximă în clienții de email (Gmail/Outlook)
 */
function sanitizeEmailLogo(url, subdomain = null) {
  const baseDomain = process.env.BASE_DOMAIN || 'qrtime.be';

  if (!url) return null;

  if (url.startsWith('/uploads/') || url.startsWith('uploads/') || url.startsWith('/logos/') || url.startsWith('logos/')) {
    const cleanPath = url.startsWith('/') ? url : `/${url}`;
    return `https://${baseDomain}${cleanPath}`;
  }

  if (url.includes('/webp-express/webp-images/') && url.endsWith('.webp')) {
    return url.replace('/webp-express/webp-images/', '/').replace(/\.webp$/, '');
  }
  return url;
}

/**
 * Asigură că linkurile din emailuri folosesc ÎNTOTDEAUNA domeniul public de producție (NICIODATĂ localhost)
 */
function ensurePublicUrl(url, subdomain = null) {
  if (!url) return url;
  const baseDomain = process.env.BASE_DOMAIN || 'qrtime.be';
  const targetHost = subdomain 
    ? `https://${subdomain}.${baseDomain}` 
    : (process.env.FRONTEND_URL && !process.env.FRONTEND_URL.includes('localhost') ? process.env.FRONTEND_URL : `https://${baseDomain}`);

  if (url.includes('localhost') || url.includes('127.0.0.1')) {
    try {
      const parsed = new URL(url);
      return `${targetHost}${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch (e) {
      return url.replace(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, targetHost);
    }
  }
  return url;
}

/**
 * Extrage și sanitizează toate adresele de email valide dintr-un string sau array
 * Suportă delimitatori multipli: punct și virgulă (;), virgulă (,), slash (/), bară (|), spații, newline
 */
function parseRecipients(to) {
  if (!to) return [];

  const rawList = [];
  if (Array.isArray(to)) {
    to.forEach(item => {
      if (typeof item === 'string') {
        rawList.push(item);
      } else if (item && typeof item === 'object' && item.email) {
        rawList.push(item.email);
      }
    });
  } else if (typeof to === 'string') {
    rawList.push(to);
  } else if (to && typeof to === 'object' && to.email) {
    rawList.push(to.email);
  }

  // Regex email conform standardelor
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  const seen = new Set();
  const validEmails = [];

  for (const item of rawList) {
    if (!item) continue;
    const parts = String(item).split(/[;,\/\|\n\r\s]+/);
    for (let part of parts) {
      part = part.trim().replace(/^<|>$/g, '').replace(/^['"]|['"]$/g, '').toLowerCase();
      if (part && emailRegex.test(part) && !seen.has(part)) {
        seen.add(part);
        validEmails.push(part);
      }
    }
  }

  return validEmails;
}

/**
 * Trimitere email generic prin Brevo
 * Dacă sunt specificate mai multe adrese (ex: separate prin punct și virgulă sau array),
 * trimite către TOATE adresele de email valide.
 */
async function sendEmail({ to, subject, html, text, senderName, headers }) {
  const recipients = parseRecipients(to);

  if (!recipients || recipients.length === 0) {
    throw new Error('Aucune adresse e-mail valide n’a été spécifiée.');
  }

  // Règle stricte : ne jamais envoyer vers des adresses mock/test
  const isMockAddress = (addr) => {
    if (!addr) return true;
    const lower = String(addr).toLowerCase().trim();
    return (
      lower.includes('example.com') ||
      lower.includes('exemplu.ro') ||
      lower.includes('test') ||
      lower.includes('mock') ||
      lower.includes('fake') ||
      lower.includes('andrei.popescu') ||
      lower.includes('demo') ||
      lower.endsWith('.test') ||
      lower.endsWith('.local')
    );
  };

  let apiKey = (process.env.BREVO_API_KEY || '').trim();
  if (!apiKey) {
    try {
      const sRes = await db.query('SELECT brevo_api_key FROM sales_settings ORDER BY id ASC LIMIT 1');
      if (sRes.rows.length > 0 && sRes.rows[0].brevo_api_key) {
        apiKey = sRes.rows[0].brevo_api_key.trim();
      }
    } catch (e) {}
  }
  const senderEmail = process.env.BREVO_SENDER_EMAIL || 'noreply@qrtime.be';
  const name = senderName || process.env.BREVO_SENDER_NAME || 'QR Time';

  if (!apiKey) {
    console.error('[EmailService] BREVO_API_KEY manquant dans .env !');
    throw new Error('Le service e-mail n’est pas configuré.');
  }

  const results = [];
  const errors = [];

  for (const singleEmail of recipients) {
    if (isMockAddress(singleEmail)) {
      console.log(`[EmailService] Adresse test ignorée (${singleEmail}).`);
      results.push({ email: singleEmail, success: true, messageId: 'mock-suppressed-' + Date.now() });
      continue;
    }

    const payload = {
      sender: {
        name: name,
        email: senderEmail
      },
      to: [{ email: singleEmail }],
      subject: subject,
      htmlContent: html,
      textContent: text || subject,
      ...(headers && typeof headers === 'object' ? { headers } : {})
    };

    try {
      const response = await fetch(BREVO_API_URL, {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(`[EmailService] Brevo API Error pour ${singleEmail} :`, data);
        errors.push(`${singleEmail} : ${data.message || 'Erreur Brevo'}`);
      } else {
        console.log(`[EmailService] E-mail envoyé à ${singleEmail} ! MessageId : ${data.messageId}`);
        results.push({ email: singleEmail, success: true, messageId: data.messageId });
      }
    } catch (sendErr) {
      console.error(`[EmailService] Erreur d’envoi vers ${singleEmail} :`, sendErr);
      errors.push(`${singleEmail} : ${sendErr.message}`);
    }
  }

  if (results.length === 0 && errors.length > 0) {
    throw new Error(`Erreur Brevo : ${errors.join(' | ')}`);
  }

  return {
    success: true,
    messageId: results.map(r => r.messageId).join(','),
    recipients: results.map(r => r.email),
    errors: errors.length > 0 ? errors : undefined,
    count: results.length
  };
}

/**
 * Template Email de Bun Venit la crearea contului
 * Tipografie modernă (Plus Jakarta Sans/Inter), zero stiluri robotizate, zero monospace, logo tenant pe fundal de brand
 */
async function sendWelcomeEmail({ to, userName, companyName, loginUrl, resetPasswordUrl, initialPassword, tenantLogo, themeColor, subdomain }) {
  const name = userName || 'Administrator';
  const company = companyName || 'QR Time';
  const brandColor = (themeColor && themeColor.startsWith('#')) ? themeColor : '#0f172a';
  const logoUrl = sanitizeEmailLogo(tenantLogo, subdomain);
  const subject = `Bienvenue sur QR Time — Compte d’accès ${company}`;
  const senderName = `${company} | QR Time`;
  const cleanResetUrl = ensurePublicUrl(resetPasswordUrl, subdomain);
  const cleanLoginUrl = ensurePublicUrl(loginUrl, subdomain);

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; width: 100%;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 580px; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 30px rgba(0,0,0,0.04);">
          
          <tr>
            <td align="center" style="background-color: ${brandColor}; padding: 40px 24px; text-align: center;">
              ${logoUrl ? `
                <img src="${logoUrl}" alt="${company}" height="60" style="max-height: 60px; max-width: 240px; height: auto; width: auto; object-fit: contain; display: block; margin: 0 auto; border: 0;" />
              ` : `
                <div style="font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">${company}</div>
              `}
              <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.7); letter-spacing: 2px; text-transform: uppercase; margin-top: 12px;">QR TIME</div>
            </td>
          </tr>

          <tr>
            <td style="padding: 40px 36px; color: #1e293b;">
              <h1 style="font-size: 22px; font-weight: 800; margin-top: 0; margin-bottom: 12px; color: #0f172a; letter-spacing: -0.3px;">Bienvenue, ${name}</h1>
              <p style="font-size: 14px; line-height: 1.65; color: #475569; margin: 0 0 26px 0;">
                Votre compte administrateur pour l’entreprise <strong>${company}</strong> a été créé avec succès sur QR Time.
              </p>

              <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; border: 1px solid #edf2f7; border-radius: 14px; margin: 0 0 28px 0;">
                <tr>
                  <td style="padding: 18px 22px;">
                    <table width="100%" border="0" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #edf2f7; width: 42%;">Utilisateur :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right; border-bottom: 1px solid #edf2f7;">${name}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #edf2f7;">Adresse e-mail :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right; border-bottom: 1px solid #edf2f7;">${to}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; ${initialPassword ? 'border-bottom: 1px solid #edf2f7;' : ''}">Entreprise :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right; ${initialPassword ? 'border-bottom: 1px solid #edf2f7;' : ''}">${company}</td>
                      </tr>
                      ${initialPassword ? `
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600;">Mot de passe initial :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right;">
                          <span style="background-color: #e2e8f0; color: #0f172a; padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 12px; display: inline-block;">${initialPassword}</span>
                        </td>
                      </tr>
                      ` : ''}
                    </table>
                  </td>
                </tr>
              </table>

              <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border: 1.5px solid #e2e8f0; border-radius: 14px; margin: 0 0 28px 0;">
                <tr>
                  <td align="center" style="padding: 28px 24px; text-align: center;">
                    <div style="font-size: 16px; font-weight: 800; color: #0f172a; margin-bottom: 6px; letter-spacing: -0.2px;">Définir ou modifier votre mot de passe</div>
                    <div style="font-size: 13px; color: #64748b; margin-bottom: 22px; line-height: 1.5;">Pour choisir un nouveau mot de passe personnel, cliquez sur le bouton ci-dessous :</div>
                    
                    <a href="${cleanResetUrl}" target="_blank" style="display: inline-block; background-color: ${brandColor !== '#ffffff' ? brandColor : '#0f172a'}; color: #ffffff !important; text-decoration: none; padding: 15px 36px; border-radius: 9999px; font-weight: 700; font-size: 14px; letter-spacing: 0.2px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);">Définir mon mot de passe</a>
                    
                    ${cleanLoginUrl ? `
                    <div style="margin-top: 16px;">
                      <a href="${cleanLoginUrl}" target="_blank" style="color: #64748b !important; text-decoration: underline; font-weight: 600; font-size: 13px;">Ou accéder directement à la page de connexion</a>
                    </div>
                    ` : ''}
                  </td>
                </tr>
              </table>

              <div style="background-color: #f8fafc; border-left: 3px solid #cbd5e1; padding: 12px 16px; border-radius: 6px; margin: 0 0 24px 0; font-size: 12px; color: #64748b; line-height: 1.55;">
                Note de sécurité : ce lien est valable 48 heures. Vous pourrez ensuite demander un nouveau lien à tout moment via l’option « Mot de passe oublié ? ».
              </div>

              <div style="font-size: 11px; color: #94a3b8; line-height: 1.5;">
                Lien direct :<br>
                <a href="${cleanResetUrl}" style="word-break: break-all; color: #3b82f6; font-size: 11px; text-decoration: none;">${cleanResetUrl}</a>
              </div>
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color: #f8fafc; padding: 22px 32px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #edf2f7; line-height: 1.6;">
              QR Time &bull; Belgique<br>
              Message envoyé automatiquement pour ${company}.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `Bienvenue, ${name}\n\nVotre compte administrateur pour ${company} est prêt sur QR Time.\nUtilisateur : ${name}\nEmail : ${to}\n${initialPassword ? `Mot de passe initial : ${initialPassword}\n` : ''}\nPour définir votre mot de passe (valable 48 heures) :\n${resetPasswordUrl}\n\nConnexion : ${loginUrl || resetPasswordUrl}\n\nQR Time`;

  return sendEmail({ to, subject, html, text, senderName });
}

/**
 * Modèle d'e-mail de réinitialisation de mot de passe
 */
async function sendPasswordResetEmail({ to, resetUrl, userName, companyName, tenantLogo, themeColor, subdomain }) {
  const name = userName || 'Administrateur';
  const company = companyName || 'QR Time';
  const brandColor = (themeColor && themeColor.startsWith('#')) ? themeColor : '#0f172a';
  const logoUrl = sanitizeEmailLogo(tenantLogo);
  const subject = `Réinitialisation du mot de passe ${company} — QR Time`;
  const senderName = `${company} | QR Time`;
  const cleanResetUrl = ensurePublicUrl(resetUrl, subdomain);

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; width: 100%;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 30px rgba(0,0,0,0.04);">
          
          <tr>
            <td align="center" style="background-color: ${brandColor}; padding: 36px 24px; text-align: center;">
              ${logoUrl ? `
                <img src="${logoUrl}" alt="${company}" height="56" style="max-height: 56px; max-width: 220px; height: auto; width: auto; object-fit: contain; display: block; margin: 0 auto; border: 0;" />
              ` : `
                <div style="font-size: 24px; font-weight: 800; color: #ffffff;">${company}</div>
              `}
              <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.7); letter-spacing: 2px; text-transform: uppercase; margin-top: 10px;">QR TIME</div>
            </td>
          </tr>

          <tr>
            <td style="padding: 36px 32px; color: #1e293b;">
              <h1 style="font-size: 20px; font-weight: 700; margin-top: 0; color: #0f172a;">Bonjour, ${name}</h1>
              <p style="font-size: 14px; line-height: 1.65; color: #475569; margin: 14px 0;">
                Une demande de réinitialisation du mot de passe a été enregistrée pour votre compte associé à cette adresse e-mail.
              </p>
              <p style="font-size: 14px; line-height: 1.65; color: #475569; margin: 14px 0;">
                Pour choisir un nouveau mot de passe, cliquez sur le bouton ci-dessous :
              </p>
              
              <div style="text-align: center; margin: 28px 0;">
                <a href="${cleanResetUrl}" target="_blank" style="display: inline-block; background-color: ${brandColor !== '#ffffff' ? brandColor : '#0f172a'}; color: #ffffff !important; text-decoration: none; padding: 14px 34px; border-radius: 9999px; font-weight: 700; font-size: 14px;">Réinitialiser le mot de passe</a>
              </div>

              <div style="background-color: #f8fafc; border-left: 3px solid #cbd5e1; padding: 12px 16px; border-radius: 6px; margin: 24px 0; font-size: 12px; color: #64748b; line-height: 1.5;">
                Ce lien sécurisé est valable pendant 30 minutes et à usage unique. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.
              </div>

              <div style="font-size: 11px; color: #94a3b8; margin-top: 24px;">
                Lien direct :<br>
                <a href="${cleanResetUrl}" style="word-break: break-all; color: #3b82f6; font-size: 11px; text-decoration: none;">${cleanResetUrl}</a>
              </div>
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color: #f8fafc; padding: 20px 32px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #edf2f7;">
              QR Time &bull; Notification de sécurité
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `Bonjour ${name},\n\nVous avez demandé la réinitialisation du mot de passe de votre compte QR Time.\nUtilisez le lien suivant dans les 30 minutes :\n\n${resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.`;

  return sendEmail({ to, subject, html, text, senderName });
}

/**
 * Notification : Mot de passe mis à jour
 */
async function sendPasswordChangedEmail({ to, userName, companyName, tenantLogo, themeColor }) {
  const name = userName || 'Administrateur';
  const company = companyName || 'QR Time';
  const brandColor = (themeColor && themeColor.startsWith('#')) ? themeColor : '#0f172a';
  const logoUrl = sanitizeEmailLogo(tenantLogo);
  const subject = `Notification : mot de passe ${company} mis à jour`;
  const senderName = `${company} | QR Time`;

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; width: 100%;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 30px rgba(0,0,0,0.04);">
          
          <tr>
            <td align="center" style="background-color: ${brandColor}; padding: 36px 24px; text-align: center;">
              ${logoUrl ? `
                <img src="${logoUrl}" alt="${company}" height="56" style="max-height: 56px; max-width: 220px; height: auto; width: auto; object-fit: contain; display: block; margin: 0 auto; border: 0;" />
              ` : `
                <div style="font-size: 22px; font-weight: 800; color: #ffffff;">${company}</div>
              `}
              <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.7); letter-spacing: 2px; text-transform: uppercase; margin-top: 10px;">QR TIME</div>
            </td>
          </tr>

          <tr>
            <td style="padding: 36px 32px; color: #1e293b;">
              <h1 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 12px;">Mot de passe mis à jour</h1>
              <p style="font-size: 14px; line-height: 1.65; color: #475569; margin: 12px 0;">Bonjour, <strong>${name}</strong>. Le mot de passe de votre compte a bien été modifié.</p>
              <p style="font-size: 14px; line-height: 1.65; color: #475569; margin: 12px 0;">Vous pouvez désormais vous connecter à la plateforme avec votre nouveau mot de passe.</p>

              <div style="background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 14px 16px; margin: 20px 0; font-size: 12px; color: #9f1239;">
                Si vous n’êtes pas à l’origine de ce changement, veuillez contacter immédiatement votre administrateur ou réinitialiser votre mot de passe sans délai.
              </div>
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color: #f8fafc; padding: 20px 32px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #edf2f7;">
              QR Time &bull; Notification de sécurité automatique
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `Bonjour ${name},\n\nVotre mot de passe pour ${company} (QR Time) a été mis à jour avec succès.\n\nSi vous n'êtes pas à l'origine de ce changement, contactez votre administrateur.`;

  return sendEmail({ to, subject, html, text, senderName });
}

/**
 * Template Email: Date de conectare Cont Demo / Activare QrTime.ro
 */
async function sendDemoAccessEmail({ to, contactName, companyName, initialPassword, loginUrl, employeesCount, mode, dpaAudit }) {
  const name = contactName || 'Administrator';
  const company = companyName || 'Entreprise Partenaire';
  const isDemo = mode === 'demo';
  const baseDom = process.env.BASE_DOMAIN || 'qrtime.be';
  const subject = isDemo 
    ? `Accès Essai QR Time — ${company}`
    : `Confirmation d'activation QR Time — ${company}`;
  const senderName = 'QR Time';
  const cleanLoginUrl = loginUrl || `https://${baseDom}/admin/login`;
  const dateFormatted = dpaAudit?.dateRo || new Date().toLocaleDateString('fr-BE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; width: 100%;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 580px; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 30px rgba(0,0,0,0.04);">
          
          <!-- Header QR Time -->
          <tr>
            <td align="center" style="background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%); padding: 36px 24px; text-align: center;">
              <div style="display: inline-block; background-color: #ffffff; border-radius: 12px; padding: 6px 14px; margin-bottom: 10px;">
                <span style="font-size: 18px; font-weight: 900; color: #1d4ed8; letter-spacing: -0.5px;">QR <span style="color: #2563eb;">Time</span></span>
              </div>
              <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.85); letter-spacing: 2px; text-transform: uppercase;">
                ${isDemo ? 'ESSAI GRATUIT ACTIVÉ (14 JOURS)' : 'ACTIVATION PLATEFORME'}
              </div>
            </td>
          </tr>

          <!-- Continut Principal -->
          <tr>
            <td style="padding: 36px 32px; color: #1e293b;">
              <h1 style="font-size: 22px; font-weight: 800; margin-top: 0; margin-bottom: 10px; color: #0f172a; letter-spacing: -0.3px;">
                Bonjour, ${name}
              </h1>
              <p style="font-size: 14px; line-height: 1.65; color: #475569; margin: 0 0 24px 0;">
                ${isDemo 
                  ? `Votre espace de démonstration pour <strong>${company}</strong> est prêt. Accès complet pendant 14 jours (pointeuse QR dynamique, gestion des pauses, audit trail immuable et exports secrétariat social).` 
                  : `Nous avons bien enregistré votre demande pour <strong>${company}</strong> (${employeesCount || 10} collaborateurs).`
                }
              </p>

              <!-- Card Date Conectare -->
              <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 14px; margin: 0 0 24px 0;">
                <tr>
                  <td style="padding: 20px 24px;">
                    <div style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #2563eb; margin-bottom: 12px;">
                      Vos identifiants de connexion
                    </div>
                    <table width="100%" border="0" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #edf2f7; width: 40%;">Entreprise :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right; border-bottom: 1px solid #edf2f7;">${company}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #edf2f7;">Email :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right; border-bottom: 1px solid #edf2f7;">${to}</td>
                      </tr>
                      ${initialPassword ? `
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #edf2f7;">Mot de passe :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right; border-bottom: 1px solid #edf2f7;">
                          <span style="background-color: #e0e7ff; color: #1e40af; padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 13px; letter-spacing: 0.5px;">${initialPassword}</span>
                        </td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600;">Statut :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #16a34a; font-weight: 700; text-align: right;">Actif (Essai 14 jours)</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <div style="text-align: center; margin: 26px 0;">
                <a href="${cleanLoginUrl}" target="_blank" style="display: inline-block; background: #2563eb; color: #ffffff !important; text-decoration: none; padding: 15px 36px; border-radius: 9999px; font-weight: 800; font-size: 14px; box-shadow: 0 6px 20px rgba(37,99,235,0.35);">
                  Accéder à mon espace QR Time →
                </a>
              </div>

              <!-- Acord DPA (Art. 28 GDPR) -->
              <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f0fdf4; border: 1.5px solid #bbf7d0; border-radius: 14px; margin: 24px 0 16px 0;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <div style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #166534; margin-bottom: 6px;">
                      Conformité RGPD &bull; Accord DPA (Art. 28)
                    </div>
                    <p style="font-size: 12px; line-height: 1.6; color: #14532d; margin: 0 0 10px 0;">
                      L'accord de sous-traitance (<strong>DPA conformément à l'Art. 28 du RGPD UE 2016/679</strong>) a été enregistré entre <strong>${company}</strong> (Responsable de traitement) et <strong>QR Time</strong> (Sous-traitant).
                    </p>
                    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="font-size: 11px; color: #15803d;">
                      <tr>
                        <td style="padding: 3px 0; width: 45%;">Signataire :</td>
                        <td style="padding: 3px 0; font-weight: 700; text-align: right; color: #14532d;">${name}</td>
                      </tr>
                      ${dpaAudit?.cui ? `
                      <tr>
                        <td style="padding: 3px 0;">N° TVA / BCE :</td>
                        <td style="padding: 3px 0; font-weight: 700; text-align: right; color: #14532d;">${dpaAudit.cui}</td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="padding: 3px 0;">Piste d'audit :</td>
                        <td style="padding: 3px 0; font-weight: 700; text-align: right; color: #14532d;">IP: ${dpaAudit?.clientIp || 'Enregistré'} &bull; ${dateFormatted}</td>
                      </tr>
                    </table>
                    <div style="font-size: 10.5px; color: #166534; margin-top: 10px; border-top: 1px dashed #86efac; padding-top: 8px; line-height: 1.5;">
                      Conforme aux exigences du SPF Emploi (Belgique), de l'arrêt CJUE C-55/18 et de l'APD / GBA. Données hébergées dans l'Union Européenne.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color: #f8fafc; padding: 20px 32px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #edf2f7; line-height: 1.6;">
              QR Time &bull; Pointeuse Digitale QR pour la Belgique<br>
              ${baseDom}
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `Bonjour ${name},\n\nVotre compte QR Time pour ${company} est prêt.\nEmail : ${to}\n${initialPassword ? `Mot de passe temporaire : ${initialPassword}\n` : ''}\nConnexion : ${cleanLoginUrl}\n\nConformité RGPD : DPA (Art. 28 RGPD) enregistré le ${dateFormatted}.\n\nQR Time (${baseDom})`;

  return sendEmail({ to, subject, html, text, senderName });
}

/**
 * Notificare alertă SuperAdmin: Înregistrare nouă / Lead sosit prin Landing Page
 */
async function sendLeadNotificationToAdmin({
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
  const adminRecipient = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.BREVO_SENDER_EMAIL || 'admin@qrtime.be';
  const cleanPhone = phone ? String(phone).replace(/[^0-9+]/g, '') : '';
  const waPhone = cleanPhone.startsWith('0') ? '32' + cleanPhone.slice(1) : cleanPhone.replace('+', '');
  const priceDisplay = planPrice ? `${planPrice} €` : '9.90 €';
  const dupPrefix = isSuspectDuplicate ? '[DOUBLON SUSPECT] ' : '';
  const subject = `${dupPrefix}[Nouveau Lead ${mode === 'subscribe' ? 'ABONNEMENT' : 'ESSAI'}] ${companyName || 'Entreprise'} (${employeesCount || 10} emp. • ${priceDisplay}) — ${contactName || 'Contact'}`;
  const baseDomain = process.env.BASE_DOMAIN || 'qrtime.be';
  const superadminUrl = `https://${baseDomain}/admin/dashboard`;
  const tenantUrl = loginUrl || (subdomain ? `https://${subdomain}.${baseDomain}/admin/login` : `https://${baseDomain}/login`);

  const waLoginMessage = encodeURIComponent(
    `Bonjour ${contactName || companyName},\n\n` +
    `Votre compte QR Time pour ${companyName} est configuré :\n\n` +
    `Lien de connexion : ${tenantUrl}\n` +
    `Email : ${email}\n` +
    (initialPassword ? `Mot de passe initial : ${initialPassword}\n\n` : '\n') +
    `Vous pouvez accéder à votre espace dès maintenant.`
  );
  const waDirectUrl = `https://wa.me/${waPhone}?text=${waLoginMessage}`;

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #0f172a; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.3);">
          
          <!-- Header Alert -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 32px 28px; border-bottom: 3px solid #3b82f6;">
              <div style="display: inline-block; background-color: ${mode === 'subscribe' ? '#10b981' : '#3b82f6'}; color: #ffffff; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">
                ${mode === 'subscribe' ? `DEMANDE D'ABONNEMENT (${planPrice || '9.90'} € / collaborateur)` : 'DEMANDE ESSAI GRATUIT (15 JOURS)'}
              </div>
              <h1 style="color: #ffffff; font-size: 22px; font-weight: 800; margin: 0; letter-spacing: -0.5px;">
                ${companyName || 'Nouvelle entreprise'}
              </h1>
              <div style="color: #94a3b8; font-size: 13px; margin-top: 6px;">
                Reçu via le formulaire de la page d'accueil (${new Date().toLocaleString('fr-BE', { timeZone: 'Europe/Brussels' })})
              </div>
            </td>
          </tr>

          <!-- Détails du Lead -->
          <tr>
            <td style="padding: 32px 28px;">
              ${isSuspectDuplicate ? `
              <div style="background-color: #fef2f2; border: 2px solid #ef4444; border-radius: 12px; padding: 14px 18px; margin-bottom: 24px;">
                <div style="font-size: 13px; font-weight: 800; color: #991b1b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
                  ALERTE FRAUDE / DOUBLON ESSAI
                </div>
                <div style="font-size: 12px; color: #b91c1c; font-weight: 600; line-height: 1.5;">
                  ${duplicateReason || 'La même adresse IP, N° TVA/BCE ou le même numéro de téléphone a déjà été détecté sur des comptes précédents.'}
                </div>
              </div>` : ''}
              <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 14px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <table width="100%" border="0" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; width: 35%; border-bottom: 1px solid #e2e8f0;">Entreprise :</td>
                        <td style="padding: 8px 0; font-size: 14px; color: #0f172a; font-weight: 800; border-bottom: 1px solid #e2e8f0;">${companyName}</td>
                      </tr>
                      ${cui ? `
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">N° TVA / BCE :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; border-bottom: 1px solid #e2e8f0;">
                          <span style="background: #e0e7ff; color: #3730a3; padding: 2px 8px; border-radius: 6px; font-weight: 800;">${cui}</span>
                        </td>
                      </tr>` : ''}
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Personne de contact :</td>
                        <td style="padding: 8px 0; font-size: 14px; color: #0f172a; font-weight: 700; border-bottom: 1px solid #e2e8f0;">${contactName || 'Non spécifié'}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Téléphone direct :</td>
                        <td style="padding: 8px 0; font-size: 15px; color: #2563eb; font-weight: 800; border-bottom: 1px solid #e2e8f0;">
                          ${phone ? `<a href="tel:${cleanPhone}" style="color: #2563eb; text-decoration: none;">${phone}</a>` : '<span style="color: #94a3b8;">Aucun numéro</span>'}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">E-mail :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; border-bottom: 1px solid #e2e8f0;">
                          <a href="mailto:${email}" style="color: #2563eb; text-decoration: none;">${email}</a>
                        </td>
                      </tr>
                      ${initialPassword ? `
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Mot de passe initial :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; border-bottom: 1px solid #e2e8f0;">
                          <span style="background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: 6px; font-weight: 800;">${initialPassword}</span>
                        </td>
                      </tr>` : ''}
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Nombre de collaborateurs :</td>
                        <td style="padding: 8px 0; font-size: 14px; color: #0f172a; font-weight: 800; border-bottom: 1px solid #e2e8f0;">${employeesCount || 10} collaborateurs</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Formule / Tarif choisi :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #166534; font-weight: 800; border-bottom: 1px solid #e2e8f0;">
                          ${planName || 'Standard'} &nbsp;&bull;&nbsp; <span style="background: #dcfce7; color: #15803d; padding: 2px 8px; border-radius: 6px;">${planPrice ? planPrice + ' €' : '5.00 €'} / collaborateur / mois</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Revenu mensuel estimé :</td>
                        <td style="padding: 8px 0; font-size: 15px; color: #0f172a; font-weight: 900; border-bottom: 1px solid #e2e8f0;">
                          ${Math.max(50, Math.round((parseInt(employeesCount, 10) || 10) * (parseFloat(planPrice) || 5.00)))} € / mois (minimum 50 €)
                        </td>
                      </tr>
                      ${subdomain ? `
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Sous-domaine créé :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700; border-bottom: 1px solid #e2e8f0;">
                          <a href="${tenantUrl}" target="_blank" style="color: #2563eb; text-decoration: underline;">${subdomain}.${baseDomain}</a>
                        </td>
                      </tr>` : ''}
                      ${(address || city) ? `
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Adresse du siège :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 600; border-bottom: 1px solid #e2e8f0;">${[address, city, county].filter(Boolean).join(', ')}</td>
                      </tr>` : ''}
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Précontrat DPA (Art. 28 RGPD) :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #166534; font-weight: 800; border-bottom: 1px solid #e2e8f0;">
                          <span style="background: #dcfce7; color: #15803d; padding: 2px 8px; border-radius: 6px; font-size: 11px;">Accepté électroniquement (IP : ${clientIp || 'Enregistrée'})</span>
                        </td>
                      </tr>
                      ${notes ? `
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #64748b; font-weight: 600;">Message / Détails :</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #475569; font-style: italic;">${notes}</td>
                      </tr>` : ''}
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Boutons d'action rapide -->
              <table width="100%" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  ${phone ? `
                  <td align="center" style="padding-right: 8px;">
                    <a href="${waDirectUrl}" target="_blank" style="display: block; background-color: #22c55e; color: #ffffff; text-decoration: none; padding: 14px 20px; border-radius: 12px; font-weight: 800; font-size: 13px; text-align: center;">
                      Envoyer les accès sur WhatsApp
                    </a>
                  </td>
                  <td align="center" style="padding-left: 8px; padding-right: 8px;">
                    <a href="tel:${cleanPhone}" style="display: block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 20px; border-radius: 12px; font-weight: 800; font-size: 13px; text-align: center;">
                      Appeler maintenant
                    </a>
                  </td>
                  ` : ''}
                  <td align="center" style="padding-left: ${phone ? '8px' : '0'};">
                    <a href="${superadminUrl}" target="_blank" style="display: block; background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 14px 20px; border-radius: 12px; font-weight: 800; font-size: 13px; text-align: center;">
                      Console SuperAdmin
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color: #f1f5f9; padding: 16px; font-size: 11px; color: #64748b;">
              Notification automatique QR Time • Envoyée à ${adminRecipient}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `NOUVEAU LEAD QR TIME\n\nEntreprise: ${companyName}\nTVA/BCE: ${cui || '-'}\nContact: ${contactName}\nTéléphone: ${phone}\nEmail: ${email}\nCollaborateurs: ${employeesCount || 10}\nMode: ${mode}\nAdresse: ${address || '-'}\nSous-domaine: ${subdomain}\n\nConsole: ${superadminUrl}`;

  // Notificare SuperAdmin: EXCLUSIV pe Telegram (fără trimitere pe email în Gmail)
  try {
    const telegramService = require('./telegramService');
    return await telegramService.sendNewAccountAlert({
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
      loginUrl: tenantUrl,
      isSuspectDuplicate,
      duplicateReason,
      isPersonalAccount
    });
  } catch (err) {
    console.warn('[Telegram] Alert error:', err.message);
    return { success: false, error: err.message };
  }
}

module.exports = {
  sendEmail,
  parseRecipients,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
  sendDemoAccessEmail,
  sendLeadNotificationToAdmin,
  ensurePublicUrl
};


