const db = require('../db');
const emailService = require('./emailService');
const {
  filterCompliantRecipients,
  buildUnsubscribeUrl,
  buildLegalFooterHtml,
  verifyUnsubscribeToken,
} = require('./harveyCompliance');

/**
 * Serviciul Harvey SDR — Agent autonom de prospectare și vânzări B2B
 */

// Extragere TVA/BCE/CUI din text sau HTML
function extractCuiFromHtml(html) {
  if (!html || typeof html !== 'string') return null;
  const match = html.match(/(?:TVA|BTW|BCE|KBO|CUI|CIF|Cod\s*Fiscal|Cod\s*Unic)[\s:\.\-]*([A-Z]{2})?\s*([0-9\.]{6,12})\b/i);
  if (match && match[2]) {
    return (match[1] ? match[1].toUpperCase() : 'BE') + match[2].replace(/\./g, '');
  }
  return null;
}

// Normalisation du numéro de téléphone au format international (Belgique +32 par défaut)
function normalizePhoneNumber(rawPhone, country = 'BE') {
  if (!rawPhone || typeof rawPhone !== 'string') return null;
  let p = rawPhone.trim();
  const digits = p.replace(/\D/g, '');
  if (!digits) return null;

  const cc = (country || 'BE').toUpperCase();
  if (cc === 'BE') {
    let clean = digits;
    if (clean.startsWith('0032')) clean = clean.substring(2);
    else if (clean.startsWith('0') && (clean.length === 9 || clean.length === 10)) {
      clean = '32' + clean.substring(1);
    }
    if (clean.startsWith('32')) {
      return `+${clean}`;
    }
  } else if (cc === 'FR') {
    let clean = digits;
    if (clean.startsWith('0') && clean.length === 10) clean = '33' + clean.substring(1);
    if (clean.startsWith('33')) return `+${clean}`;
  } else if (cc === 'NL') {
    let clean = digits;
    if (clean.startsWith('0') && clean.length === 10) clean = '31' + clean.substring(1);
    if (clean.startsWith('31')) return `+${clean}`;
  }

  if (p.startsWith('+')) return p;
  if (digits.length >= 8) return `+${digits}`;
  return p;
}

// Extragere emailuri dintr-un text HTML cu filtrare riguroasă a domeniilor/fișierelor invalide
function extractEmailFromHtml(html) {
  if (!html || typeof html !== 'string') return null;

  // Curățare entități HTML uzuale
  const decoded = html
    .replace(/&#64;/g, '@')
    .replace(/&#x40;/g, '@')
    .replace(/%40/g, '@')
    .replace(/\[at\]/gi, '@')
    .replace(/\(at\)/gi, '@');

  const invalidDomains = [
    'example.com', 'wix.com', 'wixpress.com', 'sentry.io', 'cloudflare.com', 
    'domain.com', 'schema.org', 'wordpress.org', 'googleapis.com', 'w3.org', 
    'github.com', 'facebook.com', 'instagram.com', 'twitter.com', 'google.com'
  ];

  const invalidExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.css', '.js'];

  const isValidEmail = (email) => {
    if (!email || typeof email !== 'string') return false;
    const clean = email.toLowerCase().trim().replace(/[,\.;:]+$/, '');
    if (!clean.includes('@') || clean.length < 6 || clean.length > 80) return false;
    if (invalidDomains.some(d => clean.includes(d))) return false;
    if (invalidExtensions.some(ext => clean.endsWith(ext))) return false;
    if (/^(test|demo|user|name|admin@admin|info@domain)@/i.test(clean)) return false;
    return clean;
  };
  
  // Căutare mai întâi în link-uri mailto:
  const mailtoMatches = decoded.matchAll(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi);
  for (const m of mailtoMatchs = Array.from(mailtoMatches)) {
    const raw = (m[1] || '').split('?')[0]; // Strip URL query parameters
    const val = isValidEmail(raw);
    if (val) return val;
  }

  // Căutare regex generală pentru emailuri
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  const matches = (decoded.match(emailRegex) || [])
    .map(isValidEmail)
    .filter(Boolean);
  
  if (matches.length === 0) return null;

  // Prioritizăm adresele tipice de business: office, contact, rezervari, receptie, manager
  const prioritized = matches.find(e => {
    const l = e.toLowerCase();
    return l.startsWith('office@') || 
           l.startsWith('contact@') || 
           l.startsWith('rezervari@') || 
           l.startsWith('reservations@') ||
           l.startsWith('receptie@') || 
           l.startsWith('manager@') || 
           l.startsWith('director@') ||
           l.startsWith('hr@') || 
           l.startsWith('info@');
  });

  return prioritized || matches[0];
}

// Căutare avansată și verificare a website-ului oficial (email direct + CUI fiscal)
async function scrapeWebsiteDetails(websiteUrl) {
  if (!websiteUrl) return { email: null, cui: null };
  try {
    let cleanUrl = websiteUrl.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const fetchPage = async (url) => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(url, {
          signal: controller.signal,
          redirect: 'follow',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept-Language': 'fr-BE,fr;q=0.9,nl-BE;q=0.8,en;q=0.7'
          }
        });
        clearTimeout(timeout);
        if (res.ok) {
          const html = await res.text();
          return {
            email: extractEmailFromHtml(html),
            cui: extractCuiFromHtml(html)
          };
        }
      } catch (e) {}
      return { email: null, cui: null };
    };

    let result = await fetchPage(cleanUrl);
    if (result.email) return result;

    // Verificăm subpaginile uzuale de contact și rezervări
    const base = cleanUrl.replace(/\/+$/, '');
    const candidatePaths = [
      '/contact',
      '/contact-us',
      '/contacte',
      '/rezervari',
      '/reservations',
      '/despre-noi',
      '/despre',
      '/termeni-si-conditii'
    ];

    for (const subPath of candidatePaths) {
      const subRes = await fetchPage(`${base}${subPath}`);
      if (subRes.email) {
        return {
          email: subRes.email,
          cui: subRes.cui || result.cui
        };
      }
      if (subRes.cui && !result.cui) {
        result.cui = subRes.cui;
      }
    }

    return result;
  } catch (err) {
    // Ignorăm erorile de timeout sau SSL ale site-urilor externe
    return { email: null, cui: null };
  }
}

// Căutare rapidă email pe site-ul oficial (backward compatible wrapper)
async function scrapeEmailFromWebsite(websiteUrl) {
  const details = await scrapeWebsiteDetails(websiteUrl);
  return details.email;
}

// Détection automatique de la langue locale (Belgique FR/NL par défaut, EN/DE)
function detectLeadLanguage(city, country, address) {
  const str = `${city || ''} ${country || ''} ${address || ''}`.toLowerCase();
  // Check explicit Flemish / Dutch cities and regions BEFORE the generic Belgium fallback
  if (
    str.includes('antwerpen') || 
    str.includes('antwerp') || 
    str.includes('gent') || 
    str.includes('gand') || 
    str.includes('brugge') || 
    str.includes('bruges') || 
    str.includes('leuven') || 
    str.includes('vlaand') || 
    str.includes('flanders') || 
    str.includes('nederland') || 
    str.includes('holland') || 
    str.includes('amsterdam') || 
    str.includes('rotterdam')
  ) {
    return 'nl';
  }
  if (
    str.includes('bruxelles') || 
    str.includes('brussel') || 
    str.includes('liège') || 
    str.includes('liege') || 
    str.includes('namur') || 
    str.includes('charleroi') || 
    str.includes('mons') || 
    str.includes('wallon') ||
    str.includes('belg') ||
    str.includes('france') ||
    str.includes('paris') ||
    str.includes('luxembourg')
  ) {
    return 'fr';
  }
  if (
    str.includes('deutschland') || 
    str.includes('germany') || 
    str.includes('berlin') || 
    str.includes('münchen') || 
    str.includes('munich') || 
    str.includes('österreich') || 
    str.includes('austria') || 
    str.includes('wien')
  ) {
    return 'de';
  }
  return 'fr';
}

// Modèle de repli lorsque la clé Anthropic/Gemini n'est pas configurée
function generateFallbackPitch({ companyName, industry, city, pitchFocus, language = 'fr', senderName = 'QR Time', senderEmail = 'contact@qrtime.be', senderPhone = '' }) {
  const lang = (language || 'fr').toLowerCase();

  // FR — Français (Belgique / France)
  if (lang === 'fr') {
    let subject = `Solution de pointage digital QR pour ${companyName}`;
    let hook = `Pointage digital instantané par QR dynamique et borne tablette, feuilles d'heures automatiques et export secrétariat social.`;
    let body = `Bonjour,

Nous vous proposons une solution smart de pointage électronique pour simplifier la gestion des présences et la paie chez ${companyName} : QRTime.

Comment ça fonctionne :
• Sans matériel coûteux : une simple tablette ou smartphone à l'entrée avec QR code dynamique sécurisé ;
• Feuilles d’heures automatiques : suivi en temps réel des présences, des heures de nuit et des heures supplémentaires ;
• Paie simplifiée : export direct vers vos logiciels de gestion et secrétariats sociaux (SD Worx, Securex, Liantis, Partena...).

Conditions & Grille tarifaire (selon la taille de l'équipe) :
• 15 jours d'essai gratuit complet, sans engagement et sans carte bancaire ;
• 1 – 49 collaborateurs : 5,00 € / collaborateur / mois (minimum 50 € / mois / entreprise) ;
• 50 – 99 collaborateurs : 4,50 € / collaborateur / mois (remise de 10%) ;
• 100+ collaborateurs : 4,00 € / collaborateur / mois (remise de 20%) ;
• Matériel : solution 100% cloud sur tablette ou smartphone existant (tablette non fournie).

Découvrez la solution et activez votre test gratuit ici :
https://qrtime.be

Pour toute question ou une démonstration, vous pouvez répondre directement à cet email ou nous contacter par téléphone.

Cordialement,
${senderName || "L'équipe QRTime"}
Email : ${senderEmail}
Tél / WhatsApp : ${senderPhone}
Web : https://qrtime.be`;

    if (pitchFocus === 'itm_compliance') {
      subject = `Conformité enregistrement du temps de travail — ${companyName}`;
      hook = 'Focus sur la conformité stricte du temps de travail et la protection lors des contrôles sociaux.';
      body = `Bonjour,

Nous vous proposons QRTime pour garantir une conformité irréprochable du temps de travail chez ${companyName} :
• Zéro registre papier ou feuilles volantes signées a posteriori ;
• Chaque pointage est horodaté à la seconde près avec validation du lieu de travail ;
• Rapports complets d'inspection exportables en un clic pour votre secrétariat social.

Conditions & Grille tarifaire :
• 15 jours d'essai gratuit complet, sans carte bancaire ;
• 1 – 49 collaborateurs : 5,00 € / collaborateur / mois (minimum 50 € / mois / entreprise) ;
• 50 – 99 collaborateurs : 4,50 € / collaborateur / mois (remise de 10%) ;
• 100+ collaborateurs : 4,00 € / collaborateur / mois (remise de 20%) ;
• Matériel : solution 100% cloud sur tablette ou smartphone existant (tablette non fournie).

Testez gratuitement :
https://qrtime.be

Pour toute précision, répondez directement à cet email ou appelez-nous.

Cordialement,
${senderName || "L'équipe QRTime"}
Email : ${senderEmail}
Tél / WhatsApp : ${senderPhone}
Web : https://qrtime.be`;
    } else if (pitchFocus === 'kiosk_tableta') {
      subject = `Borne de pointage intelligente sur tablette — ${companyName}`;
      hook = 'Transformez n’importe quelle tablette en terminal de pointage connecté avec QR dynamique.';
      body = `Bonjour,

Nous vous proposons de transformer une simple tablette à l'entrée de ${companyName} en terminal de pointage connecté grâce à QRTime Kiosk :
• Pointage en 1 seconde par scan de QR code dynamique ;
• Tableau de bord en temps réel des collaborateurs présents ;
• Feuilles d'heures consolidées automatiquement pour la paie à la fin du mois.

Conditions & Grille tarifaire :
• 15 jours d'essai gratuit complet ;
• 1 – 49 collaborateurs : 5,00 € / collaborateur / mois (minimum 50 € / mois / entreprise) ;
• 50 – 99 collaborateurs : 4,50 € / collaborateur / mois (remise de 10%) ;
• 100+ collaborateurs : 4,00 € / collaborateur / mois (remise de 20%) ;
• Matériel : solution 100% cloud sur tablette ou smartphone existant (tablette non fournie).

Activez votre essai gratuit :
https://qrtime.be

À votre disposition pour toute question par retour d'email ou par téléphone.

Cordialement,
${senderName || "L'équipe QRTime"}
Email : ${senderEmail}
Tél / WhatsApp : ${senderPhone}
Web : https://qrtime.be`;
    }

    return { subject, body, aiHook: hook };
  }

  // NL — Nederlands (België / Nederland)
  if (lang === 'nl') {
    let subject = `Digitale tijdsregistratie via QR voor ${companyName}`;
    let hook = `Eenvoudige prikklok via QR/tablet, automatische urenstaten en export voor sociaal secretariaat.`;
    let body = `Beste,

Wij stellen u een slimme oplossing voor digitale tijdsregistratie voor om de urenadministratie bij ${companyName} te vereenvoudigen: QRTime.

Hoe het werkt:
• Geen dure apparatuur: gebruik een gewone tablet of smartphone aan de ingang met dynamische QR-codes;
• Automatische urenstaten: realtime overzicht van gewerkte uren, nacht- en overuren;
• Eenvoudige loonverwerking: directe export naar uw sociaal secretariaat (SD Worx, Securex, Liantis, etc.).

Voorwaarden & Transparante tarieven (volgens teamgrootte) :
• 15 dagen volledige gratis proefperiode, zonder verplichtingen of kredietkaart;
• 1 – 49 medewerkers: 5,00 € / medewerker / maand (minimum 50 € / maand);
• 50 – 99 medewerkers: 4,50 € / medewerker / maand (10% volumekorting);
• 100+ medewerkers: 4,00 € / medewerker / maand (20% volumekorting);
• Apparatuur: 100% cloudoplossing op bestaande tablet of smartphone (tablet niet inbegrepen).

Test het platform direct of activeer uw demo via:
https://qrtime.be

Heeft u vragen of wenst u een korte toelichting? Beantwoord gerust deze e-mail of bel ons direct.

Met vriendelijke groet,
${senderName || 'Het QRTime team'}
E-mail: ${senderEmail}
Tel / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;

    if (pitchFocus === 'itm_compliance') {
      subject = `Conforme aanwezigheidsregistratie — ${companyName}`;
      hook = 'Focus op strikte naleving van arbeidstijden en bescherming bij inspecties.';
      body = `Beste,

Wij bieden ${companyName} een waterdicht digitaal systeem voor urenregistratie ter bescherming bij inspecties:
• Geen papieren lijsten meer die achteraf worden ingevuld;
• Elke inkloktijd wordt exact geregistreerd met locatieverificatie;
• Complete inspectierapporten direct exporteerbaar voor uw sociaal secretariaat.

Voorwaarden & Tarieven :
• 15 dagen gratis proefperiode, zonder kredietkaart;
• 1 – 49 medewerkers: 5,00 € / medewerker / maand (minimum 50 € / maand);
• 50 – 99 medewerkers: 4,50 € / medewerker / maand (10% volumekorting);
• 100+ medewerkers: 4,00 € / medewerker / maand (20% volumekorting);
• Apparatuur: 100% cloudoplossing op bestaande tablet of smartphone (tablet niet inbegrepen).

Start uw test hier:
https://qrtime.be

Vragen? Beantwoord gerust deze e-mail of neem telefonisch contact op.

Met vriendelijke groet,
${senderName || 'Het QRTime team'}
E-mail: ${senderEmail}
Tel / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;
    } else if (pitchFocus === 'kiosk_tableta') {
      subject = `Slimme tablet prikklok aan de ingang — ${companyName}`;
      hook = 'Verander elke tablet in een professionele prikklok met dynamische QR-code.';
      body = `Beste,

Transformeer elke standaard tablet aan de ingang van ${companyName} in een slimme prikklok via QRTime Kiosk:
• Medewerkers klokken in 1 seconde in via een dynamische QR-code;
• Realtime overzicht van aanwezigen op uw management dashboard;
• Automatisch maandoverzicht voor de loonadministratie.

Voorwaarden & Tarieven :
• 15 dagen gratis testen zonder verplichting;
• 1 – 49 medewerkers: 5,00 € / medewerker / maand (minimum 50 € / maand);
• 50 – 99 medewerkers: 4,50 € / medewerker / maand (10% volumekorting);
• 100+ medewerkers: 4,00 € / medewerker / maand (20% volumekorting);
• Apparatuur: 100% cloudoplossing op bestaande tablet of smartphone (tablet niet inbegrepen).

Activeer uw test direct:
https://qrtime.be

Met vriendelijke groet,
${senderName || 'Het QRTime team'}
E-mail: ${senderEmail}
Tel / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;
    }

    return { subject, body, aiHook: hook };
  }

  // EN — English (International)
  if (lang === 'en') {
    let subject = `Smart QR Clock-in & Attendance for ${companyName}`;
    let hook = `Dynamic QR clock-in on tablet/phone, automated timesheets, and 1-click payroll export.`;
    let body = `Hello,

We are offering a smart digital time tracking solution designed to eliminate paper timesheets and payroll hassles for ${companyName}: QRTime.

How it works:
• No expensive hardware: use any standard tablet or smartphone at the entrance with secure dynamic QR codes;
• Real-time attendance: automatic tracking of working hours, night shifts, and overtime;
• Seamless payroll: 1-click export to standard payroll formats, CSV, and Excel.

Conditions & Transparent Pricing Grid (scaled to team size):
• 15-day full free trial, no credit card required, cancel anytime;
• 1 – 49 employees: 5.00 € / employee / month (minimum 50 € / month / company);
• 50 – 99 employees: 4.50 € / employee / month (10% volume discount);
• 100+ employees: 4.00 € / employee / month (20% volume discount);
• Hardware: 100% cloud solution using any existing tablet or smartphone (device not included).

Start your free trial or explore the platform here:
https://qrtime.be

If you'd like a quick demo or setup assistance, simply reply to this email or call us directly.

Best regards,
${senderName || 'The QRTime Team'}
Email: ${senderEmail}
Phone / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;

    if (pitchFocus === 'itm_compliance') {
      subject = `Labor law compliance & audit-ready timesheets — ${companyName}`;
      hook = 'Strict work hours verification and legal compliance for audits.';
      body = `Hello,

We help ${companyName} maintain audit-proof attendance records effortlessly:
• Eliminates paper sign-in sheets signed after the fact;
• Every clock-in is timestamped with precise location verification;
• Official attendance audits generated on demand for payroll and labor authorities.

Conditions & Pricing Grid:
• 15-day free trial, no credit card required;
• 1 – 49 employees: 5.00 € / employee / month (minimum 50 € / month / company);
• 50 – 99 employees: 4.50 € / employee / month (10% volume discount);
• 100+ employees: 4.00 € / employee / month (20% volume discount);
• Hardware: 100% cloud solution using any existing tablet or smartphone (device not included).

Start here:
https://qrtime.be

Feel free to reply to this email or give us a call for any questions.

Best regards,
${senderName || 'The QRTime Team'}
Email: ${senderEmail}
Phone / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;
    } else if (pitchFocus === 'kiosk_tableta') {
      subject = `Smart tablet time clock kiosk for ${companyName}`;
      hook = 'Turn any entrance tablet into an intelligent check-in kiosk with dynamic QR.';
      body = `Hello,

Turn any standard tablet at the entrance of ${companyName} into a smart time clock kiosk:
• Staff scan their unique dynamic QR badge in 1 second;
• Live attendance dashboard for managers;
• Monthly timesheets consolidated automatically for payroll.

Conditions & Pricing Grid:
• 15 days full free trial;
• 1 – 49 employees: 5.00 € / employee / month (minimum 50 € / month / company);
• 50 – 99 employees: 4.50 € / employee / month (10% volume discount);
• 100+ employees: 4.00 € / employee / month (20% volume discount);
• Hardware: 100% cloud solution using any existing tablet or smartphone (device not included).

Activate your demo today:
https://qrtime.be

Best regards,
${senderName || 'The QRTime Team'}
Email: ${senderEmail}
Phone / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;
    }

    return { subject, body, aiHook: hook };
  }

  // DE — Deutsch (Germany / Austria / Belgium)
  if (lang === 'de') {
    let subject = `Smarte digitale Zeiterfassung per QR für ${companyName}`;
    let hook = `Sekundenschnelles Stempeln per QR/Tablet, rechtssichere Zeiterfassung und Lohnexport.`;
    let body = `Guten Tag,

wir bieten Ihnen eine smarte Lösung zur digitalen Zeiterfassung, um manuelle Stundenzettel bei ${companyName} vollständig abzulösen: QRTime.

So funktioniert es:
• Keine teure Stempeluhr-Hardware: jedes gewöhnliche Tablet oder Smartphone am Eingang dient als Terminal mit dynamischem QR-Code;
• Lückenlose Erfassung: minutengenaue Arbeitszeiten, Nacht- und Wochenendzuschläge in Echtzeit;
• Schnelle Lohnabrechnung: 1-Klick-Export für die Lohnbuchhaltung und Excel.

Konditionen & Transparente Preisübersicht (nach Teamgröße gestaffelt):
• 15 Tage kostenloser Vollzugriff ohne Kreditkarte und ohne Vertragsbindung;
• 1 – 49 Mitarbeiter: 5,00 € / Mitarbeiter / Monat (Mindestbetrag 50 € / Monat);
• 50 – 99 Mitarbeiter: 4,50 € / Mitarbeiter / Monat (10% Mengenrabatt);
• 100+ Mitarbeiter: 4,00 € / Mitarbeiter / Monat (20% Mengenrabatt);
• Hardware: 100% Cloud-Lösung auf jedem vorhandenen Tablet oder Smartphone (Gerät nicht enthalten).

Starten Sie Ihren kostenlosen Testzugang hier:
https://qrtime.be

Für Fragen oder eine kurze Vorführung antworten Sie einfach auf diese E-Mail oder rufen Sie uns direkt an.

Mit freundlichen Grüßen,
${senderName || 'Ihr QRTime Team'}
E-Mail: ${senderEmail}
Tel / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;

    if (pitchFocus === 'itm_compliance') {
      subject = `Rechtssichere Arbeitszeiterfassung — ${companyName}`;
      hook = 'Fokus auf lückenlose Einhaltung der Arbeitszeiterfassungspflicht.';
      body = `Guten Tag,

mit QRTime erfüllen Sie die gesetzliche Pflicht zur Arbeitszeiterfassung für ${companyName} lückenlos und ohne Papierkram:
• Keine unleserlichen Papierzettel mehr;
• Jede Buchung minutengenau mit Standortvalidierung erfasst;
• Prüffähige Arbeitszeitberichte auf Knopfdruck für Lohnbuchhaltung und Prüfer.

Konditionen & Preisübersicht:
• 15 Tage kostenlos testen, ohne Kreditkarte;
• 1 – 49 Mitarbeiter: 5,00 € / Mitarbeiter / Monat (Mindestbetrag 50 € / Monat);
• 50 – 99 Mitarbeiter: 4,50 € / Mitarbeiter / Monat (10% Mengenrabatt);
• 100+ Mitarbeiter: 4,00 € / Mitarbeiter / Monat (20% Mengenrabatt);
• Hardware: 100% Cloud-Lösung auf jedem vorhandenen Tablet oder Smartphone (Gerät nicht enthalten).

Jetzt kostenlos starten:
https://qrtime.be

Mit freundlichen Grüßen,
${senderName || 'Ihr QRTime Team'}
E-Mail: ${senderEmail}
Tel / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;
    } else if (pitchFocus === 'kiosk_tableta') {
      subject = `Smarte Tablet-Stechuhr am Eingang für ${companyName}`;
      hook = 'Verwandeln Sie jedes Tablet in ein Zeiterfassungsterminal mit dynamischem QR-Code.';
      body = `Guten Tag,

verwandeln Sie jedes handelsübliche Tablet am Eingang von ${companyName} in ein professionelles Zeiterfassungsterminal:
• Mitarbeiter scannen ihren dynamischen Code in 1 Sekunde;
• Live-Übersicht aller anwesenden Mitarbeiter im Management-Dashboard;
• Am Monatsende fertige Stundenübersichten für die Lohnabrechnung.

Konditionen & Preisübersicht:
• 15 Tage kostenlos testen ohne Vertragsbindung;
• 1 – 49 Mitarbeiter: 5,00 € / Mitarbeiter / Monat (Mindestbetrag 50 € / Monat);
• 50 – 99 Mitarbeiter: 4,50 € / Mitarbeiter / Monat (10% Mengenrabatt);
• 100+ Mitarbeiter: 4,00 € / Mitarbeiter / Monat (20% Mengenrabatt);
• Hardware: 100% Cloud-Lösung auf jedem vorhandenen Tablet oder Smartphone (Gerät nicht enthalten).

Testzugang sofort aktivieren:
https://qrtime.be

Mit freundlichen Grüßen,
${senderName || 'Ihr QRTime Team'}
E-Mail: ${senderEmail}
Tel / WhatsApp: ${senderPhone}
Web: https://qrtime.be`;
    }

    return { subject, body, aiHook: hook };
  }

  // Repli par défaut : Français (Belgique / UE)
  return generateFallbackPitch({ companyName, industry, city, pitchFocus, language: 'fr', senderName, senderEmail, senderPhone });
}

// Appel direct à Claude (Anthropic API) pour personnalisation multilingue
async function generateClaudePitch({ companyName, industry, city, website, notes, pitchFocus, language = 'fr', apiKey, senderName = 'QR Time', senderEmail = 'contact@qrtime.be', senderPhone = '' }) {
  const lang = (language || 'fr').toLowerCase();

  const langDirectives = {
    fr: {
      langName: 'Français',
      brand: 'QR Time (https://qrtime.be)',
      context: 'Marché belge et francophone. Souligne le pointage digital rapide par smartphone (QR dynamique) et borne tablette kiosk à l’entrée, feuilles d’heures automatiques pour le secrétariat social (SD Worx, Securex, Liantis, Partena...), conformité stricte du temps de travail (SPF Emploi / CJUE C-55/18), pas de paperasse.'
    },
    nl: {
      langName: 'Nederlands',
      brand: 'QR Time (https://qrtime.be)',
      context: 'Belgische (Vlaanderen) en Nederlandse markt. Benadruk inklokken via smartphone (dynamische QR) en tablet prikklok aan de ingang, urenregistratie voor sociaal secretariaat (SD Worx, Securex, Liantis...), Dimona/aanwezigheidsregistratie.'
    },
    en: {
      langName: 'English',
      brand: 'QR Time (https://qrtime.be)',
      context: 'International and Belgian business audience. Focus on dynamic QR code and tablet kiosk clock-in, eliminating paper timesheets, automated payroll export (SD Worx, Liantis, Securex) and labor law compliance.'
    },
    de: {
      langName: 'Deutsch',
      brand: 'QR Time (https://qrtime.be)',
      context: 'Deutscher und ostbelgischer Markt. Fokus auf digitale Zeiterfassung per QR-Code und Tablet-Kiosk am Eingang, automatisierte Stundennachweise für das Sozialsekretariat, Rechtssicherheit bei Kontrollen.'
    }
  };

  const directive = langDirectives[lang] || langDirectives.fr;

  const prompt = `You are a senior B2B SDR (Sales Development Representative) for "${directive.brand}".
REQUIRED output language: STRICTLY ${directive.langName}.

Market context:
${directive.context}

Prospect profile:
- Company name: "${companyName}"
- Industry: "${industry || 'General'}"
- City / Region: "${city || 'Belgium'}"
- Website: "${website || 'N/A'}"
- Angle / Pitch Focus: "${pitchFocus || 'pontaj_digital'}"
- Additional notes: "${notes || ''}"

Strict requirements:
1. Language: Write the ENTIRE email (subject, body, aiHook) in natural business ${directive.langName}.
2. Style: Direct, professional, B2B value-first without filler clichés.
3. Length: Concise, between 70 and 120 words.
4. Commercial terms (Belgium & EU):
   - 15-day full free trial, no credit card, no commitment;
   - Pricing: 9.90 € excl. VAT / employee / month (150+ employees: negotiated corporate plan);
   - Legal & GDPR compliance: Art. 28 GDPR DPA included, EU hosting, non-invasive (no biometrics);
   - Hardware: 100% cloud software on any existing tablet or smartphone (hardware not supplied).
5. Full signature:
   ${senderName}
   Email: ${senderEmail}
   Phone / WhatsApp: ${senderPhone}
   Web: ${directive.brand}
6. NEVER include emojis in the subject or body.

Reply STRICTLY with a valid JSON object (no markdown fences):
{
  "aiHook": "1 short sentence explaining the angle chosen (in ${directive.langName})",
  "subject": "clean short subject line (max 7 words, in ${directive.langName})",
  "body": "full email body in ${directive.langName} with signature"
}`;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.warn('[HarveyService] Anthropic API error:', res.status, errText);
      throw new Error(`Anthropic error ${res.status}`);
    }

    const data = await res.json();
    const rawContent = data.content?.[0]?.text?.trim() || '';
    
    // Curățăm posibile markere markdown
    const cleaned = rawContent.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      subject: parsed.subject || `Pointage / Zeiterfassung ${companyName}`,
      body: parsed.body || '',
      aiHook: parsed.aiHook || `Généré en ${directive.langName} avec Claude 3.5 Sonnet`
    };
  } catch (err) {
    console.error('[HarveyService] Eroare la apelul Claude, se folosește șablonul inteligent de fallback:', err.message);
    return generateFallbackPitch({ companyName, industry, city, pitchFocus, language: lang, senderName, senderEmail, senderPhone });
  }
}

// Apel direct către Google Gemini (Gemini 3.5 Flash) pentru hiper-personalizare multi-limbă
async function generateGeminiPitch({ companyName, industry, city, website, notes, pitchFocus, language = 'fr', apiKey, senderName = 'QR Time', senderEmail = 'contact@qrtime.be', senderPhone = '' }) {
  const lang = (language || 'fr').toLowerCase();

  const langDirectives = {
    fr: {
      langName: 'Français',
      brand: 'QR Time (https://qrtime.be)',
      context: 'Marché belge et francophone. Souligne le pointage digital rapide par smartphone (QR dynamique) et borne tablette kiosk à l’entrée, feuilles d’heures automatiques pour le secrétariat social (SD Worx, Securex, Liantis, Partena...), conformité stricte du temps de travail (SPF Emploi / CJUE C-55/18), pas de paperasse.'
    },
    nl: {
      langName: 'Nederlands',
      brand: 'QR Time (https://qrtime.be)',
      context: 'Belgische (Vlaanderen) en Nederlandse markt. Benadruk inklokken via smartphone (dynamische QR) en tablet prikklok aan de ingang, urenregistratie voor sociaal secretariaat (SD Worx, Securex, Liantis...), Dimona/aanwezigheidsregistratie.'
    },
    en: {
      langName: 'English',
      brand: 'QR Time (https://qrtime.be)',
      context: 'International and Belgian business audience. Focus on dynamic QR code and tablet kiosk clock-in, eliminating paper timesheets, automated payroll export (SD Worx, Liantis, Securex) and labor law compliance.'
    },
    de: {
      langName: 'Deutsch',
      brand: 'QR Time (https://qrtime.be)',
      context: 'Deutscher und ostbelgischer Markt. Fokus auf digitale Zeiterfassung per QR-Code und Tablet-Kiosk am Eingang, automatisierte Stundennachweise für das Sozialsekretariat, Rechtssicherheit bei Kontrollen.'
    }
  };

  const directive = langDirectives[lang] || langDirectives.fr;

  const prompt = `You are a senior B2B SDR (Sales Development Representative) for "${directive.brand}".
REQUIRED output language: STRICTLY ${directive.langName}.

Market context:
${directive.context}

Prospect profile:
- Company name: "${companyName}"
- Industry: "${industry || 'General'}"
- City / Region: "${city || 'Belgium'}"
- Website: "${website || 'N/A'}"
- Angle / Pitch Focus: "${pitchFocus || 'pontaj_digital'}"
- Additional notes: "${notes || ''}"

Strict requirements:
1. Language: Write the ENTIRE email (subject, body, aiHook) in natural business ${directive.langName}.
2. Style: Direct, professional, B2B value-first without filler clichés.
3. Length: Concise, between 70 and 120 words.
4. Commercial terms (Belgium & EU):
   - 15-day full free trial, no credit card, no commitment;
   - Pricing: 9.90 € excl. VAT / employee / month (150+ employees: negotiated corporate plan);
   - Legal & GDPR compliance: Art. 28 GDPR DPA included, EU hosting, non-invasive (no biometrics);
   - Hardware: 100% cloud software on any existing tablet or smartphone (hardware not supplied).
5. Full signature:
   ${senderName}
   Email: ${senderEmail}
   Phone / WhatsApp: ${senderPhone}
   Web: ${directive.brand}
6. NEVER include emojis in the subject or body.

Reply STRICTLY with a valid JSON object (no markdown fences):
{
  "aiHook": "1 short sentence explaining the angle chosen (in ${directive.langName})",
  "subject": "clean short subject line (max 7 words, in ${directive.langName})",
  "body": "full email body in ${directive.langName} with signature"
}`;

  try {
    let res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!res.ok) {
      // Fallback la gemini-3-flash-preview dacă 3.5 este temporar încărcat
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json'
          }
        })
      });
    }

    if (!res.ok) {
      const errText = await res.text();
      console.warn('[HarveyService] Gemini API error:', res.status, errText);
      throw new Error(`Gemini error ${res.status}`);
    }

    const data = await res.json();
    const rawContent = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    
    // Curățăm posibile markere markdown
    const cleaned = rawContent.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      subject: parsed.subject || `Pontaj digital QR ${companyName}`,
      body: parsed.body || '',
      aiHook: parsed.aiHook || `Généré en ${directive.langName} avec Google Gemini AI`
    };
  } catch (err) {
    console.error('[HarveyService] Eroare la apelul Gemini, se folosește șablonul inteligent de fallback:', err.message);
    return generateFallbackPitch({ companyName, industry, city, pitchFocus, language: lang, senderName, senderEmail, senderPhone });
  }
}

// Recherche d'entreprises locales via Google Places API
async function searchGooglePlacesForLeads({ apiKey, niches, cities, country = 'BE', limit = 20, mapCenter = null }) {
  if (!apiKey) return [];
  const leadsFound = [];
  const seenNames = new Set();
  const perQueryQuota = Math.max(3, Math.ceil(limit / Math.max(1, niches.length * cities.length)));
  const placeLang = country && country.toUpperCase() === 'NL' ? 'nl' : (country && country.toUpperCase() === 'GB' ? 'en' : 'fr');

  for (const curNiche of niches) {
    for (const curCity of cities) {
      if (leadsFound.length >= limit) break;
      try {
        const query = `${curNiche} in ${curCity}, ${country}`;
        let url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${apiKey}&language=${placeLang}&region=${(country || 'be').toLowerCase()}`;
        if (mapCenter && mapCenter.lat && mapCenter.lon) {
          url += `&location=${mapCenter.lat},${mapCenter.lon}&radius=20000`;
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const gRes = await fetch(url, { signal: controller.signal });
        clearTimeout(timeout);

        if (!gRes.ok) {
          console.warn('[GooglePlaces] HTTP Status:', gRes.status);
          continue;
        }

        const gData = await gRes.json();
        if (gData.status === 'REQUEST_DENIED') {
          console.warn('[GooglePlaces] REQUEST_DENIED:', gData.error_message || 'Vérifiez la clé Google Places API');
          return leadsFound;
        }

        const places = (gData.results || []).slice(0, perQueryQuota * 2);
        for (const place of places) {
          if (leadsFound.length >= limit) break;
          const rawName = place.name ? place.name.trim() : '';
          const lowerName = rawName.toLowerCase();
          if (!rawName || seenNames.has(lowerName)) continue;
          seenNames.add(lowerName);

          let phone = '';
          let website = '';
          let formattedAddress = place.formatted_address || '';
          let placeCity = curCity;
          let placeCounty = '';

          if (place.place_id) {
            try {
              const detUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,formatted_phone_number,international_phone_number,website,formatted_address,address_components&key=${apiKey}&language=${placeLang}`;
              const detRes = await fetch(detUrl);
              if (detRes.ok) {
                const detData = await detRes.json();
                if (detData.result) {
                  phone = detData.result.formatted_phone_number || detData.result.international_phone_number || '';
                  website = detData.result.website || '';
                  if (detData.result.formatted_address) {
                    formattedAddress = detData.result.formatted_address;
                  }
                  const components = detData.result.address_components || [];
                  const loc = components.find(c => c.types.includes('locality'));
                  const admin = components.find(c => c.types.includes('administrative_area_level_1'));
                  if (loc?.long_name) placeCity = loc.long_name;
                  if (admin?.long_name) placeCounty = admin.long_name;
                }
              }
            } catch (e) {
              // Ignorăm erori de detalii
            }
          }

          let email = null;
          let cui = null;
          if (website) {
            const details = await scrapeWebsiteDetails(website);
            email = details.email;
            cui = details.cui;
          }

          const cleanPhone = normalizePhoneNumber(phone, country);

          leadsFound.push({
            companyName: rawName,
            address: formattedAddress,
            city: placeCity,
            county: placeCounty,
            country: (country || 'BE').toUpperCase(),
            phone: cleanPhone || phone || null,
            website: website,
            email: email,
            cui: cui,
            rating: place.rating || null,
            userRatingsTotal: place.user_ratings_total || 0,
            lat: place.geometry?.location?.lat || null,
            lon: place.geometry?.location?.lng || null,
            industry: curNiche,
            source: 'google_places'
          });
        }
      } catch (err) {
        console.warn('[GooglePlaces] Search step error:', err.message);
      }
    }
  }
  return leadsFound;
}

// Recherche autonome d'entreprises réelles via Google Maps & annuaire IA
async function searchGoogleMapsDiscoveryLeads({ apiKey, niches, cities, country = 'BE', limit = 20 }) {
  if (!apiKey) return [];
  const leadsFound = [];
  const seenNames = new Set();
  const perQueryQuota = Math.max(3, Math.ceil(limit / Math.max(1, niches.length * cities.length)));

  const geminiModels = [
    'gemini-3.5-flash',
    'gemini-3-flash-preview',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite'
  ];

  for (const curNiche of niches) {
    for (const curCity of cities) {
      if (leadsFound.length >= limit) break;

      const prompt = `You are an accurate B2B business discovery engine (Google Maps Directory).
Identify ${perQueryQuota * 2} REAL, active, verified businesses currently operating in ${curCity}, ${country}, in sector: ${curNiche}.
Strict rules:
1. Only real companies physically located in ${curCity}. NEVER invent placeholder data.
2. Official public phone number (international format, e.g. +32... for Belgium).
3. Official company website or domain.
4. Exact physical street address in ${curCity}.

Reply STRICTLY with a valid JSON array:
[
  {
    "companyName": "Exact Business Name",
    "phone": "+32...",
    "website": "https://...",
    "address": "Rue / Street ..., ${curCity}",
    "industry": "${curNiche}"
  }
]`;

      let candidates = [];
      for (const model of geminiModels) {
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
            })
          });

          if (res.ok) {
            const data = await res.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
              const parsed = JSON.parse(cleaned);
              if (Array.isArray(parsed) && parsed.length > 0) {
                candidates = parsed;
                break;
              }
            }
          }
        } catch (e) {
          console.warn(`[HarveyService] Repli sur le modèle ${model} :`, e.message);
        }
      }

      for (const item of candidates) {
        if (leadsFound.length >= limit) break;
        const rawName = (item.companyName || '').trim();
        const lowerName = rawName.toLowerCase();
        if (!rawName || rawName.length < 3 || seenNames.has(lowerName)) continue;
        seenNames.add(lowerName);

        const normalizedPhone = normalizePhoneNumber(item.phone, country);
        let website = item.website ? item.website.trim() : null;
        if (website && !website.startsWith('http://') && !website.startsWith('https://')) {
          website = `https://${website}`;
        }

        let email = null;
        let cui = null;
        if (website) {
          const details = await scrapeWebsiteDetails(website);
          email = details.email;
          cui = details.cui;
        }

        leadsFound.push({
          companyName: rawName,
          address: item.address || `${curCity}, ${country}`,
          city: curCity,
          country: (country || 'BE').toUpperCase(),
          phone: normalizedPhone || item.phone || null,
          website: website,
          email: email,
          cui: cui,
          industry: curNiche,
          source: 'google_maps',
          notes: 'Identifié via Google Maps Directory'
        });
      }
    }
  }

  return leadsFound;
}

const harveyService = {
  async getSettings() {
    const res = await db.query('SELECT * FROM sales_settings ORDER BY id ASC LIMIT 1');
    if (res.rows.length === 0) {
      return {
        sender_name: 'QR Time',
        sender_email: 'contact@qrtime.be',
        sender_phone: '+32 2 800 00 00',
        daily_send_limit: 25,
        default_pitch: 'pontaj_digital',
        legal_entity_name: 'QR Time',
        legal_vat_number: '',
        legal_address: '',
        b2b_generic_only: true,
        disable_open_tracking: true,
        has_anthropic_key: !!process.env.ANTHROPIC_API_KEY,
        has_google_places_key: !!process.env.GOOGLE_PLACES_API_KEY
      };
    }
    const row = res.rows[0];
    return {
      ...row,
      sender_name: row.sender_name || 'QR Time',
      sender_phone: row.sender_phone || '+32 2 800 00 00',
      legal_entity_name: row.legal_entity_name || row.sender_name || 'QR Time',
      legal_vat_number: row.legal_vat_number || '',
      legal_address: row.legal_address || '',
      b2b_generic_only: row.b2b_generic_only !== false,
      disable_open_tracking: row.disable_open_tracking !== false,
      has_anthropic_key: !!(row.anthropic_api_key || process.env.ANTHROPIC_API_KEY),
      anthropic_api_key: row.anthropic_api_key ? '••••••••' + row.anthropic_api_key.slice(-4) : '',
      has_gemini_key: !!(row.gemini_api_key || process.env.GEMINI_API_KEY),
      gemini_api_key: row.gemini_api_key ? '••••••••' + row.gemini_api_key.slice(-4) : '',
      has_google_places_key: !!(row.google_places_api_key || process.env.GOOGLE_PLACES_API_KEY),
      google_places_api_key: row.google_places_api_key ? '••••••••' + row.google_places_api_key.slice(-4) : ''
    };
  },

  async updateSettings(data) {
    const {
      senderName,
      senderEmail,
      senderPhone,
      dailySendLimit,
      defaultPitch,
      geminiApiKey,
      anthropicApiKey,
      googlePlacesApiKey,
      legalEntityName,
      legalVatNumber,
      legalAddress,
      b2bGenericOnly,
      disableOpenTracking,
    } = data;

    const existing = await db.query('SELECT id FROM sales_settings ORDER BY id ASC LIMIT 1');
    const cleanName = senderName || 'QR Time';
    const cleanEmail = senderEmail || 'contact@qrtime.be';
    const cleanPhone = senderPhone || '+32 2 800 00 00';
    const cleanLimit = parseInt(dailySendLimit, 10) || 25;
    const cleanPitch = defaultPitch || 'pontaj_digital';
    const cleanLegalName = (legalEntityName !== undefined ? legalEntityName : cleanName) || 'QR Time';
    const cleanLegalVat = legalVatNumber !== undefined ? String(legalVatNumber).trim() : '';
    const cleanLegalAddress = legalAddress !== undefined ? String(legalAddress).trim() : '';
    const cleanB2BOnly = b2bGenericOnly !== undefined ? Boolean(b2bGenericOnly) : true;
    const cleanDisableOpenTracking = disableOpenTracking !== undefined ? Boolean(disableOpenTracking) : true;

    if (existing.rows.length === 0) {
      const cleanKey = (k) => (k && !k.includes('••••') ? k.trim() : null);
      const insertRes = await db.query(
        `INSERT INTO sales_settings (
          sender_name, sender_email, sender_phone, daily_send_limit, default_pitch,
          legal_entity_name, legal_vat_number, legal_address, b2b_generic_only, disable_open_tracking,
          gemini_api_key, anthropic_api_key, google_places_api_key, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW()) RETURNING *`,
        [
          cleanName, cleanEmail, cleanPhone, cleanLimit, cleanPitch,
          cleanLegalName, cleanLegalVat, cleanLegalAddress, cleanB2BOnly, cleanDisableOpenTracking,
          cleanKey(geminiApiKey), cleanKey(anthropicApiKey), cleanKey(googlePlacesApiKey)
        ]
      );
      return insertRes.rows[0];
    }

    const updates = [
      'sender_name = $1',
      'sender_email = $2',
      'sender_phone = $3',
      'daily_send_limit = $4',
      'default_pitch = $5',
      'legal_entity_name = $6',
      'legal_vat_number = $7',
      'legal_address = $8',
      'b2b_generic_only = $9',
      'disable_open_tracking = $10'
    ];
    const params = [
      cleanName,
      cleanEmail,
      cleanPhone,
      cleanLimit,
      cleanPitch,
      cleanLegalName,
      cleanLegalVat,
      cleanLegalAddress,
      cleanB2BOnly,
      cleanDisableOpenTracking
    ];
    
    if (geminiApiKey !== undefined) {
      if (geminiApiKey === '') {
        updates.push('gemini_api_key = NULL');
      } else if (!geminiApiKey.includes('••••')) {
        params.push(geminiApiKey.trim());
        updates.push(`gemini_api_key = $${params.length}`);
      }
    }

    if (anthropicApiKey !== undefined) {
      if (anthropicApiKey === '') {
        updates.push('anthropic_api_key = NULL');
      } else if (!anthropicApiKey.includes('••••')) {
        params.push(anthropicApiKey.trim());
        updates.push(`anthropic_api_key = $${params.length}`);
      }
    }

    if (googlePlacesApiKey !== undefined) {
      if (googlePlacesApiKey === '') {
        updates.push('google_places_api_key = NULL');
      } else if (!googlePlacesApiKey.includes('••••')) {
        params.push(googlePlacesApiKey.trim());
        updates.push(`google_places_api_key = $${params.length}`);
      }
    }

    updates.push('updated_at = NOW()');

    const query = `
      UPDATE sales_settings 
      SET ${updates.join(', ')}
      WHERE id = (SELECT id FROM sales_settings ORDER BY id ASC LIMIT 1)
      RETURNING *;
    `;
    const res = await db.query(query, params);
    return res.rows[0];
  },

  // Recherche d'entreprises réelles via Google Places API ou Photon / OpenStreetMap
  async searchRealLeads({ niche = 'restaurants', city = 'Bruxelles', niches = null, cities = null, country = 'BE', limit = 20, campaignId = null, mapCenter = null, bbox = null, googlePlacesApiKey = null }) {
    const targetNiches = Array.isArray(niches) && niches.length > 0 ? niches : [niche];
    const targetCities = Array.isArray(cities) && cities.length > 0 ? cities : [city];
    const targetCountry = (country || 'BE').toUpperCase();
    const requestedTotal = Math.max(4, parseInt(limit, 10) || 20);

    const savedLeads = [];

    let googleApiKey = googlePlacesApiKey || process.env.GOOGLE_PLACES_API_KEY || null;
    if (!googleApiKey) {
      try {
        const sRes = await db.query('SELECT google_places_api_key FROM sales_settings ORDER BY id ASC LIMIT 1');
        if (sRes.rows.length > 0 && sRes.rows[0].google_places_api_key) {
          googleApiKey = sRes.rows[0].google_places_api_key;
        }
      } catch (e) {}
    }

    if (googleApiKey) {
      console.log('[HarveyService] Recherche via Google Places API...');
      const googleResults = await searchGooglePlacesForLeads({
        apiKey: googleApiKey,
        niches: targetNiches,
        cities: targetCities,
        country: targetCountry,
        limit: requestedTotal,
        mapCenter
      });

      for (const item of googleResults) {
        if (savedLeads.length >= requestedTotal) break;

        const existing = await db.query(
          'SELECT id FROM sales_leads WHERE (LOWER(company_name) = LOWER($1) AND LOWER(city) = LOWER($2)) OR (email IS NOT NULL AND email != \'\' AND email = $3)',
          [item.companyName, item.city, item.email || '__no_email__']
        );

        if (existing.rows.length === 0) {
          const targetLang = detectLeadLanguage(item.city, item.country, item.address);
          const fallback = generateFallbackPitch({
            companyName: item.companyName,
            industry: item.industry,
            city: item.city,
            pitchFocus: 'pontaj_digital',
            language: targetLang
          });

          const insertRes = await db.query(`
            INSERT INTO sales_leads (
              campaign_id, company_name, city, country, address, website, email, phone, cui, industry,
              ai_hook, draft_subject, draft_body, language, status, source, notes, lat, lon, rating, user_ratings_total, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pending_review', 'google_places', $15, $16, $17, $18, $19, NOW(), NOW())
            RETURNING *;
          `, [
            campaignId, item.companyName, item.city, item.country, item.address, item.website, item.email, item.phone, item.cui || null, item.industry,
            fallback.aiHook, fallback.subject, fallback.body, targetLang,
            item.rating ? `Google Rating: ${item.rating} (${item.userRatingsTotal || 0} avis)` : null,
            item.lat || null, item.lon || null, item.rating || null, item.userRatingsTotal || 0
          ]);

          savedLeads.push(insertRes.rows[0]);
        }
      }

      if (savedLeads.length >= requestedTotal) {
        return savedLeads;
      }
    }

    if (savedLeads.length < requestedTotal) {
      let geminiKey = null;
      try {
        const sRes = await db.query('SELECT gemini_api_key FROM sales_settings ORDER BY id ASC LIMIT 1');
        if (sRes.rows.length > 0 && sRes.rows[0].gemini_api_key) {
          geminiKey = sRes.rows[0].gemini_api_key;
        }
      } catch (e) {}

      if (geminiKey) {
        console.log('[HarveyService] Recherche via Google Maps & annuaire IA...');
        const mapsResults = await searchGoogleMapsDiscoveryLeads({
          apiKey: geminiKey,
          niches: targetNiches,
          cities: targetCities,
          country: targetCountry,
          limit: requestedTotal - savedLeads.length
        });

        for (const item of mapsResults) {
          if (savedLeads.length >= requestedTotal) break;

          const existing = await db.query(
            'SELECT id FROM sales_leads WHERE (LOWER(company_name) = LOWER($1) AND LOWER(city) = LOWER($2)) OR (email IS NOT NULL AND email != \'\' AND email = $3)',
            [item.companyName, item.city, item.email || '__no_email__']
          );

          if (existing.rows.length === 0) {
            const targetLang = detectLeadLanguage(item.city, item.country, item.address);
            const fallback = generateFallbackPitch({
              companyName: item.companyName,
              industry: item.industry,
              city: item.city,
              pitchFocus: 'pontaj_digital',
              language: targetLang
            });

            const insertRes = await db.query(`
              INSERT INTO sales_leads (
                campaign_id, company_name, city, country, address, website, email, phone, cui, industry,
                ai_hook, draft_subject, draft_body, language, status, source, notes, lat, lon, rating, user_ratings_total, created_at, updated_at
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pending_review', 'google_maps', $15, $16, $17, $18, $19, NOW(), NOW())
              RETURNING *;
            `, [
              campaignId, item.companyName, item.city, item.country, item.address, item.website, item.email, item.phone, item.cui || null, item.industry,
              fallback.aiHook, fallback.subject, fallback.body, targetLang,
              item.notes || 'Identifié via Google Maps Directory',
              item.lat || null, item.lon || null, item.rating || null, item.userRatingsTotal || 0
            ]);

            savedLeads.push(insertRes.rows[0]);
          }
        }
      }

      if (savedLeads.length >= requestedTotal) {
        try {
          const { sendTelegramMessage } = require('./telegramService');
          const withEmail = savedLeads.filter(l => l.email).length;
          const withPhone = savedLeads.filter(l => l.phone).length;
          const text = `*Harvey SDR — Scan Google Maps terminé*\n\n` +
            `*Villes :* ${targetCities.join(', ')}\n` +
            `*Secteurs :* ${targetNiches.join(', ')}\n` +
            `*Nouvelles entreprises :* ${savedLeads.length}\n` +
            `*Avec WhatsApp / Tél. :* ${withPhone}\n` +
            `*Avec e-mail vérifié :* ${withEmail}\n\n` +
            `_Ouvrez le panneau Harvey SDR pour lancer la prise de contact par WhatsApp ou e-mail._`;
          sendTelegramMessage(text);
        } catch (tgErr) {}

        return savedLeads;
      }
    }

    const CITY_COORDS = {
      // România
      'bucurești': { lat: 44.4323, lon: 26.1063 },
      'bucuresti': { lat: 44.4323, lon: 26.1063 },
      'cluj-napoca': { lat: 46.7712, lon: 23.6236 },
      'cluj': { lat: 46.7712, lon: 23.6236 },
      'timișoara': { lat: 45.7537, lon: 21.2257 },
      'timisoara': { lat: 45.7537, lon: 21.2257 },
      'iași': { lat: 47.1585, lon: 27.6014 },
      'iasi': { lat: 47.1585, lon: 27.6014 },
      'brașov': { lat: 45.6579, lon: 25.6012 },
      'brasov': { lat: 45.6579, lon: 25.6012 },
      'constanța': { lat: 44.1807, lon: 28.6343 },
      'constanta': { lat: 44.1807, lon: 28.6343 },
      'craiova': { lat: 44.3302, lon: 23.7949 },
      'oradea': { lat: 47.0722, lon: 21.9211 },
      'sibiu': { lat: 45.7983, lon: 24.1256 },
      'ploiesti': { lat: 44.9400, lon: 26.0240 },
      'ploiești': { lat: 44.9400, lon: 26.0240 },
      'galati': { lat: 45.4353, lon: 28.0080 },
      'galați': { lat: 45.4353, lon: 28.0080 },
      'arad': { lat: 46.1866, lon: 21.3123 },
      'pitesti': { lat: 44.8565, lon: 24.8692 },
      'pitești': { lat: 44.8565, lon: 24.8692 },
      'bacau': { lat: 46.5670, lon: 26.9146 },
      'bacău': { lat: 46.5670, lon: 26.9146 },
      // Belgia
      'bruxelles': { lat: 50.8503, lon: 4.3517 },
      'brussels': { lat: 50.8503, lon: 4.3517 },
      'antwerpen': { lat: 51.2194, lon: 4.4025 },
      'anvers': { lat: 51.2194, lon: 4.4025 },
      'gent': { lat: 51.0543, lon: 3.7174 },
      'gand': { lat: 51.0543, lon: 3.7174 },
      'liege': { lat: 50.6326, lon: 5.5797 },
      'liège': { lat: 50.6326, lon: 5.5797 },
      'charleroi': { lat: 50.4108, lon: 4.4446 },
      'brugge': { lat: 51.2093, lon: 3.2247 },
      'bruges': { lat: 51.2093, lon: 3.2247 },
      'namur': { lat: 50.4674, lon: 4.8719 },
      'mons': { lat: 50.4541, lon: 3.9523 },
      'leuven': { lat: 50.8798, lon: 4.7005 },
      // Franța
      'paris': { lat: 48.8566, lon: 2.3522 },
      'lyon': { lat: 45.7640, lon: 4.8357 },
      'marseille': { lat: 43.2965, lon: 5.3698 },
      'toulouse': { lat: 43.6047, lon: 1.4442 },
      'nice': { lat: 43.7102, lon: 7.2620 },
      'nantes': { lat: 47.2184, lon: -1.5536 },
      'strasbourg': { lat: 48.5734, lon: 7.7521 },
      'bordeaux': { lat: 44.8378, lon: -0.5792 },
      'lille': { lat: 50.6292, lon: 3.0573 },
      // Germania
      'berlin': { lat: 52.5200, lon: 13.4050 },
      'münchen': { lat: 48.1351, lon: 11.5820 },
      'munchen': { lat: 48.1351, lon: 11.5820 },
      'munich': { lat: 48.1351, lon: 11.5820 },
      'frankfurt': { lat: 50.1109, lon: 8.6821 },
      'hamburg': { lat: 53.5511, lon: 9.9937 },
      'köln': { lat: 50.9375, lon: 6.9603 },
      'koln': { lat: 50.9375, lon: 6.9603 },
      'cologne': { lat: 50.9375, lon: 6.9603 },
      'stuttgart': { lat: 48.7758, lon: 9.1829 },
      'düsseldorf': { lat: 51.2277, lon: 6.7735 },
      'dusseldorf': { lat: 51.2277, lon: 6.7735 },
      // Olanda / Țările de Jos
      'amsterdam': { lat: 52.3676, lon: 4.9041 },
      'rotterdam': { lat: 51.9244, lon: 4.4777 },
      'den haag': { lat: 52.0705, lon: 4.3007 },
      'haga': { lat: 52.0705, lon: 4.3007 },
      'the hague': { lat: 52.0705, lon: 4.3007 },
      'utrecht': { lat: 52.0907, lon: 5.1214 },
      'eindhoven': { lat: 51.4416, lon: 5.4697 },
      // Italia
      'roma': { lat: 41.9028, lon: 12.4964 },
      'rome': { lat: 41.9028, lon: 12.4964 },
      'milano': { lat: 45.4642, lon: 9.1900 },
      'milan': { lat: 45.4642, lon: 9.1900 },
      'napoli': { lat: 40.8518, lon: 14.2681 },
      'torino': { lat: 45.0703, lon: 7.6869 },
      'bologna': { lat: 44.4949, lon: 11.3426 },
      'firenze': { lat: 43.7696, lon: 11.2558 },
      // Spania
      'madrid': { lat: 40.4168, lon: -3.7038 },
      'barcelona': { lat: 41.3879, lon: 2.1699 },
      'valencia': { lat: 39.4699, lon: -0.3763 },
      'sevilla': { lat: 37.3891, lon: -5.9845 },
      'málaga': { lat: 36.7213, lon: -4.4214 },
      'malaga': { lat: 36.7213, lon: -4.4214 },
      // Marea Britanie
      'london': { lat: 51.5074, lon: -0.1278 },
      'londra': { lat: 51.5074, lon: -0.1278 },
      'manchester': { lat: 53.4808, lon: -2.2426 },
      'birmingham': { lat: 52.4862, lon: -1.8904 },
      // Austria
      'wien': { lat: 48.2082, lon: 16.3738 },
      'viena': { lat: 48.2082, lon: 16.3738 },
      'vienna': { lat: 48.2082, lon: 16.3738 },
      'graz': { lat: 47.0707, lon: 15.4395 },
      'salzburg': { lat: 47.8095, lon: 13.0550 }
    };

    const mapNicheToTerms = (n) => {
      const s = (n || '').toLowerCase();
      if (s.includes('comptab') || s.includes('secrétariat') || s.includes('sociaal') || s.includes('audit') || s.includes('paie') || s.includes('account')) {
        return ['expert-comptable', 'secrétariat social', 'boekhouder', 'sociaal secretariaat', 'accountant', 'fiduciaire'];
      }
      if (s.includes('hôt') || s.includes('hotel') || s.includes('héberg') || s.includes('hospitalit') || s.includes('pensiu') || s.includes('cazar')) {
        return ['hotel', 'hostel', 'b&b', 'gîte', 'aparthotel'];
      }
      if (s.includes('restaur') || s.includes('horeca') || s.includes('caf') || s.includes('brasser')) {
        return ['restaurant', 'brasserie', 'bistro', 'trattoria', 'pizzeria', 'cafe'];
      }
      if (s.includes('nettoy') || s.includes('schoonmaak') || s.includes('clean') || s.includes('curat')) {
        return ['nettoyage', 'schoonmaak', 'cleaning', 'facility services'];
      }
      if (s.includes('clinic') || s.includes('cabinet') || s.includes('medic') || s.includes('sant') || s.includes('zorg') || s.includes('pharma')) {
        return ['clinique', 'kliniek', 'cabinet', 'medical', 'dentiste', 'medisch'];
      }
      if (s.includes('construct') || s.includes('bâtiment') || s.includes('bouw') || s.includes('instal') || s.includes('travaux')) {
        return ['construction', 'bouwbedrijf', 'aannemer', 'bâtiment', 'entrepreneur'];
      }
      if (s.includes('logistic') || s.includes('entrepôt') || s.includes('magazijn') || s.includes('transport') || s.includes('depozit')) {
        return ['logistique', 'logistiek', 'transport', 'entrepôt', 'warehouse'];
      }
      if (s.includes('industr') || s.includes('manufactur') || s.includes('atelier') || s.includes('produc')) {
        return ['industrie', 'productie', 'atelier', 'factory'];
      }
      if (s.includes('salon') || s.includes('coiff') || s.includes('kapp') || s.includes('beaut')) {
        return ['salon', 'coiffure', 'kapper', 'beauty'];
      }
      if (s.includes('boulang') || s.includes('bakker') || s.includes('patiss') || s.includes('brutar')) {
        return ['boulangerie', 'bakkerij', 'patisserie', 'bakery'];
      }
      if (s.includes('commerce') || s.includes('magasin') || s.includes('retail') || s.includes('winkel') || s.includes('supermarket')) {
        return ['supermarket', 'supermarché', 'magasin', 'winkel', 'retail'];
      }
      if (s.includes('auto') || s.includes('garag') || s.includes('carross')) {
        return ['garage', 'concessionnaire', 'autogarage', 'carrosserie'];
      }
      return [n];
    };

    const cleanCity = (c) => {
      return (c || '').replace(/\s*\((Belgia|Belgique|België|Belgium|România|Romania)\)/gi, '').trim();
    };

    const isValidCompanyName = (name, city) => {
      if (!name || typeof name !== 'string') return false;
      const n = name.trim().toLowerCase();
      if (n.length < 3) return false;
      const generic = ['hotel', 'restaurant', 'hostel', 'pensiune', 'motel', 'bar', 'cafe', 'pub', 'bistro', 'clinica', 'cabinet', 'salon'];
      if (generic.includes(n)) return false;
      if (/^(hotel|restaurant|clinica|salon|pensiune)\s*#?\d+$/i.test(n)) return false;
      if (n === (city || '').toLowerCase()) return false;
      if (n.startsWith('demolare ')) return false;

      // Excludere categorică culte, biserici, institute culturale și instituții publice
      const forbiddenKeywords = [
        'biseric', 'catedral', 'parohi', 'manastir', 'schit', 'sinagog', 'mosche',
        'church', 'eglise', 'kirche', 'cathedral', 'chapel', 'temple',
        'institutul', 'ambasad', 'consulat', 'primari', 'prefectur', 'minister',
        'inspectorat', 'tribunal', 'judecatori', 'parchet', 'penitenciar',
        'cimitir', 'monument', 'statuia', 'parcul ', 'liceul', 'scoala', 'gradinit',
        'universitat', 'facultat', 'colegiul', 'stare civil', 'evidenta persoanelor', 'serviciul public', 'directia ', 'agentia '
      ];
      if (forbiddenKeywords.some(k => n.includes(k))) return false;

      return true;
    };

    const quotaPerNiche = Math.max(2, Math.ceil(requestedTotal / targetNiches.length));

    // Iterăm prin FIECARE nișă în mod garantat, asigurând că nicio nișă nu este înfometată
    for (const curNiche of targetNiches) {
      let nicheSavedCount = 0;
      const terms = mapNicheToTerms(curNiche);

      for (const curCity of targetCities) {
        if (nicheSavedCount >= quotaPerNiche) break;

        const cCity = cleanCity(curCity);
        const normCityLower = cCity.toLowerCase();
        let coords = CITY_COORDS[normCityLower];
        if (mapCenter && mapCenter.lat && mapCenter.lon) {
          coords = { lat: Number(mapCenter.lat), lon: Number(mapCenter.lon) };
        }

        // Dacă orașul nu este în dicționar și nu s-au trimis coordonate manuale de pe hartă, geocodăm dinamic oriunde în lume
        if (!coords && cCity) {
          try {
            const geoRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(cCity + ' ' + (targetCountry || ''))}&limit=1`, {
              headers: { 'User-Agent': 'QRTimeCRM/1.0 (contact@qrtime.be)' }
            });
            if (geoRes.ok) {
              const geoData = await geoRes.json();
              if (geoData.features && geoData.features.length > 0) {
                const [lon, lat] = geoData.features[0].geometry.coordinates;
                coords = { lat, lon };
              }
            }
          } catch (e) {
            // Ignorăm eroarea de geocodare și lăsăm căutarea prin text
          }
        }

        // Construim query-urile Photon: cu coordonate dacă sunt cunoscute + căutare text
        const urlsToTry = [];
        for (const term of terms) {
          if (coords) {
            let pUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(term)}&lat=${coords.lat}&lon=${coords.lon}&limit=50`;
            if (bbox && Array.isArray(bbox) && bbox.length === 4) {
              pUrl += `&bbox=${bbox.join(',')}`;
            }
            urlsToTry.push(pUrl);
          }
          urlsToTry.push(`https://photon.komoot.io/api/?q=${encodeURIComponent(term + ' ' + cCity)}&limit=50`);
        }

        const candidateFeatures = [];
        const seenCandidateNames = new Set();

        for (const url of urlsToTry) {
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 4000);
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeout);
            if (!response.ok) continue;
            const data = await response.json();
            const features = data.features || [];

            for (const feat of features) {
              const p = feat.properties || {};
              const rawName = p.name ? p.name.trim() : '';
              if (!isValidCompanyName(rawName, cCity)) continue;
              const lower = rawName.toLowerCase();
              if (seenCandidateNames.has(lower)) continue;
              seenCandidateNames.add(lower);

              const candCity = (p.city || p.town || p.suburb || p.municipality || '').toLowerCase();
              const candCounty = (p.county || p.state || '').toLowerCase();

              // Verificare strictă a orașului căutat:
              if (normCityLower.includes('bucur')) {
                if (candCounty && !candCounty.includes('bucur') && !candCounty.includes('ilfov')) {
                  continue;
                }
                if (candCity && !candCity.includes('bucur') && !candCity.includes('sector') && !candCity.includes('ilfov')) {
                  continue;
                }
              } else {
                if (candCity && !candCity.includes(normCityLower) && !normCityLower.includes(candCity) && !candCounty.includes(normCityLower)) {
                  continue;
                }
              }

              const detectedCity = p.suburb || p.city || p.town || cCity;
              candidateFeatures.push({ feat, p, rawName, detectedCity });
            }
          } catch (e) {
            console.warn('[HarveyService] Photon fetch error for', url, e.message);
          }
        }

        // Preluăm extratags din Nominatim pentru candidații care au osm_type și osm_id
        const osmIdsToLookup = candidateFeatures
          .filter(c => c.p.osm_type && c.p.osm_id)
          .map(c => `${c.p.osm_type.toUpperCase()}${c.p.osm_id}`);

        const nominatimTagsMap = new Map();
        for (let i = 0; i < osmIdsToLookup.length; i += 35) {
          const chunk = osmIdsToLookup.slice(i, i + 35).join(',');
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 4000);
            const lRes = await fetch(`https://nominatim.openstreetmap.org/lookup?osm_ids=${chunk}&format=json&extratags=1&addressdetails=1`, {
              signal: controller.signal,
              headers: { 'User-Agent': 'QRTimeCRM/1.0 (contact@qrtime.be)' }
            });
            clearTimeout(timeout);
            if (lRes.ok) {
              const lData = await lRes.json();
              for (const item of lData) {
                const idKey = `${(item.osm_type || '').toUpperCase()[0]}${item.osm_id}`;
                nominatimTagsMap.set(idKey, item.extratags || {});
              }
            }
          } catch (e) {
            console.warn('[HarveyService] Nominatim lookup error:', e.message);
          }
        }

        // Sortăm candidații astfel încât cei cu email existent direct în OSM/Nominatim să fie procesați primii instantaneu
        candidateFeatures.sort((a, b) => {
          const idA = `${(a.p.osm_type || '').toUpperCase()[0]}${a.p.osm_id}`;
          const idB = `${(b.p.osm_type || '').toUpperCase()[0]}${b.p.osm_id}`;
          const hasEmailA = !!(a.p.email || a.p.extra?.email || nominatimTagsMap.get(idA)?.email || nominatimTagsMap.get(idA)?.['contact:email']);
          const hasEmailB = !!(b.p.email || b.p.extra?.email || nominatimTagsMap.get(idB)?.email || nominatimTagsMap.get(idB)?.['contact:email']);
          if (hasEmailA && !hasEmailB) return -1;
          if (!hasEmailA && hasEmailB) return 1;
          return 0;
        });

        let scrapeAttempts = 0;

        // Procesăm candidații pentru această nișă și oraș — DOAR companii cu email valid!
        for (const { feat, p, rawName, detectedCity } of candidateFeatures) {
          if (nicheSavedCount >= quotaPerNiche) break;
          if (savedLeads.length >= requestedTotal) break;

          const companyName = rawName;
          const road = p.street || '';
          const houseNumber = p.housenumber || '';
          const district = p.district || p.suburb || '';
          const fullAddress = [road, houseNumber, district, detectedCity].filter(Boolean).join(', ');

          const idKey = `${(p.osm_type || '').toUpperCase()[0]}${p.osm_id}`;
          const extraTags = nominatimTagsMap.get(idKey) || {};

          let website = p.website || p.extra?.website || extraTags.website || extraTags['contact:website'] || null;
          let email = p.email || p.extra?.email || extraTags.email || extraTags['contact:email'] || null;
          let phone = p.phone || p.extra?.phone || extraTags.phone || extraTags['contact:phone'] || null;

          if (!email && website && scrapeAttempts < 25) {
            scrapeAttempts++;
            email = await scrapeEmailFromWebsite(website);
          }

          // Salvăm compania dacă are email SAU telefon valid pentru WhatsApp / apel direct!
          const cleanPhone = normalizePhoneNumber(phone, targetCountry);
          const hasEmail = email && typeof email === 'string' && email.includes('@') && email.length >= 5;
          const hasPhone = cleanPhone && typeof cleanPhone === 'string' && cleanPhone.trim().length >= 6;
          if (!hasEmail && !hasPhone) {
            continue;
          }

          if (hasEmail) {
            email = email.toLowerCase().trim();
          } else {
            email = null;
          }

          // Verificăm dacă există deja în baza de date
          const existing = await db.query(
            'SELECT id FROM sales_leads WHERE (LOWER(company_name) = LOWER($1) AND (LOWER(city) = LOWER($2) OR LOWER(city) LIKE $3)) OR (email IS NOT NULL AND email != \'\' AND email = $4)',
            [companyName, detectedCity, `%${cCity.toLowerCase()}%`, email || '__no_email__']
          );

          if (existing.rows.length === 0) {
            const targetLang = detectLeadLanguage(detectedCity, feat.properties?.country, fullAddress);
            const fallback = generateFallbackPitch({
              companyName,
              industry: curNiche,
              city: detectedCity,
              pitchFocus: 'pontaj_digital',
              language: targetLang
            });

            const detectedCountryCode = (feat.properties?.countrycode || '').toUpperCase();
            if (targetCountry && detectedCountryCode && detectedCountryCode !== targetCountry) {
              continue;
            }
            const leadCountry = detectedCountryCode || targetCountry || 'BE';

            const insertRes = await db.query(`
              INSERT INTO sales_leads (
                campaign_id, company_name, city, country, address, website, email, phone, industry,
                ai_hook, draft_subject, draft_body, language, status, source, notes, created_at, updated_at
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'pending_review', 'osm_map', $14, NOW(), NOW())
              RETURNING *;
            `, [
              campaignId, companyName, detectedCity, leadCountry, fullAddress, website, email, cleanPhone || phone || null, curNiche,
              fallback.aiHook, fallback.subject, fallback.body, targetLang,
              hasPhone ? 'Joignable directement via WhatsApp ou téléphone' : null
            ]);

            savedLeads.push(insertRes.rows[0]);
            nicheSavedCount++;
          }
        }
      }
    }

    // Dacă după căutare numărul este mai mic decât cel cerut, completăm DOAR cu lead-urile existente din ACELEAȘI orașe/țară!
    if (savedLeads.length < requestedTotal) {
      const cleanCityNames = targetCities.map(c => cleanCity(c).toLowerCase());
      const existingRows = await db.query(`
        SELECT * FROM sales_leads 
        WHERE (email IS NOT NULL AND email != '' OR phone IS NOT NULL AND phone != '')
          AND (country = $1 OR $1 = 'GLOBAL' OR $1 = '')
          AND (
            $2::text[] IS NULL 
            OR cardinality($2::text[]) = 0 
            OR LOWER(city) = ANY($2::text[])
            OR EXISTS (
              SELECT 1 FROM unnest($2::text[]) AS tc 
              WHERE LOWER(sales_leads.city) LIKE '%' || tc || '%'
            )
          )
        ORDER BY created_at DESC 
        LIMIT $3
      `, [targetCountry, cleanCityNames, requestedTotal]);

      for (const row of existingRows.rows) {
        if (!savedLeads.some(l => l.id === row.id)) {
          savedLeads.push(row);
        }
        if (savedLeads.length >= requestedTotal) break;
      }
    }

    if (savedLeads.length > 0) {
      try {
        const { sendTelegramMessage } = require('./telegramService');
        const withEmail = savedLeads.filter(l => l.email).length;
        const withPhone = savedLeads.filter(l => l.phone).length;
        const text = `*Harvey SDR — Analyse Google Maps terminée*\n\n` +
          `*Villes :* ${targetCities.join(', ')}\n` +
          `*Secteurs :* ${targetNiches.join(', ')}\n` +
          `*Entreprises identifiées :* ${savedLeads.length}\n` +
          `*Avec WhatsApp / Téléphone :* ${withPhone}\n` +
          `*Avec E-mail vérifié :* ${withEmail}\n\n` +
          `_Ouvrez le panneau Harvey SDR pour lancer la prise de contact par WhatsApp ou e-mail._`;
        sendTelegramMessage(text);
      } catch (tgErr) {}
    }

    return savedLeads;
  },

  // Génération / Régénération du pitch avec IA ou fallback
  async generateLeadPitch(leadId, { customNotes = '', pitchFocus = 'pontaj_digital', language } = {}) {
    const leadRes = await db.query('SELECT * FROM sales_leads WHERE id = $1', [leadId]);
    if (leadRes.rows.length === 0) throw new Error('Prospect introuvable');
    const lead = leadRes.rows[0];

    const targetLang = language || lead.language || detectLeadLanguage(lead.city, null, lead.address);

    // Luăm cheile AI (Gemini sau Claude) și setările expeditorului din sales_settings
    const settingsRes = await db.query('SELECT * FROM sales_settings ORDER BY id ASC LIMIT 1');
    const settings = settingsRes.rows[0] || {};
    const geminiKey = settings.gemini_api_key || process.env.GEMINI_API_KEY;
    const anthropicKey = settings.anthropic_api_key || process.env.ANTHROPIC_API_KEY;
    const senderName = settings.sender_name || 'QR Time';
    const senderEmail = settings.sender_email || 'contact@qrtime.be';
    const senderPhone = settings.sender_phone || '+32 2 800 00 00';

    let pitch;
    if (geminiKey) {
      // Prioritate Google Gemini (conectat cu contul Google / Google One / Google AI)
      pitch = await generateGeminiPitch({
        companyName: lead.company_name,
        industry: lead.industry,
        city: lead.city,
        website: lead.website,
        notes: customNotes || lead.notes,
        pitchFocus,
        language: targetLang,
        apiKey: geminiKey,
        senderName,
        senderEmail,
        senderPhone
      });
    } else if (anthropicKey) {
      // Alternativă Claude 3.5 Sonnet
      pitch = await generateClaudePitch({
        companyName: lead.company_name,
        industry: lead.industry,
        city: lead.city,
        website: lead.website,
        notes: customNotes || lead.notes,
        pitchFocus,
        language: targetLang,
        apiKey: anthropicKey,
        senderName,
        senderEmail,
        senderPhone
      });
    } else {
      pitch = generateFallbackPitch({
        companyName: lead.company_name,
        industry: lead.industry,
        city: lead.city,
        pitchFocus,
        language: targetLang,
        senderName,
        senderEmail,
        senderPhone
      });
    }

    const updated = await db.query(`
      UPDATE sales_leads
      SET draft_subject = $1, draft_body = $2, ai_hook = $3, language = $4, updated_at = NOW()
      WHERE id = $5
      RETURNING *;
    `, [pitch.subject, pitch.body, pitch.aiHook, targetLang, leadId]);

    return updated.rows[0];
  },

  formatLeadEmailHtml(lead, isTest = false, settings = {}) {
    const emailLang = (lead.language || 'fr').toLowerCase();
    const companyName = lead.company_name || ({
      fr: 'Votre entreprise', nl: 'Uw onderneming', de: 'Ihr Unternehmen', en: 'Your company'
    }[emailLang] || 'Votre entreprise');
    const primaryRecipient = emailService.parseRecipients(lead.email || '')[0] || lead.email || 'contact@qrtime.be';
    const unsubscribeUrl = buildUnsubscribeUrl({
      email: primaryRecipient,
      leadId: lead.id || null,
      lang: emailLang,
    });
    let subject = (lead.draft_subject || 'Pointage digital QR').trim();
    subject = subject.replace(/^\[TEST PREVIZUALIZARE\]\s*/i, '').replace(/^Propunere\s+/i, '').replace(/\s*—\s*.*$/, '').trim();
    if (!subject || subject.length < 3) {
      if (emailLang === 'nl') subject = 'Digitale QR prikklok';
      else if (emailLang === 'en') subject = 'Digital QR clock-in';
      else if (emailLang === 'de') subject = 'Digitale QR-Zeiterfassung';
      else subject = 'Pointage digital QR';
    }
    const rawBody = lead.draft_body || lead.pitch_body || '';

    const paragraphs = rawBody.split('\n\n').map(p => p.trim()).filter(Boolean);

    let greeting = ({ fr: 'Bonjour,', nl: 'Hallo,', de: 'Guten Tag,', en: 'Hello,' }[emailLang] || 'Bonjour,');
    let introParagraphs = [];
    let features = [];
    let closingNote = ({
      fr: 'Si vous souhaitez une brève présentation ou une aide à la configuration, vous pouvez répondre directement à cet e-mail ou nous contacter par téléphone.',
      nl: 'Wenst u een korte presentatie of hulp bij de configuratie? Beantwoord gerust deze e-mail of neem telefonisch contact met ons op.',
      de: 'Für eine kurze Vorstellung oder Unterstützung bei der Einrichtung antworten Sie einfach auf diese E-Mail oder rufen Sie uns an.',
      en: 'For a quick walkthrough or setup assistance, feel free to reply directly to this email or call us.'
    }[emailLang] || 'Si vous souhaitez une brève présentation ou une aide à la configuration, vous pouvez répondre directement à cet e-mail.');

    for (const para of paragraphs) {
      const pLow = para.toLowerCase();
      if (pLow.startsWith('bonjour') || pLow.startsWith('hallo') || pLow.startsWith('beste') || pLow.startsWith('guten tag') || pLow.startsWith('hello') || pLow.startsWith('hi ')) {
        greeting = para.split('\n')[0];
      } else if (para.includes('•') || para.includes('- ') || /^\d+\./m.test(para)) {
        const lines = para.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('•') || trimmed.startsWith('-') || /^\d+\./.test(trimmed)) {
            const cleanText = trimmed.replace(/^[•\-\d\.]\s*/, '');
            const cleanLower = cleanText.toLowerCase();
            const isPricingOrExcluded = 
              cleanLower.includes('15 jours') ||
              cleanLower.includes('15 dagen') ||
              cleanLower.includes('15 days') ||
              cleanLower.includes('15 tage') ||
              cleanLower.includes('€') ||
              cleanLower.includes('tarif') ||
              cleanLower.includes('hardware') ||
              cleanLower.includes('matériel') ||
              cleanLower.includes('apparatuur') ||
              cleanLower.includes('collab') ||
              cleanLower.includes('medew');
            if (!isPricingOrExcluded) {
              features.push(cleanText);
            }
          }
        }
      } else if (pLow.includes('cordialement') || pLow.includes('met vriendelijke') || pLow.includes('mit freundlichen') || pLow.includes('best regards') || pLow.startsWith('smart qr')) {
        // Remplacé par la carte de signature
      } else if (pLow.includes('activez') || pLow.includes('découvrez') || para.includes('https://')) {
        // Remplacé par le bouton CTA
      } else if (pLow.includes('pour toute') || pLow.includes('vragen') || pLow.includes('questions')) {
        closingNote = para;
      } else {
        introParagraphs.push(para);
      }
    }

    const getIconConfig = (text, idx) => {
      const lower = text.toLowerCase();
      if (lower.includes('kiosk') || lower.includes('tablet') || lower.includes('smartphone') || lower.includes('terminal') || lower.includes('borne')) {
        return {
          iconName: 'tablet',
          color: '%25232563eb',
          bg: '#eff6ff',
          border: '#bfdbfe'
        };
      }
      if (lower.includes('legal') || lower.includes('spf') || lower.includes('social') || lower.includes('dimona') || lower.includes('conform') || lower.includes('loi') || lower.includes('wet')) {
        return {
          iconName: 'shield-check',
          color: '%2523059669',
          bg: '#ecfdf5',
          border: '#a7f3d0'
        };
      }
      if (lower.includes('export') || lower.includes('paie') || lower.includes('loon') || lower.includes('payroll') || lower.includes('excel')) {
        return {
          iconName: 'file-spreadsheet',
          color: '%25234f46e5',
          bg: '#eef2ff',
          border: '#c7d2fe'
        };
      }
      if (lower.includes('heure') || lower.includes('uur') || lower.includes('uren') || lower.includes('hour') || lower.includes('stund') || lower.includes('temps')) {
        return {
          iconName: 'clock',
          color: '%25230284c7',
          bg: '#f0f9ff',
          border: '#bae6fd'
        };
      }
      if (lower.includes('gps') || lower.includes('chantier') || lower.includes('site') || lower.includes('werf')) {
        return {
          iconName: 'map-pin',
          color: '%2523d97706',
          bg: '#fffbeb',
          border: '#fde68a'
        };
      }

      const defaults = [
        { iconName: 'tablet', color: '%25232563eb', bg: '#eff6ff', border: '#bfdbfe' },
        { iconName: 'shield-check', color: '%2523059669', bg: '#ecfdf5', border: '#a7f3d0' },
        { iconName: 'file-spreadsheet', color: '%25234f46e5', bg: '#eef2ff', border: '#c7d2fe' },
        { iconName: 'clock', color: '%25230284c7', bg: '#f0f9ff', border: '#bae6fd' },
        { iconName: 'qr-code', color: '%25237c3aed', bg: '#faf5ff', border: '#e9d5ff' }
      ];
      return defaults[idx % defaults.length];
    };

    const keyPointLabel = { fr: 'Point clé', nl: 'Kernpunt', de: 'Kernpunkt', en: 'Key highlight' }[emailLang] || 'Point clé';
    const featureCardsHtml = features.map((f, idx) => {
      let title = '';
      let desc = f;
      if (f.includes(':')) {
        const parts = f.split(':');
        title = parts[0].trim();
        desc = parts.slice(1).join(':').trim();
      } else {
        title = `${keyPointLabel} ${idx + 1}`;
      }

      const cfg = getIconConfig(f, idx);
      const iconUrl = `https://images.weserv.nl/?url=api.iconify.design/lucide/${cfg.iconName}.svg?color=${cfg.color}&w=48&h=48&output=png`;

      return `
        <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 18px; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td width="44" valign="top" style="padding-right: 14px;">
                <table cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="width: 38px; height: 38px; border-radius: 10px; background-color: ${cfg.bg}; border: 1.5px solid ${cfg.border}; text-align: center; vertical-align: middle;">
                      <img 
                        src="${iconUrl}" 
                        width="22" 
                        height="22" 
                        alt="${title}"
                        style="display: block; margin: 0 auto; width: 22px; height: 22px; border: 0;"
                      />
                    </td>
                  </tr>
                </table>
              </td>
              <td valign="middle">
                <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 3px; letter-spacing: -0.2px;">${title}</div>
                <div style="font-size: 13px; color: #475569; line-height: 1.5;">${desc}</div>
              </td>
            </tr>
          </table>
        </div>
      `;
    }).join('');

    const posterCaption = {
      fr: 'Borne Kiosk sur tablette à l’entrée &bull; Scan instantané en moins d’une seconde depuis tout smartphone',
      nl: 'Kiosk-terminal op tablet aan de ingang &bull; Snel scannen met elke smartphone zonder app',
      de: 'Tablet-Kiosk am Eingang &bull; Schneller QR-Scan in unter einer Sekunde mit jedem Smartphone',
      en: 'Tablet Kiosk terminal at the entrance &bull; Sub-second QR scan from any smartphone'
    }[emailLang] || 'Borne Kiosk sur tablette à l’entrée &bull; Scan instantané avec tout smartphone';

    const howItWorksTitle = {
      fr: `Comment cela fonctionne pour ${companyName} :`,
      nl: `Hoe dit werkt voor ${companyName}:`,
      de: `So funktioniert es für ${companyName}:`,
      en: `How it works for ${companyName}:`
    }[emailLang] || `Comment cela fonctionne pour ${companyName} :`;

    const html = `
<!DOCTYPE html>
<html lang="${emailLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9; width: 100%;">
    <tr>
      <td align="center" style="padding: 30px 14px;">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 30px rgba(0,0,0,0.06);">
          
          <!-- Header Executive Dark Gradient -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 18px 24px; text-align: left; border-bottom: 3px solid #2563eb;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle">
                    <table cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" valign="middle" style="width: 36px; height: 36px; background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%); border-radius: 10px; text-align: center; vertical-align: middle; box-shadow: 0 4px 12px rgba(37,99,235,0.35); border: 1px solid rgba(255,255,255,0.18); padding: 0; margin: 0; font-size: 0; line-height: 0;">
                          <img 
                            src="https://images.weserv.nl/?url=api.iconify.design/lucide/qr-code.svg?color=%2523ffffff&w=48&h=48&output=png" 
                            width="20" 
                            height="20" 
                            alt="QR Time"
                            style="display: block; margin: 0 auto; width: 20px; height: 20px; border: 0;"
                          />
                        </td>
                        <td style="padding-left: 10px;">
                          <div style="font-size: 20px; font-weight: 900; color: #ffffff; letter-spacing: -0.4px; line-height: 1;">
                            QR<span style="color: #60a5fa;">Time</span>
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Corps Principal Email -->
          <tr>
            <td style="padding: 32px 28px; color: #1e293b;">
              
              <div style="font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
                ${greeting}
              </div>
              <div style="font-size: 14.5px; line-height: 1.65; color: #334155; margin-bottom: 20px;">
                ${introParagraphs.map(p => `<p style="margin: 0 0 12px 0;">${p}</p>`).join('')}
              </div>

              <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin: 20px 0 24px 0;">
                <tr>
                  <td align="center">
                    <a href="https://qrtime.be" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img 
                        src="https://qrtime.be/media/qrtime-demo-poster.jpg" 
                        alt="QR Time Kiosk" 
                        width="544" 
                        style="display: block; width: 100%; max-width: 544px; height: auto; border-radius: 14px; border: 1px solid #cbd5e1; box-shadow: 0 6px 18px rgba(0,0,0,0.08); margin: 0 auto;" 
                      />
                    </a>
                    <div style="font-size: 11px; color: #64748b; margin-top: 8px; font-weight: 600; text-align: center;">
                      ${posterCaption}
                    </div>
                  </td>
                </tr>
              </table>

              <div style="font-size: 13px; font-weight: 700; color: #334155; margin: 20px 0 12px 0;">
                ${howItWorksTitle}
              </div>

              ${featureCardsHtml}

              ${(() => {
                const l = ['nl', 'de', 'en'].includes(emailLang) ? emailLang : 'fr';
                if (l === 'fr') {
                  return `
                    <div style="margin: 26px 0 18px 0; background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.02);">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 14px;">
                        <tr>
                          <td valign="middle">
                            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #2563eb;">
                              Grille Tarifaire Transparente
                            </div>
                            <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 2px;">
                              Facturation adaptée à la taille de votre équipe
                            </div>
                          </td>
                          <td align="right" valign="middle">
                            <span style="display: inline-block; background-color: #dcfce7; color: #166534; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 9999px; border: 1px solid #bbf7d0; white-space: nowrap;">
                              15 Jours d'Essai Gratuit
                            </span>
                          </td>
                        </tr>
                      </table>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">1 – 49 collab.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">5,00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ collaborateur / mois</div>
                            <div style="font-size: 9.5px; color: #2563eb; font-weight: 700; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">Min. 50 € / mois</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #eff6ff; border: 2px solid #2563eb; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 800; color: #1d4ed8; text-transform: uppercase;">50 – 99 collab.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #1d4ed8; margin: 4px 0 2px 0; white-space: nowrap;">4,50 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #3b82f6; white-space: nowrap;">/ collaborateur / mois</div>
                            <div style="font-size: 9.5px; color: #16a34a; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #bfdbfe; white-space: nowrap;">Remise 10%</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">100+ collab.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">4,00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ collaborateur / mois</div>
                            <div style="font-size: 9.5px; color: #4338ca; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">Remise 20%</div>
                          </td>
                        </tr>
                      </table>
                      <div style="font-size: 11px; color: #64748b; margin-top: 12px; text-align: center; line-height: 1.4;">
                        Solution 100% cloud sur tablette ou smartphone existant &bull; Sans matériel obligatoire &bull; Sans carte bancaire
                      </div>
                    </div>
                  `;
                }
                if (l === 'nl') {
                  return `
                    <div style="margin: 26px 0 18px 0; background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.02);">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 14px;">
                        <tr>
                          <td valign="middle">
                            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #2563eb;">
                              Transparant Tarievenoverzicht
                            </div>
                            <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 2px;">
                              Betaal enkel voor actieve medewerkers
                            </div>
                          </td>
                          <td align="right" valign="middle">
                            <span style="display: inline-block; background-color: #dcfce7; color: #166534; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 9999px; border: 1px solid #bbf7d0; white-space: nowrap;">
                              15 Dagen Gratis Testen
                            </span>
                          </td>
                        </tr>
                      </table>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">1 – 49 medew.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">5,00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ medewerker / maand</div>
                            <div style="font-size: 9.5px; color: #2563eb; font-weight: 700; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">Min. 50 € / maand</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #eff6ff; border: 2px solid #2563eb; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 800; color: #1d4ed8; text-transform: uppercase;">50 – 99 medew.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #1d4ed8; margin: 4px 0 2px 0; white-space: nowrap;">4,50 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #3b82f6; white-space: nowrap;">/ medewerker / maand</div>
                            <div style="font-size: 9.5px; color: #16a34a; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #bfdbfe; white-space: nowrap;">10% Korting</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">100+ medew.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">4,00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ medewerker / maand</div>
                            <div style="font-size: 9.5px; color: #4338ca; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">20% Korting</div>
                          </td>
                        </tr>
                      </table>
                      <div style="font-size: 11px; color: #64748b; margin-top: 12px; text-align: center; line-height: 1.4;">
                        100% cloudoplossing op bestaande tablet of smartphone &bull; Geen verplichte hardware &bull; Zonder kredietkaart
                      </div>
                    </div>
                  `;
                }
                if (l === 'de') {
                  return `
                    <div style="margin: 26px 0 18px 0; background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.02);">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 14px;">
                        <tr>
                          <td valign="middle">
                            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #2563eb;">
                              Transparente Preisübersicht
                            </div>
                            <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 2px;">
                              Zahlen Sie nur für aktive Mitarbeiter
                            </div>
                          </td>
                          <td align="right" valign="middle">
                            <span style="display: inline-block; background-color: #dcfce7; color: #166534; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 9999px; border: 1px solid #bbf7d0; white-space: nowrap;">
                              15 Tage Kostenlos Testen
                            </span>
                          </td>
                        </tr>
                      </table>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">1 – 49 Mitarb.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">5,00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ Mitarbeiter / Monat</div>
                            <div style="font-size: 9.5px; color: #2563eb; font-weight: 700; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">Min. 50 € / Monat</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #eff6ff; border: 2px solid #2563eb; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 800; color: #1d4ed8; text-transform: uppercase;">50 – 99 Mitarb.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #1d4ed8; margin: 4px 0 2px 0; white-space: nowrap;">4,50 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #3b82f6; white-space: nowrap;">/ Mitarbeiter / Monat</div>
                            <div style="font-size: 9.5px; color: #16a34a; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #bfdbfe; white-space: nowrap;">10% Rabatt</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">100+ Mitarb.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">4,00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ Mitarbeiter / Monat</div>
                            <div style="font-size: 9.5px; color: #4338ca; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">20% Rabatt</div>
                          </td>
                        </tr>
                      </table>
                      <div style="font-size: 11px; color: #64748b; margin-top: 12px; text-align: center; line-height: 1.4;">
                        100% Cloud-Lösung auf jedem Tablet oder Smartphone &bull; Keine teure Hardware &bull; Ohne Kreditkarte
                      </div>
                    </div>
                  `;
                }
                if (l === 'en') {
                  return `
                    <div style="margin: 26px 0 18px 0; background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.02);">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 14px;">
                        <tr>
                          <td valign="middle">
                            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #2563eb;">
                              Transparent Pricing Grid
                            </div>
                            <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 2px;">
                              Pay only for active team members
                            </div>
                          </td>
                          <td align="right" valign="middle">
                            <span style="display: inline-block; background-color: #dcfce7; color: #166534; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 9999px; border: 1px solid #bbf7d0; white-space: nowrap;">
                              15-Day Free Trial
                            </span>
                          </td>
                        </tr>
                      </table>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">1 – 49 emp.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">5.00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ employee / month</div>
                            <div style="font-size: 9.5px; color: #2563eb; font-weight: 700; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">Min. 50 € / month</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #eff6ff; border: 2px solid #2563eb; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 800; color: #1d4ed8; text-transform: uppercase;">50 – 99 emp.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #1d4ed8; margin: 4px 0 2px 0; white-space: nowrap;">4.50 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #3b82f6; white-space: nowrap;">/ employee / month</div>
                            <div style="font-size: 9.5px; color: #16a34a; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #bfdbfe; white-space: nowrap;">Save 10%</div>
                          </td>
                          <td width="2%"></td>
                          <td width="32%" valign="top" style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 8px; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase;">100+ emp.</div>
                            <div style="font-size: 19px; font-weight: 900; color: #0f172a; margin: 4px 0 2px 0; white-space: nowrap;">4.00 €</div>
                            <div style="font-size: 10px; font-weight: 600; color: #64748b; white-space: nowrap;">/ employee / month</div>
                            <div style="font-size: 9.5px; color: #4338ca; font-weight: 800; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; white-space: nowrap;">Save 20%</div>
                          </td>
                        </tr>
                      </table>
                      <div style="font-size: 11px; color: #64748b; margin-top: 12px; text-align: center; line-height: 1.4;">
                        100% cloud solution on any existing tablet or smartphone &bull; No hardware required &bull; No credit card
                      </div>
                    </div>
                  `;
                }
              })()}

              <!-- Bouton Principal Call-To-Action -->
              <div style="text-align: center; margin: 26px 0;">
                <a href="https://qrtime.be" target="_blank" style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff !important; padding: 16px 36px; border-radius: 9999px; font-weight: 800; font-size: 15px; text-decoration: none; display: inline-block; letter-spacing: 0.2px; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);">
                  ${(() => {
                    const l = emailLang;
                    if (l === 'nl') return 'Start Gratis Proefperiode (15 Dagen) &rarr;';
                    if (l === 'de') return 'Kostenlosen Test Starten (15 Tage) &rarr;';
                    if (l === 'en') return 'Start 15-Day Free Trial &rarr;';
                    return "Activer l'Essai Gratuit (15 Jours) &rarr;";
                  })()}
                </a>
                <div style="font-size: 12px; color: #64748b; margin-top: 10px; font-weight: 500;">
                  ${(() => {
                    const l = emailLang;
                    if (l === 'nl') return 'Geen installatie nodig &bull; Werkt direct op elke tablet of smartphone';
                    if (l === 'de') return 'Keine Installation erforderlich &bull; Funktioniert sofort auf jedem Tablet oder Smartphone';
                    if (l === 'en') return 'No download required &bull; Works instantly on any tablet or smartphone';
                    return 'Sans installation &bull; Fonctionne immédiatement sur toute tablette ou smartphone';
                  })()}
                </div>
              </div>

              <!-- Note de clôture -->
              <div style="font-size: 13.5px; color: #475569; line-height: 1.6; margin: 24px 0 20px 0; border-left: 3px solid #2563eb; padding-left: 14px;">
                ${closingNote}
              </div>

              <!-- Carte Contact Direct -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; margin-top: 20px;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td valign="middle">
                          <div style="font-size: 14px; font-weight: 800; color: #0f172a;">QR Time</div>
                          <div style="font-size: 12.5px; color: #475569; margin-top: 3px;">
                            Email: <a href="mailto:contact@qrtime.be" style="color: #2563eb; text-decoration: none; font-weight: 700;">contact@qrtime.be</a>
                          </div>
                          <div style="font-size: 12px; color: #64748b; margin-top: 2px;">
                            Web: <a href="https://qrtime.be" style="color: #2563eb; text-decoration: none;">https://qrtime.be</a>
                          </div>
                        </td>
                        <td align="right" valign="middle" style="padding-left: 14px;">
                          <a href="https://qrtime.be" target="_blank" style="background-color: #2563eb; color: #ffffff !important; padding: 10px 18px; border-radius: 9999px; font-size: 12px; font-weight: 700; text-decoration: none; display: inline-block; white-space: nowrap;">
                            qrtime.be &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer Legal -->
          <tr>
            ${buildLegalFooterHtml({ companyName, lang: emailLang, settings, unsubscribeUrl })}
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    return { subject, html, unsubscribeUrl };
  },

  async recordUnsubscribe({ token = null, email = null, leadId = null, reason = 'user_opt_out', ipAddress = null }) {
    let targetEmail = email ? String(email).trim().toLowerCase() : null;
    let targetLeadId = leadId ? Number(leadId) : null;
    let lang = 'fr';

    if (token) {
      const verified = verifyUnsubscribeToken(token);
      if (!verified) {
        const err = new Error('Lien de désabonnement invalide ou expiré.');
        err.statusCode = 400;
        throw err;
      }
      targetEmail = verified.email;
      targetLeadId = verified.leadId || targetLeadId;
      lang = verified.lang || 'fr';
    }

    if (!targetEmail && targetLeadId) {
      const lr = await db.query('SELECT email, language FROM sales_leads WHERE id = $1', [targetLeadId]);
      if (lr.rows.length > 0) {
        const parsed = emailService.parseRecipients(lr.rows[0].email || '');
        targetEmail = parsed[0] || null;
        lang = lr.rows[0].language || 'fr';
      }
    }

    if (targetEmail) {
      const domain = targetEmail.includes('@') ? targetEmail.split('@')[1] : null;
      await db.query(
        `INSERT INTO sales_unsubscribes (email, domain, lead_id, reason, ip_address)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO UPDATE SET reason = EXCLUDED.reason, ip_address = COALESCE(EXCLUDED.ip_address, sales_unsubscribes.ip_address)`,
        [targetEmail, domain, targetLeadId || null, reason, ipAddress || null]
      );
      await db.query(
        `UPDATE sales_leads SET status = 'unsubscribed', unsubscribed_at = NOW(), updated_at = NOW()
         WHERE ($1::int IS NOT NULL AND id = $1) OR LOWER(COALESCE(email, '')) LIKE $2`,
        [targetLeadId || null, `%${targetEmail}%`]
      );
    } else if (targetLeadId) {
      await db.query(
        `UPDATE sales_leads SET status = 'unsubscribed', unsubscribed_at = NOW(), updated_at = NOW() WHERE id = $1`,
        [targetLeadId]
      );
    } else {
      const err = new Error('Aucune adresse e-mail ou identifiant de prospect valide.');
      err.statusCode = 400;
      throw err;
    }

    return { email: targetEmail, leadId: targetLeadId, lang };
  },

  // Envoi d'email vers un prospect via Brevo (avec détection automatique de l'email officiel si absent)
  async sendLeadEmail(leadId) {
    const leadRes = await db.query('SELECT * FROM sales_leads WHERE id = $1', [leadId]);
    if (leadRes.rows.length === 0) throw new Error('Prospect introuvable');
    const lead = leadRes.rows[0];

    // Si le prospect n'a pas encore d'email enregistré, tentative d'extraction depuis le site ou MX
    if (!lead.email || !lead.email.trim()) {
      let discoveredEmail = null;

      if (lead.website) {
        try {
          const scraped = await scrapeWebsiteDetails(lead.website);
          if (scraped?.email) {
            discoveredEmail = scraped.email;
          } else {
            const origin = new URL(lead.website.startsWith('http') ? lead.website : `https://${lead.website}`).origin;
            if (origin !== lead.website) {
              const rootScraped = await scrapeWebsiteDetails(origin);
              if (rootScraped?.email) discoveredEmail = rootScraped.email;
            }
          }
        } catch (e) {}
      }

      if (!discoveredEmail) {
        try {
          const sRes = await db.query('SELECT gemini_api_key FROM sales_settings ORDER BY id ASC LIMIT 1');
          const geminiKey = sRes.rows[0]?.gemini_api_key || process.env.GEMINI_API_KEY;
          if (geminiKey) {
            const prompt = `Return ONLY the official public contact email address for the real business "${lead.company_name}" in ${lead.city || 'Belgique'}${lead.website ? ` (website: ${lead.website})` : ''}. Reply STRICTLY with a valid JSON object: {"email": "contact@entreprise.be"} or {"email": ""} if no public email is known.`;
            for (const m of ['gemini-3-flash-preview', 'gemini-3.5-flash']) {
              const gRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${geminiKey}`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
                })
              });
              if (gRes.ok) {
                const gData = await gRes.json();
                const txt = gData.candidates?.[0]?.content?.parts?.[0]?.text || '';
                const parsed = JSON.parse(txt.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim());
                if (parsed?.email && parsed.email.includes('@')) {
                  const candidate = parsed.email.toLowerCase().trim();
                  const domain = candidate.split('@')[1];
                  if (domain) {
                    const dns = require('dns').promises;
                    const mx = await dns.resolveMx(domain).catch(() => []);
                    if (Array.isArray(mx) && mx.length > 0) {
                      discoveredEmail = candidate;
                    }
                  }
                }
                break;
              }
            }
          }
        } catch (e) {}
      }

      if (discoveredEmail) {
        lead.email = discoveredEmail;
        await db.query('UPDATE sales_leads SET email = $1, updated_at = NOW() WHERE id = $2', [discoveredEmail, leadId]);
      }
    }

    if (!lead.email || !lead.email.trim()) {
      throw new Error(`L'entreprise "${lead.company_name}" ne dispose pas d'adresse e-mail publique (téléphone / WhatsApp uniquement).`);
    }

    if (lead.status === 'unsubscribed') {
      throw new Error(`Le prospect "${lead.company_name}" est désabonné (Art. 21 RGPD) et bloqué définitivement.`);
    }

    const settingsRes = await db.query('SELECT * FROM sales_settings ORDER BY id ASC LIMIT 1');
    const settings = settingsRes.rows[0] || {
      sender_name: 'QR Time',
      sender_email: 'contact@qrtime.be',
      daily_send_limit: 25,
      b2b_generic_only: true
    };

    const rawValidEmails = emailService.parseRecipients(lead.email);
    if (rawValidEmails.length === 0) {
      throw new Error(`L'adresse e-mail indiquée n'est pas valide : "${lead.email}"`);
    }

    // Vérification blacklist (sales_unsubscribes)
    const unsubRes = await db.query(
      'SELECT LOWER(email) AS email FROM sales_unsubscribes WHERE LOWER(email) = ANY($1::text[])',
      [rawValidEmails]
    );
    const blacklisted = new Set((unsubRes.rows || []).map((r) => r.email));
    const nonBlacklisted = rawValidEmails.filter((em) => !blacklisted.has(em));
    if (nonBlacklisted.length === 0) {
      throw new Error(`Adresse sur liste noire / désabonnée (Art. 21 RGPD) : ${rawValidEmails.join(', ')}`);
    }

    // Filtre belge Art. XII.13 CDE : adresses B2B génériques uniquement si activé
    const strictB2B = settings.b2b_generic_only !== false;
    const { allowed: validEmails, blocked } = filterCompliantRecipients(nonBlacklisted, { b2bGenericOnly: strictB2B });
    if (validEmails.length === 0) {
      const blockedList = blocked.map((b) => b.email).join(', ');
      throw new Error(`Envoi bloqué (Art. XII.13 CDE) : aucune adresse B2B générique conforme (ex: info@, contact@). Adresses nominatives/personnelles exclues sans opt-in préalable (${blockedList}).`);
    }

    const wasResent = lead.status === 'sent';
    if (wasResent) {
      console.log(`[HarveyService] Renvoi d'e-mail demandé pour le prospect #${leadId} (${lead.company_name}) vers ${validEmails.join(', ')}`);
    }

    // Vérification de la limite quotidienne
    const todayCountRes = await db.query(`
      SELECT COUNT(*) as count 
      FROM sales_leads 
      WHERE status = 'sent' AND email_sent_at >= CURRENT_DATE;
    `);
    const sentToday = parseInt(todayCountRes.rows[0]?.count || 0, 10);
    if (sentToday >= (settings.daily_send_limit || 25)) {
      throw new Error(`La limite quotidienne de ${settings.daily_send_limit} e-mails a été atteinte pour aujourd'hui. Veuillez réessayer demain.`);
    }

    // Génération HTML avec footer légal BCE/RGPD + lien 1-click
    const { subject, html, unsubscribeUrl } = this.formatLeadEmailHtml({ ...lead, email: validEmails[0] }, false, settings);

    // Envoi via Brevo avec en-têtes RFC 8058 List-Unsubscribe
    const sendResult = await emailService.sendEmail({
      to: validEmails,
      subject: subject,
      html: html,
      text: lead.draft_body,
      senderName: settings.sender_name || 'QR Time',
      senderEmail: settings.sender_email || 'contact@qrtime.be',
      headers: {
        'List-Unsubscribe': `<${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
      }
    });

    // Mise à jour du statut
    const updated = await db.query(`
      UPDATE sales_leads
      SET status = 'sent', email_sent_at = NOW(), updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `, [leadId]);

    return { ...updated.rows[0], sendDetails: sendResult, wasResent, excludedNonGeneric: blocked };
  },

  // Envoi d'e-mail de test pour aperçu administrateur
  async sendTestLeadEmail(leadId, targetEmail = null) {
    const leadRes = await db.query('SELECT * FROM sales_leads WHERE id = $1', [leadId]);
    if (leadRes.rows.length === 0) throw new Error('Prospect introuvable');
    const lead = leadRes.rows[0];

    const settingsRes = await db.query('SELECT * FROM sales_settings ORDER BY id ASC LIMIT 1');
    const settings = settingsRes.rows[0] || { sender_name: 'QR Time', sender_email: 'contact@qrtime.be' };

    const recipient = targetEmail || process.env.ADMIN_NOTIFICATION_EMAIL || 'admin@qrtime.be';
    const validRecipients = emailService.parseRecipients(recipient);

    // Génération HTML avec marquage test + footer légal
    const { subject, html } = this.formatLeadEmailHtml(lead, true, settings);

    const sendResult = await emailService.sendEmail({
      to: validRecipients.length > 0 ? validRecipients : recipient,
      subject: subject,
      html: html,
      text: lead.draft_body,
      senderName: settings.sender_name || 'QR Time',
      senderEmail: settings.sender_email || 'contact@qrtime.be'
    });

    return { success: true, recipient: validRecipients.join(', ') || recipient, sendResult };
  },

  // Import en lot depuis CSV / Excel / texte
  async importBulkLeads(leadsArray, campaignId = null) {
    if (!Array.isArray(leadsArray) || leadsArray.length === 0) {
      return { success: false, message: "Aucun prospect envoyé pour l'importation." };
    }

    let imported = 0;
    let skipped = 0;
    const errors = [];

    for (const lead of leadsArray) {
      try {
        const rawName = (lead.company_name || lead.nume_companie || lead.nume || lead.firma || '').trim();
        let email = (lead.email || '').trim().toLowerCase();
        const city = (lead.city || lead.oras || '').trim();
        const country = (lead.country || lead.tara || 'BE').trim().toUpperCase();
        const phone = (lead.phone || lead.telefon || '').trim();
        const industry = (lead.industry || lead.industrie || lead.nisa || 'General').trim();
        const website = (lead.website || lead.site || '').trim();
        const address = (lead.address || lead.adresa || '').trim();

        if (!rawName) {
          skipped++;
          continue;
        }

        if (!email || !email.includes('@') || email.length < 5) {
          skipped++;
          continue;
        }

        // Vérification d'existence
        const existing = await db.query(
          'SELECT id FROM sales_leads WHERE email = $1 OR (LOWER(company_name) = LOWER($2) AND LOWER(city) = LOWER($3))',
          [email, rawName, city]
        );

        if (existing.rows.length > 0) {
          skipped++;
          continue;
        }

        const targetLang = detectLeadLanguage(city, country, address);
        const pitch = generateFallbackPitch({
          companyName: rawName,
          industry,
          city,
          pitchFocus: 'pontaj_digital',
          language: targetLang
        });

        await db.query(`
          INSERT INTO sales_leads (
            campaign_id, company_name, city, country, address, website, email, phone, industry,
            ai_hook, draft_subject, draft_body, language, status, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'pending_review', NOW(), NOW())
        `, [
          campaignId, rawName, city, country, address, website, email, phone, industry,
          pitch.aiHook, pitch.subject, pitch.body, targetLang
        ]);

        imported++;
      } catch (err) {
        errors.push(err.message);
      }
    }

    return { success: true, imported, skipped, errorsCount: errors.length };
  },

  // Récupération des statistiques et événements réels de suivi e-mail depuis Brevo
  async getEmailTrackingStats() {
    let apiKey = (process.env.BREVO_API_KEY || '').trim();
    if (!apiKey) {
      try {
        const sRes = await db.query('SELECT brevo_api_key FROM sales_settings ORDER BY id ASC LIMIT 1');
        if (sRes.rows.length > 0 && sRes.rows[0].brevo_api_key) {
          apiKey = sRes.rows[0].brevo_api_key.trim();
        }
      } catch (e) {}
    }
    if (!apiKey) {
      return {
        success: false,
        message: 'Clé BREVO_API_KEY manquante',
        summary: {
          totalDelivered: 0,
          uniqueOpens: 0,
          totalOpens: 0,
          openRate: '0.0',
          uniqueClicks: 0,
          totalClicks: 0,
          clickRate: '0.0',
          totalBounces: 0
        },
        byEmail: {}
      };
    }

    try {
      const [repRes, evRes] = await Promise.all([
        fetch('https://api.brevo.com/v3/smtp/statistics/reports?limit=30', {
          headers: { 'api-key': apiKey, 'accept': 'application/json' }
        }),
        fetch('https://api.brevo.com/v3/smtp/statistics/events?limit=250&sort=desc', {
          headers: { 'api-key': apiKey, 'accept': 'application/json' }
        })
      ]);

      const repData = await repRes.json();
      const evData = await evRes.json();

      let totalDelivered = 0;
      let totalOpens = 0;
      let uniqueOpens = 0;
      let totalClicks = 0;
      let uniqueClicks = 0;
      let totalBounces = 0;

      for (const r of (repData.reports || [])) {
        totalDelivered += (r.delivered || 0);
        totalOpens += (r.opens || 0);
        uniqueOpens += (r.uniqueOpens || 0);
        totalClicks += (r.clicks || 0);
        uniqueClicks += (r.uniqueClicks || 0);
        totalBounces += (r.hardBounces || 0) + (r.softBounces || 0);
      }

      const openRate = totalDelivered > 0 ? ((uniqueOpens / totalDelivered) * 100).toFixed(1) : '0.0';
      const clickRate = totalDelivered > 0 ? ((uniqueClicks / totalDelivered) * 100).toFixed(1) : '0.0';

      const byEmail = {};
      for (const e of (evData.events || [])) {
        if (!e.email) continue;
        const em = e.email.toLowerCase().trim();
        if (!byEmail[em]) {
          byEmail[em] = {
            opens: 0,
            clicks: 0,
            links: [],
            firstOpenAt: null,
            lastOpenAt: null,
            firstClickAt: null,
            lastClickAt: null,
            bounces: 0,
            bounceType: null,
            bounceReason: null
          };
        }
        const record = byEmail[em];
        if (e.event === 'opened') {
          record.opens++;
          if (!record.lastOpenAt) record.lastOpenAt = e.date;
          record.firstOpenAt = e.date;
        }
        if (e.event === 'clicks') {
          record.clicks++;
          if (!record.lastClickAt) record.lastClickAt = e.date;
          record.firstClickAt = e.date;
          if (e.link && !record.links.includes(e.link)) {
            record.links.push(e.link);
          }
        }
        if (e.event === 'hardBounces' || e.event === 'softBounces') {
          record.bounces++;
          record.bounceType = e.event === 'hardBounces' ? 'hard' : 'soft';
          if (e.reason) record.bounceReason = e.reason;
        }
      }

      return {
        success: true,
        summary: {
          totalDelivered,
          uniqueOpens,
          totalOpens,
          openRate,
          uniqueClicks,
          totalClicks,
          clickRate,
          totalBounces
        },
        byEmail
      };
    } catch (err) {
      console.error('[HarveyService] Eroare la preluarea statisticilor Brevo:', err);
      return {
        success: false,
        message: err.message,
        summary: {
          totalDelivered: 0,
          uniqueOpens: 0,
          totalOpens: 0,
          openRate: '0.0',
          uniqueClicks: 0,
          totalClicks: 0,
          clickRate: '0.0',
          totalBounces: 0
        },
        byEmail: {}
      };
    }
  },

  generateFallbackPitch,
  generateClaudePitch,
  detectLeadLanguage
};

module.exports = harveyService;
