import React, { useState, useEffect, useMemo } from 'react';
import { getApiUrl, getAuthHeaders } from '../../utils/apiUrl';
import {
  Sparkles,
  Search,
  Settings,
  Mail,
  Send,
  Eye,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Phone,
  UserPlus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Inbox,
  CheckSquare,
  Square,
  Tag,
  MousePointerClick,
  RotateCcw,
  MapPin,
  MessageCircle,
  ChevronDown,
  X,
  Globe,
  Ban
} from 'lucide-react';
import HarveySearchModal, {
  FlagBE,
  FlagFR,
  FlagDE,
  FlagNL,
  FlagIT,
  FlagES,
  FlagGB,
  FlagAT,
  getCountryNames
} from './HarveySearchModal';
import HarveyReviewEmailModal from './HarveyReviewEmailModal';
import HarveySettingsModal from './HarveySettingsModal';
import HarveyAddLeadModal from './HarveyAddLeadModal';
import HarveyImportModal from './HarveyImportModal';
import { useTranslation } from '../../utils/i18n';

const DIAL_BY_COUNTRY = {
  BE: '32',
  FR: '33',
  NL: '31',
  DE: '49',
  AT: '43',
  IT: '39',
  ES: '34',
  GB: '44'
};

export const renderCountryFlag = (c) => {
  const code = (c || 'BE').toUpperCase();
  if (code === 'BE') return <FlagBE />;
  if (code === 'FR') return <FlagFR />;
  if (code === 'DE') return <FlagDE />;
  if (code === 'NL') return <FlagNL />;
  if (code === 'IT') return <FlagIT />;
  if (code === 'ES') return <FlagES />;
  if (code === 'GB') return <FlagGB />;
  if (code === 'AT') return <FlagAT />;
  return <Globe size={12} className="text-slate-400 shrink-0" />;
};

const getLeadEmails = (emailStr) => {
  if (!emailStr) return [];
  const parts = String(emailStr).split(/[;,\/\|\n\r\s]+/);
  const seen = new Set();
  const list = [];
  for (let p of parts) {
    p = p.trim().replace(/^<|>$/g, '').replace(/^['"]|['"]$/g, '').toLowerCase();
    if (p && p.includes('@') && !seen.has(p)) {
      seen.add(p);
      list.push(p);
    }
  }
  return list;
};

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

const isGenericB2BEmail = (email) => {
  const clean = String(email || '').trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return false;
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  if (CONSUMER_DOMAINS.has(domain)) return false;
  const head = (local.split(/[._+-]/)[0] || '').replace(/\d+$/, '');
  return FUNCTIONAL_PREFIXES.has(head);
};

const getWhatsAppUrl = (lead, language = 'fr') => {
  if (!lead || !lead.phone) return null;
  const dial = DIAL_BY_COUNTRY[(lead.country || 'BE').toUpperCase()] || '32';
  let digits = lead.phone.replace(/[^0-9]/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = dial + digits.slice(1);
  else if (!digits.startsWith(dial) && digits.length <= 9) digits = dial + digits;
  if (digits.length < 10) return null;

  const company = lead.company_name || 'your team';
  const city = lead.city ? ` (${lead.city})` : '';
  let msg = `Bonjour, je vous contacte de la part de QR Time (qrtime.be) pour ${company}${city}.\n\nNous proposons une pointeuse digitale par QR Code sur tablette ou mobile conforme au droit social belge et RGPD, sans matériel coûteux.\n\nEssai gratuit de 15 jours disponible. Souhaitez-vous une rapide démo ?`;
  if (language === 'nl') {
    msg = `Goedendag, ik neem contact op namens QR Time (qrtime.be) voor ${company}${city}.\n\nWij bieden een digitale prikklok via QR-code op tablet of mobiel conform de Belgische en EU-wetgeving, zonder dure hardware.\n\n15 dagen gratis proefperiode beschikbaar. Wenst u een korte demo?`;
  } else if (language === 'en') {
    msg = `Hello, I am reaching out from QR Time (qrtime.be) for ${company}${city}.\n\nWe provide a compliant digital QR code time-clock solution on tablet or mobile with zero expensive hardware.\n\n15-day free trial available. Would you like a quick demo?`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
};

const isMobilePhone = (phone) => {
  if (!phone) return false;
  const digits = phone.replace(/[^0-9]/g, '');
  return (
    digits.startsWith('324') ||
    digits.startsWith('04') ||
    digits.startsWith('336') ||
    digits.startsWith('337') ||
    digits.startsWith('316') ||
    digits.startsWith('06')
  );
};

const H_SDR = {
  fr: {
    fetchErr: 'Erreur lors du chargement des données Harvey.',
    otherIndustry: 'Autres secteurs',
    noSelectedEmail: 'Aucune entreprise sélectionnée ne possède d’adresse e-mail (téléphone / WhatsApp uniquement).',
    bulkSendFail: 'Échec de l’envoi groupé.',
    bulkSendOk: (n) => `${n} e-mails envoyés avec succès via Brevo !`,
    bulkSendErr: 'Erreur lors de l’envoi groupé des e-mails.',
    bulkDeleteFail: 'Échec de la suppression groupée.',
    bulkRegenFail: 'Échec de la régénération groupée.',
    leadDeleted: 'Lead retiré de la liste.',
    leadDeleteErr: 'Erreur lors de la suppression du lead.',
    invalidEmailInput: 'Veuillez saisir une adresse e-mail valide dans le champ Destinataire.',
    sendFailed: 'L’envoi a échoué.',
    sendSuccess: (name) => `E-mail envoyé avec succès à ${name} !`,
    title: 'Prospection Clients',
    companiesCount: (n) => `${n} entreprises`,
    subtitle: 'Identification automatique B2B, pitch personnalisé et génération de leads',
    selectedCount: (n) => `${n} sélectionnés`,
    selectAllFiltered: (n) => `Sélectionner les ${n} résultats filtrés`,
    skipNoEmailTitle: (n) => `${n} entreprises n’ont pas d’e-mail et seront ignorées`,
    sendToSelectedTitle: 'Envoyer l’e-mail aux entreprises sélectionnées',
    bulkSending: (n) => `Envoi de ${n} e-mails...`,
    bulkResend: (n) => `Renvoyer e-mail (${n})`,
    bulkMixed: (n) => `Envoyer / Renvoyer (${n})`,
    bulkSend: (n) => `Envoyer e-mail (${n})`,
    withoutEmailNote: (n) => `${n} sans e-mail (WhatsApp seul)`,
    regenAiBtn: 'Régénérer IA',
    deleteBtn: 'Supprimer',
    deselectBtn: 'Désélectionner',
    searchPh: 'Rechercher entreprise, ville, e-mail...',
    allCountries: (n) => `Tous les pays (${n})`,
    allCities: 'Toutes les villes',
    allNiches: (n) => `Toutes les recherches (${n})`,
    gmapsBtn: 'Google Maps',
    gmapsTitle: 'Ouvrir la prospection Google Maps & entreprises locales',
    manualBtn: 'Manuel',
    importCsvBtn: 'Import CSV',
    settingsTitle: 'Paramètres Harvey',
    refreshTitle: 'Actualiser',
    activeFilters: 'Filtres actifs :',
    filterSource: 'Source :',
    filterNiche: 'Secteur :',
    filterCity: 'Ville :',
    filterCountry: 'Pays :',
    filterSearch: 'Recherche :',
    resetFilters: 'Réinitialiser tous les filtres',
    tabAll: (n) => `Tous (${n})`,
    tabGmapsTitle: 'Filtrer uniquement les leads trouvés via Google Maps',
    tabPending: (n) => `En attente (${n})`,
    tabSent: (n) => `Envoyés (${n})`,
    tabOpened: (n) => `Ouverts (${n})`,
    tabClicked: (n) => `Clics lien (${n})`,
    tabConverted: (n) => `Convertis (${n})`,
    tabUnsubscribed: (n) => `Désabonnés (${n})`,
    displayedSummary: (f, tot) => `${f} affichés sur ${tot} entreprises`,
    loadingLeads: 'Chargement des prospects Harvey...',
    emptyTitle: 'Aucun prospect trouvé',
    emptyDesc: 'Utilisez le bouton « Google Maps » pour scanner automatiquement des entreprises réelles dans vos secteurs cibles.',
    emptyCta: 'Lancer la recherche',
    selectPageTitle: 'Sélectionner toute la page',
    colCompanyLoc: 'Entreprise & Localisation',
    colTypeSource: 'Secteur & Source',
    colContact: 'Contact',
    colStatus: 'Statut',
    colActions: 'Actions',
    openSiteTitle: 'Ouvrir le site officiel',
    openMapsTitle: 'Voir sur Google Maps',
    unspecified: 'Non précisé',
    belgium: 'Belgique',
    vatLabel: 'TVA',
    filterNicheTitle: (ind) => `Filtrer uniquement : ${ind}`,
    srcMapsTitle: 'Lead identifié directement via Google Maps',
    srcManualTitle: 'Ajouté manuellement',
    srcCsvTitle: 'Importé depuis fichier CSV',
    srcImportCsv: 'Import CSV',
    srcManual: 'Manuel',
    waDirectLabel: 'WhatsApp / Tél direct',
    emailNotFound: 'E-mail introuvable',
    multiSendLabel: (n) => `Envoi aux ${n} adresses`,
    stConverted: 'Converti',
    stActiveTenant: 'Client actif',
    linksVisitedTitle: (links) => `Liens consultés :\n${links}`,
    stClicked: (n) => `Clic lien (${n})`,
    openedCountTitle: (n) => `E-mail ouvert ${n} fois`,
    stOpened: (n) => `Ouvert (${n})`,
    bounceReasonPrefix: 'Motif rejet :',
    bounceHardReason: 'Adresse e-mail inexistante sur le serveur',
    bounceSoftReason: 'E-mail rejeté par le serveur destinataire',
    bounceHardLabel: 'Inexistant',
    bounceSoftLabel: 'Rejeté',
    stSent: 'E-mail envoyé',
    stPending: 'En attente',
    stUnsubscribed: 'Désabonné',
    stOptOutArt21: 'Art. 21 RGPD',
    optInBadge: 'Opt-in requis',
    actWaTitle: 'Ouvrir WhatsApp avec message préparé (1 clic)',
    actPreviewTitle: 'Prévisualiser et envoyer l’e-mail',
    actResendTitle: 'E-mail envoyé — cliquer pour renvoyer',
    actSendTitle: 'Approuver et envoyer l’e-mail maintenant',
    actAddEmailTitle: 'Aucun e-mail enregistré — cliquer pour saisir et envoyer',
    actConvertTitle: 'Créer un compte client depuis ce lead',
    actBlacklistTitle: 'Désabonner / Liste noire (Art. 21 RGPD)',
    actDeleteTitle: 'Supprimer (confirmation)',
    showingRange: (a, b, tot) => `Affichage ${a}–${b} sur ${tot}`,
    rowsLabel: 'Lignes :',
    toastSearchAdded: (n) => `${n} entreprises ajoutées à la liste !`,
    toastLeadAdded: 'Lead ajouté avec succès !',
    toastImported: (n) => `${n} nouveaux leads importés avec succès !`,
    toastSettingsSaved: 'Paramètres Harvey enregistrés !',
    confirmResendTitle: 'Confirmer le renvoi d’e-mail',
    confirmSendTitle: 'Confirmer l’envoi d’e-mail',
    confirmResendSub: 'Réexpédition manuelle via Brevo',
    confirmSendSub: 'Vérification manuelle avant envoi Brevo',
    close: 'Fermer',
    lblCompany: 'Entreprise :',
    lblPrevSent: 'Envoyé précédemment :',
    lblRecipients: (n) => `Destinataires (${n}) :`,
    lblRecipient: 'Destinataire e-mail :',
    recipientPh: 'Saisir l’adresse e-mail (ex : contact@entreprise.be)',
    lblSubject: 'Objet :',
    defaultSubject: 'Pointage digital QR',
    hidePreview: 'Masquer l’aperçu',
    previewContent: 'Prévisualiser le contenu de l’e-mail',
    autoGenNote: '(Le texte sera généré automatiquement par Harvey SDR au moment de l’envoi)',
    confirmResendMulti: (co, n, list) => `Ce lead a déjà été contacté. Voulez-vous renvoyer cet e-mail à ${co} ? Il sera envoyé aux ${n} adresses (${list}).`,
    confirmResendSingle: (co) => `Ce lead a déjà été contacté. Voulez-vous renvoyer cet e-mail à ${co} sur l’adresse enregistrée ?`,
    confirmSendMulti: (co, n, list) => `Confirmer l’envoi de cet e-mail à ${co} ? Il sera livré aux ${n} adresses (${list}).`,
    confirmSendSingle: (co) => `Confirmer l’envoi de cet e-mail à ${co} sur son adresse de contact ?`,
    cancel: 'Annuler',
    hideBtnShort: 'Masquer aperçu',
    showBtnShort: 'Aperçu e-mail',
    resending: 'Renvoi...',
    sending: 'Envoi...',
    resendBtn: 'Renvoyer e-mail',
    confirmSendBtn: 'Confirmer & Envoyer',
    delSingleTitle: 'Supprimer le lead',
    delConfirmSub: 'Confirmer la suppression de la liste',
    delSingleBody: (co) => `Voulez-vous vraiment supprimer ${co} de Harvey SDR ? Cette action est irréversible.`,
    delSingleBtn: 'Supprimer le lead',
    delBulkTitle: 'Suppression groupée',
    delBulkSub: 'Confirmer la suppression multiple',
    delBulkBody: (n) => `Voulez-vous vraiment supprimer définitivement les ${n} leads sélectionnés ?`,
    delBulkBtn: (n) => `Supprimer (${n})`,
    unsubSingleTitle: 'Ajouter à la liste noire (RGPD)',
    unsubSingleSub: 'Blocage définitif de prospection (Art. 21)',
    unsubSingleBody: (co) => `Confirmer le désabonnement définitif de ${co} ? Aucun e-mail ne pourra plus lui être envoyé depuis Harvey SDR.`,
    unsubSingleBtn: 'Bloquer (Opt-out)',
    unsubDone: 'Prospect ajouté à la liste noire (Art. 21 RGPD).',
    unsubErr: 'Erreur lors du désabonnement.'
  },
  nl: {
    fetchErr: 'Fout bij het ophalen van Harvey-gegevens.',
    otherIndustry: 'Overige sectoren',
    noSelectedEmail: 'Geen van de geselecteerde bedrijven heeft een e-mailadres (alleen telefoon / WhatsApp).',
    bulkSendFail: 'Bulkzending mislukt.',
    bulkSendOk: (n) => `${n} e-mails succesvol verzonden via Brevo!`,
    bulkSendErr: 'Fout bij verzenden van bulk e-mails.',
    bulkDeleteFail: 'Bulkverwijdering mislukt.',
    bulkRegenFail: 'Bulkregeneratie mislukt.',
    leadDeleted: 'Lead uit de lijst verwijderd.',
    leadDeleteErr: 'Fout bij het verwijderen van de lead.',
    invalidEmailInput: 'Voer een geldig e-mailadres in bij Ontvanger.',
    sendFailed: 'Verzenden mislukt.',
    sendSuccess: (name) => `E-mail succesvol verzonden naar ${name}!`,
    title: 'Klantenprospectie',
    companiesCount: (n) => `${n} bedrijven`,
    subtitle: 'Automatische B2B-herkenning, gepersonaliseerde pitch en leadgeneratie',
    selectedCount: (n) => `${n} geselecteerd`,
    selectAllFiltered: (n) => `Selecteer alle ${n} resultaten in deze filter`,
    skipNoEmailTitle: (n) => `${n} bedrijven hebben geen e-mail en worden overgeslagen`,
    sendToSelectedTitle: 'E-mail verzenden naar geselecteerde bedrijven',
    bulkSending: (n) => `${n} e-mails verzenden...`,
    bulkResend: (n) => `Opnieuw sturen (${n})`,
    bulkMixed: (n) => `Verzenden / Opnieuw (${n})`,
    bulkSend: (n) => `E-mail verzenden (${n})`,
    withoutEmailNote: (n) => `${n} zonder e-mail (alleen WhatsApp)`,
    regenAiBtn: 'AI Regenereren',
    deleteBtn: 'Verwijderen',
    deselectBtn: 'Deselecteren',
    searchPh: 'Zoek bedrijf, stad, e-mail...',
    allCountries: (n) => `Alle landen (${n})`,
    allCities: 'Alle steden',
    allNiches: (n) => `Alle zoekopdrachten (${n})`,
    gmapsBtn: 'Google Maps',
    gmapsTitle: 'Open Google Maps prospectiemodule & lokale bedrijven',
    manualBtn: 'Handmatig',
    importCsvBtn: 'CSV-import',
    settingsTitle: 'Harvey-instellingen',
    refreshTitle: 'Vernieuwen',
    activeFilters: 'Actieve filters:',
    filterSource: 'Bron:',
    filterNiche: 'Sector:',
    filterCity: 'Stad:',
    filterCountry: 'Land:',
    filterSearch: 'Zoekopdracht:',
    resetFilters: 'Alle filters resetten',
    tabAll: (n) => `Alle (${n})`,
    tabGmapsTitle: 'Filter exclusief op leads via Google Maps',
    tabPending: (n) => `In wachtrij (${n})`,
    tabSent: (n) => `Verzonden (${n})`,
    tabOpened: (n) => `Geopend (${n})`,
    tabClicked: (n) => `Linkkliks (${n})`,
    tabConverted: (n) => `Geconverteerd (${n})`,
    tabUnsubscribed: (n) => `Uitgeschreven (${n})`,
    displayedSummary: (f, tot) => `${f} weergegeven van ${tot} bedrijven`,
    loadingLeads: 'Harvey-prospects laden...',
    emptyTitle: 'Geen prospects gevonden',
    emptyDesc: 'Gebruik de knop "Google Maps" om automatisch echte bedrijven te vinden in uw doelrectoren.',
    emptyCta: 'Zoekopdracht starten',
    selectPageTitle: 'Alles op deze pagina selecteren',
    colCompanyLoc: 'Bedrijf & Locatie',
    colTypeSource: 'Sector & Bron',
    colContact: 'Contact',
    colStatus: 'Status',
    colActions: 'Acties',
    openSiteTitle: 'Officiële website openen',
    openMapsTitle: 'Bekijk op Google Maps',
    unspecified: 'Niet opgegeven',
    belgium: 'België',
    vatLabel: 'BTW',
    filterNicheTitle: (ind) => `Filter alleen op: ${ind}`,
    srcMapsTitle: 'Lead gevonden via Google Maps',
    srcManualTitle: 'Handmatig toegevoegd',
    srcCsvTitle: 'Geïmporteerd via CSV-bestand',
    srcImportCsv: 'CSV-import',
    srcManual: 'Handmatig',
    waDirectLabel: 'Direct WhatsApp / Tel',
    emailNotFound: 'E-mail niet gevonden',
    multiSendLabel: (n) => `Verzenden naar beide (${n})`,
    stConverted: 'Geconverteerd',
    stActiveTenant: 'Actieve klant',
    linksVisitedTitle: (links) => `Bezochte links:\n${links}`,
    stClicked: (n) => `Linkklik (${n})`,
    openedCountTitle: (n) => `E-mail ${n} keer geopend`,
    stOpened: (n) => `Geopend (${n})`,
    bounceReasonPrefix: 'Reden weigering:',
    bounceHardReason: 'E-mailadres bestaat niet op server',
    bounceSoftReason: 'E-mail geweigerd door ontvangende server',
    bounceHardLabel: 'Onbestaand',
    bounceSoftLabel: 'Geweigerd',
    stSent: 'E-mail verzonden',
    stPending: 'In wachtrij',
    stUnsubscribed: 'Uitgeschreven',
    stOptOutArt21: 'Art. 21 AVG',
    optInBadge: 'Opt-in vereist',
    actWaTitle: 'Open WhatsApp met voorbereid bericht (1-Click)',
    actPreviewTitle: 'E-mail bekijken en verzenden (Snelle bevestiging)',
    actResendTitle: 'E-mail verzonden — klik om opnieuw te sturen',
    actSendTitle: 'E-mail nu goedkeuren & verzenden',
    actAddEmailTitle: 'Geen e-mail opgeslagen — klik om in te voeren',
    actConvertTitle: 'Klantaccount aanmaken vanuit deze lead',
    actBlacklistTitle: 'Uitschrijven / Zwarte lijst (Art. 21 AVG)',
    actDeleteTitle: 'Verwijderen (met bevestiging)',
    showingRange: (a, b, tot) => `Weergave ${a}–${b} van ${tot}`,
    rowsLabel: 'Rijen:',
    toastSearchAdded: (n) => `${n} bedrijven toegevoegd aan lijst!`,
    toastLeadAdded: 'Lead succesvol toegevoegd!',
    toastImported: (n) => `${n} nieuwe leads succesvol geïmporteerd!`,
    toastSettingsSaved: 'Harvey-instellingen opgeslagen!',
    confirmResendTitle: 'Opnieuw verzenden bevestigen',
    confirmSendTitle: 'Verzending e-mail bevestigen',
    confirmResendSub: 'Handmatige herverzending via Brevo',
    confirmSendSub: 'Handmatige controle vóór verzending via Brevo',
    close: 'Sluiten',
    lblCompany: 'Bedrijf:',
    lblPrevSent: 'Eerder verzonden:',
    lblRecipients: (n) => `Ontvangers (${n}):`,
    lblRecipient: 'Ontvanger e-mail:',
    recipientPh: 'Voer e-mailadres in (bijv.: contact@bedrijf.be)',
    lblSubject: 'Onderwerp:',
    defaultSubject: 'Digitale QR-prikklok',
    hidePreview: 'Voorbeeld verbergen',
    previewContent: 'E-mailinhoud bekijken',
    autoGenNote: '(Tekst wordt automatisch gegenereerd door Harvey SDR bij verzending)',
    confirmResendMulti: (co, n, list) => `Deze lead werd eerder gecontacteerd. Wilt u deze e-mail opnieuw sturen naar ${co}? Wordt verzonden naar alle ${n} adressen (${list}).`,
    confirmResendSingle: (co) => `Deze lead werd eerder gecontacteerd. Wilt u deze e-mail opnieuw verzenden naar ${co}?`,
    confirmSendMulti: (co, n, list) => `Bevestigt u de verzending naar ${co}? Wordt verzonden naar alle ${n} adressen (${list}).`,
    confirmSendSingle: (co) => `Bevestigt u de verzending naar ${co} op het opgeslagen contactadres?`,
    cancel: 'Annuleren',
    hideBtnShort: 'Verberg voorbeeld',
    showBtnShort: 'Voorbeeld e-mail',
    resending: 'Opnieuw zenden...',
    sending: 'Verzenden...',
    resendBtn: 'Opnieuw verzenden',
    confirmSendBtn: 'Bevestigen & Verzenden',
    delSingleTitle: 'Lead verwijderen',
    delConfirmSub: 'Verwijderen uit lijst bevestigen',
    delSingleBody: (co) => `Weet u zeker dat u ${co} wilt verwijderen uit Harvey SDR? Deze actie is definitief.`,
    delSingleBtn: 'Lead verwijderen',
    delBulkTitle: 'Bulk verwijderen',
    delBulkSub: 'Meervoudige verwijdering bevestigen',
    delBulkBody: (n) => `Weet u zeker dat u de ${n} geselecteerde leads definitief wilt verwijderen?`,
    delBulkBtn: (n) => `Verwijderen (${n})`,
    unsubSingleTitle: 'Toevoegen aan zwarte lijst (AVG)',
    unsubSingleSub: 'Definitieve opt-out (Art. 21)',
    unsubSingleBody: (co) => `${co} definitief uitschrijven? Er kunnen geen e-mails meer naar dit bedrijf worden verzonden vanuit Harvey SDR.`,
    unsubSingleBtn: 'Blokkeren (Opt-out)',
    unsubDone: 'Lead toegevoegd aan zwarte lijst (Art. 21 AVG).',
    unsubErr: 'Fout bij uitschrijven.'
  },
  en: {
    fetchErr: 'Error fetching Harvey data.',
    otherIndustry: 'Other Sectors',
    noSelectedEmail: 'None of the selected companies have an email address (phone / WhatsApp only).',
    bulkSendFail: 'Bulk send failed.',
    bulkSendOk: (n) => `Successfully sent ${n} emails via Brevo!`,
    bulkSendErr: 'Error sending bulk emails.',
    bulkDeleteFail: 'Bulk delete failed.',
    bulkRegenFail: 'Bulk regeneration failed.',
    leadDeleted: 'Lead removed from list.',
    leadDeleteErr: 'Error deleting lead.',
    invalidEmailInput: 'Please enter a valid email address in Recipient.',
    sendFailed: 'Send failed.',
    sendSuccess: (name) => `Email sent successfully to ${name}!`,
    title: 'Client Prospecting',
    companiesCount: (n) => `${n} companies`,
    subtitle: 'Automated B2B company discovery, custom pitches, and lead management',
    selectedCount: (n) => `${n} selected`,
    selectAllFiltered: (n) => `Select all ${n} matching this filter`,
    skipNoEmailTitle: (n) => `${n} companies have no email and will be skipped`,
    sendToSelectedTitle: 'Send email to selected companies',
    bulkSending: (n) => `Sending ${n} emails...`,
    bulkResend: (n) => `Resend Email (${n})`,
    bulkMixed: (n) => `Send / Resend (${n})`,
    bulkSend: (n) => `Send Email (${n})`,
    withoutEmailNote: (n) => `${n} without email (WhatsApp only)`,
    regenAiBtn: 'Regenerate AI',
    deleteBtn: 'Delete',
    deselectBtn: 'Deselect',
    searchPh: 'Search company, city, email...',
    allCountries: (n) => `All Countries (${n})`,
    allCities: 'All Cities',
    allNiches: (n) => `All Searches (${n})`,
    gmapsBtn: 'Google Maps',
    gmapsTitle: 'Open Google Maps & Local Business Prospecting',
    manualBtn: 'Manual',
    importCsvBtn: 'Import CSV',
    settingsTitle: 'Harvey Settings',
    refreshTitle: 'Refresh',
    activeFilters: 'Active filters:',
    filterSource: 'Source:',
    filterNiche: 'Industry:',
    filterCity: 'City:',
    filterCountry: 'Country:',
    filterSearch: 'Search:',
    resetFilters: 'Reset all filters',
    tabAll: (n) => `All (${n})`,
    tabGmapsTitle: 'Filter strictly leads discovered via Google Maps',
    tabPending: (n) => `Pending Review (${n})`,
    tabSent: (n) => `Sent (${n})`,
    tabOpened: (n) => `Opened (${n})`,
    tabClicked: (n) => `Link Clicks (${n})`,
    tabConverted: (n) => `Converted (${n})`,
    tabUnsubscribed: (n) => `Unsubscribed (${n})`,
    displayedSummary: (f, tot) => `Showing ${f} of ${tot} companies`,
    loadingLeads: 'Loading Harvey prospects...',
    emptyTitle: 'No prospects found',
    emptyDesc: 'Click "Google Maps" to automatically scan real businesses across target regions and industries.',
    emptyCta: 'Start Search',
    selectPageTitle: 'Select all on page',
    colCompanyLoc: 'Company & Location',
    colTypeSource: 'Industry & Source',
    colContact: 'Contact',
    colStatus: 'Status',
    colActions: 'Actions',
    openSiteTitle: 'Open official website',
    openMapsTitle: 'View on Google Maps',
    unspecified: 'Unspecified',
    belgium: 'Belgium',
    vatLabel: 'VAT',
    filterNicheTitle: (ind) => `Filter only: ${ind}`,
    srcMapsTitle: 'Lead discovered directly via Google Maps',
    srcManualTitle: 'Added manually',
    srcCsvTitle: 'Imported from CSV file',
    srcImportCsv: 'CSV Import',
    srcManual: 'Manual',
    waDirectLabel: 'Direct WhatsApp / Tel',
    emailNotFound: 'No email found',
    multiSendLabel: (n) => `Sending to all (${n})`,
    stConverted: 'Converted',
    stActiveTenant: 'Active Client',
    linksVisitedTitle: (links) => `Visited links:\n${links}`,
    stClicked: (n) => `Clicked (${n})`,
    openedCountTitle: (n) => `Email opened ${n} times`,
    stOpened: (n) => `Opened (${n})`,
    bounceReasonPrefix: 'Bounce reason:',
    bounceHardReason: 'Recipient address does not exist',
    bounceSoftReason: 'Rejected by recipient server',
    bounceHardLabel: 'Invalid',
    bounceSoftLabel: 'Rejected',
    stSent: 'Email Sent',
    stPending: 'Pending Review',
    stUnsubscribed: 'Unsubscribed',
    stOptOutArt21: 'GDPR Art. 21',
    optInBadge: 'Opt-in Req.',
    actWaTitle: 'Open WhatsApp with prepared message (1-Click)',
    actPreviewTitle: 'Preview & Send Email (Quick Confirm)',
    actResendTitle: 'Email sent — click to resend',
    actSendTitle: 'Approve and send email now',
    actAddEmailTitle: 'No email saved — click to add & send',
    actConvertTitle: 'Create client account from this lead',
    actBlacklistTitle: 'Unsubscribe / Blacklist (GDPR Art. 21)',
    actDeleteTitle: 'Delete (with confirmation)',
    showingRange: (a, b, tot) => `Showing ${a}–${b} of ${tot}`,
    rowsLabel: 'Rows:',
    toastSearchAdded: (n) => `Added ${n} companies to list!`,
    toastLeadAdded: 'Lead added successfully!',
    toastImported: (n) => `Successfully imported ${n} new leads!`,
    toastSettingsSaved: 'Harvey settings saved!',
    confirmResendTitle: 'Confirm Email Resend',
    confirmSendTitle: 'Confirm Email Send',
    confirmResendSub: 'Manual resend via Brevo',
    confirmSendSub: 'Manual review before Brevo dispatch',
    close: 'Close',
    lblCompany: 'Company:',
    lblPrevSent: 'Previously sent:',
    lblRecipients: (n) => `Recipients (${n}):`,
    lblRecipient: 'Recipient Email:',
    recipientPh: 'Enter email address (e.g., contact@company.be)',
    lblSubject: 'Subject:',
    defaultSubject: 'Digital QR Time Tracking',
    hidePreview: 'Hide preview',
    previewContent: 'Preview email content',
    autoGenNote: '(Message body will be automatically generated by Harvey SDR upon sending)',
    confirmResendMulti: (co, n, list) => `This lead was previously contacted. Resend this email to ${co}? It will be dispatched to all ${n} addresses (${list}).`,
    confirmResendSingle: (co) => `This lead was previously contacted. Resend this email to ${co}?`,
    confirmSendMulti: (co, n, list) => `Confirm sending this email to ${co}? It will be delivered to all ${n} addresses (${list}).`,
    confirmSendSingle: (co) => `Confirm sending this email to ${co}?`,
    cancel: 'Cancel',
    hideBtnShort: 'Hide Preview',
    showBtnShort: 'Preview Email',
    resending: 'Resending...',
    sending: 'Sending...',
    resendBtn: 'Resend Email',
    confirmSendBtn: 'Confirm & Send',
    delSingleTitle: 'Delete Lead',
    delConfirmSub: 'Confirm removal from list',
    delSingleBody: (co) => `Are you sure you want to remove ${co} from Harvey SDR? This action cannot be undone.`,
    delSingleBtn: 'Delete Lead',
    delBulkTitle: 'Bulk Delete',
    delBulkSub: 'Confirm multiple deletions',
    delBulkBody: (n) => `Are you sure you want to permanently delete the ${n} selected leads?`,
    delBulkBtn: (n) => `Delete (${n})`,
    unsubSingleTitle: 'Blacklist Lead (GDPR)',
    unsubSingleSub: 'Permanent opt-out block (Art. 21)',
    unsubSingleBody: (co) => `Permanently unsubscribe ${co}? Harvey SDR will block any future emails to this address.`,
    unsubSingleBtn: 'Blacklist (Opt-out)',
    unsubDone: 'Lead blacklisted (GDPR Art. 21).',
    unsubErr: 'Error blacklisting lead.'
  }
};

export default function HarveySdrView({ onConvertToTenant }) {
  const { language, locale } = useTranslation();
  const L = H_SDR[language] || H_SDR.fr;
  const dateLocale = locale || 'fr-BE';
  const countryNames = useMemo(() => getCountryNames(language), [language]);

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ totalLeads: 0, pendingReview: 0, sentToday: 0, converted: 0 });
  const [tracking, setTracking] = useState({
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
  });
  const [toastMessage, setToastMessage] = useState(null);

  const [selectedLeadIds, setSelectedLeadIds] = useState([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedLeadForReview, setSelectedLeadForReview] = useState(null);

  const [leadToSendConfirm, setLeadToSendConfirm] = useState(null);
  const [confirmEmailInput, setConfirmEmailInput] = useState('');
  const [isSendingConfirm, setIsSendingConfirm] = useState(false);
  const [showEmailPreviewInConfirm, setShowEmailPreviewInConfirm] = useState(false);
  const [leadToDeleteConfirm, setLeadToDeleteConfirm] = useState(null);
  const [leadToBlacklistConfirm, setLeadToBlacklistConfirm] = useState(null);
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchLeadsAndStats = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const baseUrl = getApiUrl();
      const authHeaders = getAuthHeaders();
      const [leadsRes, statsRes, trackingRes] = await Promise.all([
        fetch(`${baseUrl}/api/admin/harvey/leads`, { headers: authHeaders }),
        fetch(`${baseUrl}/api/admin/harvey/stats`, { headers: authHeaders }),
        fetch(`${baseUrl}/api/admin/harvey/tracking`, { headers: authHeaders })
      ]);

      const leadsData = await leadsRes.json();
      const statsData = await statsRes.json();
      const trackingData = await trackingRes.json();

      if (leadsData.success) {
        setLeads(leadsData.leads || []);
      }
      if (statsData.success) {
        setStats(statsData.stats);
      }
      if (trackingData.success) {
        setTracking(trackingData);
      }
    } catch {
      setError(L.fetchErr);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadsAndStats();
  }, []);

  useEffect(() => {
    if (!leadToDeleteConfirm && !leadToBlacklistConfirm && !isBulkDeleteConfirmOpen && !leadToSendConfirm) return;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (leadToSendConfirm) setLeadToSendConfirm(null);
      else if (leadToDeleteConfirm) setLeadToDeleteConfirm(null);
      else if (leadToBlacklistConfirm) setLeadToBlacklistConfirm(null);
      else if (isBulkDeleteConfirmOpen) setIsBulkDeleteConfirmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [leadToDeleteConfirm, leadToBlacklistConfirm, isBulkDeleteConfirmOpen, leadToSendConfirm]);

  const countryCounts = useMemo(() => {
    const counts = {};
    for (const l of leads) {
      const c = (l.country || 'BE').toUpperCase();
      counts[c] = (counts[c] || 0) + 1;
    }
    return counts;
  }, [leads]);

  const existingCountries = useMemo(() => {
    return Object.keys(countryCounts).sort();
  }, [countryCounts]);

  const availableCities = useMemo(() => {
    const list = leads
      .filter((l) => countryFilter === 'all' || (l.country || 'BE').toUpperCase() === countryFilter.toUpperCase())
      .map((l) => l.city)
      .filter(Boolean);
    return Array.from(new Set(list)).sort();
  }, [leads, countryFilter]);

  const industryCounts = useMemo(() => {
    const counts = {};
    for (const l of leads) {
      const leadCountry = (l.country || 'BE').toUpperCase();
      const matchesCountry = countryFilter === 'all' || leadCountry === countryFilter.toUpperCase();
      const leadCity = (l.city || '').toLowerCase();
      const matchesCity = cityFilter === 'all' || leadCity.includes(cityFilter.toLowerCase());

      if (matchesCountry && matchesCity) {
        const ind = (l.industry && l.industry.trim()) || L.otherIndustry;
        counts[ind] = (counts[ind] || 0) + 1;
      }
    }
    return counts;
  }, [leads, countryFilter, cityFilter, L.otherIndustry]);

  const availableIndustries = useMemo(() => {
    return Object.keys(industryCounts).sort((a, b) => (industryCounts[b] || 0) - (industryCounts[a] || 0));
  }, [industryCounts]);

  const getIndustryBadgeStyle = (industry) => {
    const ind = (industry || '').toLowerCase();
    if (ind.includes('restauran') || ind.includes('bar') || ind.includes('cafene') || ind.includes('pizzeri') || ind.includes('fast food')) {
      return { bg: 'bg-amber-50 dark:bg-amber-950/60', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' };
    }
    if (ind.includes('conta') || ind.includes('comptab') || ind.includes('secrétariat') || ind.includes('sociaal') || ind.includes('audit') || ind.includes('expert') || ind.includes('payroll')) {
      return { bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' };
    }
    if (ind.includes('hotel') || ind.includes('hôt') || ind.includes('pensiun') || ind.includes('cazare') || ind.includes('horeca') || ind.includes('resort')) {
      return { bg: 'bg-emerald-50 dark:bg-emerald-950/60', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' };
    }
    if (ind.includes('curat') || ind.includes('clean') || ind.includes('nettoy') || ind.includes('schoonmaak')) {
      return { bg: 'bg-teal-50 dark:bg-teal-950/60', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' };
    }
    if (ind.includes('clinic') || ind.includes('cliniq') || ind.includes('medic') || ind.includes('stomatolog') || ind.includes('farmac')) {
      return { bg: 'bg-rose-50 dark:bg-rose-950/60', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' };
    }
    if (ind.includes('construc') || ind.includes('instal') || ind.includes('bouw') || ind.includes('electric')) {
      return { bg: 'bg-cyan-50 dark:bg-cyan-950/40', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-800' };
    }
    if (ind.includes('salon') || ind.includes('beauty') || ind.includes('beauté') || ind.includes('coiff') || ind.includes('hair')) {
      return { bg: 'bg-pink-50 dark:bg-pink-950/60', text: 'text-pink-700 dark:text-pink-300', border: 'border-pink-200 dark:border-pink-800' };
    }
    return { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-700' };
  };

  const trackingCounts = useMemo(() => {
    let opened = 0;
    let clicked = 0;
    let bounced = 0;
    for (const lead of leads) {
      const emailList = getLeadEmails(lead.email);
      let t = null;
      if (tracking.byEmail) {
        for (const em of emailList) {
          if (tracking.byEmail[em]) {
            t = tracking.byEmail[em];
            break;
          }
        }
      }
      if (t?.clicks > 0) clicked++;
      if (t?.opens > 0) opened++;
      if (t?.bounces > 0) bounced++;
    }
    return { opened, clicked, bounced };
  }, [leads, tracking]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const emailList = getLeadEmails(lead.email);
      let emailTracking = null;
      if (tracking.byEmail) {
        for (const em of emailList) {
          if (tracking.byEmail[em]) {
            emailTracking = tracking.byEmail[em];
            break;
          }
        }
      }

      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'pending'
          ? lead.status === 'pending_review'
          : statusFilter === 'sent'
          ? lead.status === 'sent'
          : statusFilter === 'opened'
          ? (emailTracking?.opens > 0)
          : statusFilter === 'clicked'
          ? (emailTracking?.clicks > 0)
          : statusFilter === 'bounced'
          ? (emailTracking?.bounces > 0)
          : statusFilter === 'converted'
          ? lead.status === 'converted'
          : statusFilter === 'unsubscribed'
          ? lead.status === 'unsubscribed'
          : true;

      const matchesSource =
        sourceFilter === 'all'
          ? true
          : sourceFilter === 'google_maps'
          ? (lead.source === 'google_maps' || lead.source === 'google_places')
          : lead.source === sourceFilter;

      const leadCountry = (lead.country || 'BE').toUpperCase();
      const matchesCountry = countryFilter === 'all' || leadCountry === countryFilter.toUpperCase();

      const leadCity = (lead.city || '').toLowerCase();
      const matchesCity = cityFilter === 'all' || leadCity.includes(cityFilter.toLowerCase());

      const leadIndustry = (lead.industry && lead.industry.trim()) || L.otherIndustry;
      const matchesIndustry = industryFilter === 'all' || leadIndustry === industryFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (lead.company_name && lead.company_name.toLowerCase().includes(q)) ||
        (lead.city && lead.city.toLowerCase().includes(q)) ||
        (lead.email && lead.email.toLowerCase().includes(q)) ||
        (lead.phone && lead.phone.toLowerCase().includes(q)) ||
        (lead.industry && lead.industry.toLowerCase().includes(q));

      return matchesStatus && matchesSource && matchesCountry && matchesCity && matchesIndustry && matchesSearch;
    });
  }, [leads, statusFilter, sourceFilter, countryFilter, cityFilter, industryFilter, searchQuery, tracking, L.otherIndustry]);

  const totalItems = filteredLeads.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedLeads = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLeads.slice(start, start + pageSize);
  }, [filteredLeads, currentPage, pageSize]);

  const toggleSelectLead = (id) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isAllPaginatedSelected = useMemo(() => {
    if (paginatedLeads.length === 0) return false;
    return paginatedLeads.every((lead) => selectedLeadIds.includes(lead.id));
  }, [paginatedLeads, selectedLeadIds]);

  const toggleSelectAllPaginated = () => {
    if (isAllPaginatedSelected) {
      const paginatedIds = paginatedLeads.map((l) => l.id);
      setSelectedLeadIds((prev) => prev.filter((id) => !paginatedIds.includes(id)));
    } else {
      const paginatedIds = paginatedLeads.map((l) => l.id);
      setSelectedLeadIds((prev) => Array.from(new Set([...prev, ...paginatedIds])));
    }
  };

  const selectedLeadsList = useMemo(() => {
    return leads.filter((l) => selectedLeadIds.includes(l.id));
  }, [leads, selectedLeadIds]);

  const selectedWithEmailCount = useMemo(() => {
    return selectedLeadsList.filter((l) => l.email && l.email.trim()).length;
  }, [selectedLeadsList]);

  const selectedWithoutEmailCount = useMemo(() => {
    return selectedLeadsList.length - selectedWithEmailCount;
  }, [selectedLeadsList, selectedWithEmailCount]);

  const bulkSendType = useMemo(() => {
    if (selectedLeadsList.length === 0) return 'send';
    const allSent = selectedLeadsList.every((l) => l.status === 'sent');
    if (allSent) return 'resend';
    const hasSent = selectedLeadsList.some((l) => l.status === 'sent');
    if (hasSent) return 'mixed';
    return 'send';
  }, [selectedLeadsList]);

  const handleBulkSendEmails = async () => {
    if (selectedLeadIds.length === 0) return;

    const leadsWithEmail = selectedLeadsList.filter((l) => l.email && l.email.trim() && l.status !== 'unsubscribed');
    if (leadsWithEmail.length === 0) {
      showToast(L.noSelectedEmail, 'error');
      return;
    }

    const targetLeadIds = leadsWithEmail.map((l) => l.id);
    setBulkActionLoading(true);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/bulk-send`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ leadIds: targetLeadIds })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.bulkSendFail);
      }
      showToast(data.message || L.bulkSendOk(targetLeadIds.length));
      setSelectedLeadIds([]);
      fetchLeadsAndStats();
    } catch (err) {
      showToast(err.message || L.bulkSendErr, 'error');
      setSelectedLeadIds([]);
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleInitiateBulkDelete = () => {
    if (selectedLeadIds.length === 0) return;
    setIsBulkDeleteConfirmOpen(true);
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedLeadIds.length === 0) return;
    setIsBulkDeleteConfirmOpen(false);
    setBulkActionLoading(true);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/bulk-delete`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ leadIds: selectedLeadIds })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.bulkDeleteFail);
      }
      showToast(data.message, 'info');
      setSelectedLeadIds([]);
      fetchLeadsAndStats();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkGeneratePitch = async () => {
    if (selectedLeadIds.length === 0) return;
    setBulkActionLoading(true);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/bulk-generate-pitch`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ leadIds: selectedLeadIds })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.bulkRegenFail);
      }
      showToast(data.message);
      fetchLeadsAndStats();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleInitiateDeleteLead = (lead) => {
    setLeadToDeleteConfirm(lead);
  };

  const handleConfirmDeleteLead = async () => {
    if (!leadToDeleteConfirm) return;
    const leadId = leadToDeleteConfirm.id;
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${leadId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== leadId));
        setSelectedLeadIds((prev) => prev.filter((id) => id !== leadId));
        showToast(L.leadDeleted, 'info');
      }
    } catch {
      showToast(L.leadDeleteErr, 'error');
    } finally {
      setLeadToDeleteConfirm(null);
    }
  };

  const handleConfirmBlacklistLead = async () => {
    if (!leadToBlacklistConfirm) return;
    const leadId = leadToBlacklistConfirm.id;
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${leadId}/unsubscribe`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason: 'manual_admin_opt_out' })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.unsubErr);
      }
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: 'unsubscribed' } : l)));
      setSelectedLeadIds((prev) => prev.filter((id) => id !== leadId));
      showToast(data.message || L.unsubDone, 'info');
    } catch (err) {
      showToast(err.message || L.unsubErr, 'error');
    } finally {
      setLeadToBlacklistConfirm(null);
    }
  };

  const handleInitiateSend = (lead, openPreview = false) => {
    setConfirmEmailInput(lead.email || '');
    setShowEmailPreviewInConfirm(Boolean(openPreview));
    setLeadToSendConfirm(lead);
  };

  const handleConfirmSendDirect = async () => {
    if (!leadToSendConfirm) return;
    const finalEmail = (confirmEmailInput || leadToSendConfirm.email || '').trim();
    const emailList = getLeadEmails(finalEmail);
    if (emailList.length === 0) {
      showToast(L.invalidEmailInput, 'error');
      return;
    }

    setIsSendingConfirm(true);
    try {
      const baseUrl = getApiUrl();
      if (finalEmail !== (leadToSendConfirm.email || '').trim()) {
        await fetch(`${baseUrl}/api/admin/harvey/leads/${leadToSendConfirm.id}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({ email: finalEmail })
        });
      }

      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${leadToSendConfirm.id}/send`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.sendFailed);
      }
      showToast(data.message || L.sendSuccess(leadToSendConfirm.company_name));
      setLeadToSendConfirm(null);
      fetchLeadsAndStats();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSendingConfirm(false);
    }
  };

  const handleConvertClick = (lead) => {
    if (onConvertToTenant) {
      onConvertToTenant(lead);
    }
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full text-white shadow-xl text-sm font-semibold transition-all ${
          toastMessage.type === 'error' ? 'bg-red-600' : toastMessage.type === 'info' ? 'bg-slate-800' : 'bg-emerald-600'
        }`}>
          {toastMessage.type === 'error' ? <AlertCircle size={18} className="shrink-0" /> : <CheckCircle2 size={18} className="shrink-0" />}
          <span className="whitespace-nowrap shrink-0">{toastMessage.message}</span>
        </div>
      )}

      {/* Executive Minimal Header */}
      <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {L.title}
            </h1>
            <span className="ui-accent-badge px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 tabular-nums">
              {L.companiesCount(stats.totalLeads)}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {L.subtitle}
          </p>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedLeadIds.length > 0 && (
        <div className="p-3 bg-[#1C1C1E] text-white rounded-2xl shadow-xl border border-white/10 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="ui-accent-solid text-xs font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 tabular-nums">
              {L.selectedCount(selectedLeadIds.length)}
            </span>
            {selectedLeadIds.length < filteredLeads.length && (
              <button
                type="button"
                onClick={() => setSelectedLeadIds(filteredLeads.map((l) => l.id))}
                className="text-xs text-slate-200 hover:text-white underline font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                {L.selectAllFiltered(filteredLeads.length)}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleBulkSendEmails}
              disabled={bulkActionLoading || selectedWithEmailCount === 0}
              className="ui-btn-primary px-3.5 h-8 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer tabular-nums"
              title={selectedWithoutEmailCount > 0 ? L.skipNoEmailTitle(selectedWithoutEmailCount) : L.sendToSelectedTitle}
            >
              {bulkActionLoading ? (
                <RefreshCw size={12} className="animate-spin shrink-0" />
              ) : bulkSendType === 'resend' ? (
                <RotateCcw size={12} className="shrink-0" />
              ) : (
                <Send size={12} className="shrink-0" />
              )}
              <span>
                {bulkActionLoading
                  ? L.bulkSending(selectedWithEmailCount)
                  : bulkSendType === 'resend'
                  ? L.bulkResend(selectedWithEmailCount)
                  : bulkSendType === 'mixed'
                  ? L.bulkMixed(selectedWithEmailCount)
                  : L.bulkSend(selectedWithEmailCount)}
              </span>
            </button>

            {selectedWithoutEmailCount > 0 && (
              <span className="text-[11px] font-semibold text-amber-300 bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-800/60 whitespace-nowrap shrink-0 tabular-nums">
                {L.withoutEmailNote(selectedWithoutEmailCount)}
              </span>
            )}

            <button
              type="button"
              onClick={handleBulkGeneratePitch}
              disabled={bulkActionLoading}
              className="px-3.5 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer border border-slate-700"
            >
              <Sparkles size={12} className="text-amber-400 shrink-0" />
              <span>{L.regenAiBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleInitiateBulkDelete}
              disabled={bulkActionLoading}
              className="px-3.5 h-8 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Trash2 size={12} className="shrink-0" />
              <span>{L.deleteBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedLeadIds([])}
              className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded-full hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L.deselectBtn}
            </button>
          </div>
        </div>
      )}

      {/* Search, Filters & Actions Bar */}
      <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-[260px] flex-wrap">
            <div className="relative flex-1 min-w-[160px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder={L.searchPh}
                className="w-full pl-8 pr-3 h-9 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-[var(--tenant-accent-border)] transition-colors"
              />
            </div>

            <select
              value={countryFilter}
              onChange={(e) => { setCountryFilter(e.target.value); setCityFilter('all'); setCurrentPage(1); }}
              className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer shrink-0 tabular-nums"
            >
              <option value="all">{L.allCountries(leads.length)}</option>
              {existingCountries.map((c) => (
                <option key={c} value={c}>
                  {countryNames[c] || c} ({countryCounts[c]})
                </option>
              ))}
            </select>

            {availableCities.length > 0 && (
              <select
                value={cityFilter}
                onChange={(e) => { setCityFilter(e.target.value); setCurrentPage(1); }}
                className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer max-w-[150px] truncate shrink-0"
              >
                <option value="all">{L.allCities}</option>
                {availableCities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            )}

            <select
              value={industryFilter}
              onChange={(e) => { setIndustryFilter(e.target.value); setCurrentPage(1); }}
              className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer max-w-[170px] truncate shrink-0 tabular-nums"
            >
              <option value="all">{L.allNiches(leads.length)}</option>
              {availableIndustries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind} ({industryCounts[ind] || 0})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="ui-btn-primary h-9 px-3.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
              title={L.gmapsTitle}
            >
              <MapPin size={13} className="shrink-0" />
              <span>{L.gmapsBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddLeadModalOpen(true)}
              className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {L.manualBtn}
            </button>

            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {L.importCsvBtn}
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsModalOpen(true)}
              className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              title={L.settingsTitle}
              aria-label={L.settingsTitle}
            >
              <Settings size={15} />
            </button>
            <button
              type="button"
              onClick={() => fetchLeadsAndStats(false)}
              className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              title={L.refreshTitle}
              aria-label={L.refreshTitle}
            >
              <RefreshCw size={15} className={loading ? 'animate-spin ui-accent-text' : ''} />
            </button>
          </div>
        </div>

        {(industryFilter !== 'all' || cityFilter !== 'all' || countryFilter !== 'all' || searchQuery || statusFilter !== 'all' || sourceFilter !== 'all') && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-700/60">
            <span className="text-[11px] font-semibold text-slate-400">{L.activeFilters}</span>
            {sourceFilter !== 'all' && (
              <span className="ui-accent-badge inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0">
                {L.filterSource} {sourceFilter === 'google_maps' ? 'Google Maps' : sourceFilter}
                <button type="button" onClick={() => setSourceFilter('all')} className="hover:text-red-500 cursor-pointer" aria-label={L.deselectBtn}>
                  <X size={12} />
                </button>
              </span>
            )}
            {industryFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                {L.filterNiche} {industryFilter}
                <button type="button" onClick={() => setIndustryFilter('all')} className="hover:text-red-500 cursor-pointer" aria-label={L.deselectBtn}>
                  <X size={12} />
                </button>
              </span>
            )}
            {cityFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                {L.filterCity} {cityFilter}
                <button type="button" onClick={() => setCityFilter('all')} className="hover:text-red-500 cursor-pointer" aria-label={L.deselectBtn}>
                  <X size={12} />
                </button>
              </span>
            )}
            {countryFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                {L.filterCountry} {countryNames[countryFilter] || countryFilter}
                <button type="button" onClick={() => setCountryFilter('all')} className="hover:text-red-500 cursor-pointer" aria-label={L.deselectBtn}>
                  <X size={12} />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                {L.filterSearch} "{searchQuery}"
                <button type="button" onClick={() => setSearchQuery('')} className="hover:text-red-500 cursor-pointer" aria-label={L.deselectBtn}>
                  <X size={12} />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setIndustryFilter('all');
                setSourceFilter('all');
                setCityFilter('all');
                setCountryFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer whitespace-nowrap shrink-0 ml-auto"
            >
              {L.resetFilters}
            </button>
          </div>
        )}

        {/* Row 2: Status Tabs */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/60 gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto tabular-nums">
            <button
              type="button"
              onClick={() => { setStatusFilter('all'); setSourceFilter('all'); setCurrentPage(1); }}
              className={`px-3 h-8 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'all' && sourceFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {L.tabAll(leads.length)}
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceFilter((prev) => (prev === 'google_maps' ? 'all' : 'google_maps'));
                setCurrentPage(1);
              }}
              className={`px-3 h-8 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                sourceFilter === 'google_maps'
                  ? 'ui-accent-solid shadow-xs'
                  : 'ui-accent-badge'
              }`}
              title={L.tabGmapsTitle}
            >
              <MapPin size={11} className="shrink-0" />
              <span>Google Maps ({leads.filter((l) => l.source === 'google_maps' || l.source === 'google_places').length})</span>
            </button>
            <button
              type="button"
              onClick={() => { setStatusFilter('pending'); setCurrentPage(1); }}
              className={`px-3 h-8 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'pending'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {L.tabPending(leads.filter((l) => l.status === 'pending_review').length)}
            </button>
            <button
              type="button"
              onClick={() => { setStatusFilter('sent'); setCurrentPage(1); }}
              className={`px-3 h-8 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'sent'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {L.tabSent(leads.filter((l) => l.status === 'sent').length)}
            </button>
            <button
              type="button"
              onClick={() => { setStatusFilter('opened'); setCurrentPage(1); }}
              className={`px-3 h-8 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'opened'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {L.tabOpened(trackingCounts.opened)}
            </button>
            <button
              type="button"
              onClick={() => { setStatusFilter('clicked'); setCurrentPage(1); }}
              className={`px-3 h-8 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'clicked'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {L.tabClicked(trackingCounts.clicked)}
            </button>
            <button
              type="button"
              onClick={() => { setStatusFilter('converted'); setCurrentPage(1); }}
              className={`px-3 h-8 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'converted'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {L.tabConverted(leads.filter((l) => l.status === 'converted').length)}
            </button>
            <button
              type="button"
              onClick={() => { setStatusFilter('unsubscribed'); setCurrentPage(1); }}
              className={`px-3 h-8 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'unsubscribed'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {L.tabUnsubscribed(leads.filter((l) => l.status === 'unsubscribed').length)}
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium hidden md:block whitespace-nowrap shrink-0 tabular-nums">
            {L.displayedSummary(filteredLeads.length, leads.length)}
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden">
        {error && (
          <div role="alert" className="m-4 p-3 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
            <RefreshCw size={24} className="animate-spin text-primary-600" />
            <span className="text-sm font-medium">{L.loadingLeads}</span>
          </div>
        ) : paginatedLeads.length === 0 ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
            <Inbox size={32} className="text-slate-400" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{L.emptyTitle}</p>
            <p className="text-xs text-slate-400 max-w-sm">
              {L.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="ui-btn-primary mt-2 px-5 h-9 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles size={14} className="shrink-0" />
              <span>{L.emptyCta}</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-3 w-10 text-center">
                    <button
                      type="button"
                      onClick={toggleSelectAllPaginated}
                      className="p-1 text-slate-400 hover:text-primary-600 cursor-pointer shrink-0"
                      title={L.selectPageTitle}
                      aria-label={L.selectPageTitle}
                    >
                      {isAllPaginatedSelected ? (
                        <CheckSquare size={16} className="text-primary-600 dark:text-primary-400" />
                      ) : (
                        <Square size={16} />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-3 w-10 text-center">#</th>
                  <th className="py-3 px-4">{L.colCompanyLoc}</th>
                  <th className="py-3 px-4">{L.colTypeSource}</th>
                  <th className="py-3 px-4">{L.colContact}</th>
                  <th className="py-3 px-4 text-center">{L.colStatus}</th>
                  <th className="py-3 px-4 text-right">{L.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-sm">
                {paginatedLeads.map((lead, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx + 1;
                  const isSelected = selectedLeadIds.includes(lead.id);
                  const waUrl = getWhatsAppUrl(lead, language);

                  return (
                    <tr
                      key={lead.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors group ${
                        isSelected ? 'bg-[var(--tenant-accent-soft)]' : ''
                      }`}
                    >
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSelectLead(lead.id)}
                          className="p-1 text-slate-400 hover:text-primary-600 cursor-pointer shrink-0"
                          aria-label={lead.company_name}
                        >
                          {isSelected ? (
                            <CheckSquare size={16} className="text-primary-600 dark:text-primary-400" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-3 text-center text-xs font-medium text-slate-400 tabular-nums">
                        {globalIdx}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-slate-800 dark:text-white">{lead.company_name}</span>
                            {lead.website && (
                              <a
                                href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-400 hover:text-primary-600 transition-colors shrink-0"
                                title={L.openSiteTitle}
                                aria-label={L.openSiteTitle}
                              >
                                <ExternalLink size={12} />
                              </a>
                            )}
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.company_name + ' ' + (lead.address || lead.city || ''))}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-emerald-600 transition-colors shrink-0"
                              title={L.openMapsTitle}
                              aria-label={L.openMapsTitle}
                            >
                              <MapPin size={12} />
                            </a>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-1 flex-wrap">
                            <span className="font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 flex items-center gap-1.5">
                              {renderCountryFlag(lead.country || 'BE')}
                              <span>{lead.country ? `${lead.country} • ` : ''}{lead.city || L.belgium}</span>
                            </span>
                            {lead.cui && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0 tabular-nums">
                                {L.vatLabel}: {lead.cui}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col items-start gap-1">
                          {lead.industry ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIndustryFilter(lead.industry);
                                setCurrentPage(1);
                              }}
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all hover:scale-105 cursor-pointer whitespace-nowrap shrink-0 ${getIndustryBadgeStyle(lead.industry).bg} ${getIndustryBadgeStyle(lead.industry).text} ${getIndustryBadgeStyle(lead.industry).border}`}
                              title={L.filterNicheTitle(lead.industry)}
                            >
                              <Tag size={10} className="shrink-0" />
                              <span>{lead.industry}</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic whitespace-nowrap">{L.unspecified}</span>
                          )}

                          {(lead.source === 'google_maps' || lead.source === 'google_places') ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0"
                              title={L.srcMapsTitle}
                            >
                              <MapPin size={9} className="ui-accent-text shrink-0" />
                              <span>Google Maps</span>
                            </span>
                          ) : lead.source === 'manual' ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0"
                              title={L.srcManualTitle}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"></span>
                              <span>{L.srcManual}</span>
                            </span>
                          ) : lead.source === 'csv' ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0"
                              title={L.srcCsvTitle}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                              <span>{L.srcImportCsv}</span>
                            </span>
                          ) : lead.source ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0"
                            >
                              <span>{lead.source}</span>
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col text-xs gap-1">
                          {(() => {
                            const emailList = getLeadEmails(lead.email);
                            if (emailList.length === 0) {
                              if (lead.phone) {
                                return (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0">
                                    <MessageCircle size={11} className="shrink-0" />
                                    <span>{L.waDirectLabel}</span>
                                  </span>
                                );
                              }
                              return (
                                <span className="text-amber-600 dark:text-amber-400 font-medium whitespace-nowrap shrink-0">
                                  {L.emailNotFound}
                                </span>
                              );
                            }
                            if (emailList.length === 1) {
                              return (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[210px]" title={emailList[0]}>
                                    {emailList[0]}
                                  </span>
                                  {!isGenericB2BEmail(emailList[0]) && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800 whitespace-nowrap shrink-0">
                                      {L.optInBadge}
                                    </span>
                                  )}
                                </div>
                              );
                            }
                            return (
                              <div className="flex flex-col gap-0.5" title={emailList.join(', ')}>
                                {emailList.map((em, i) => (
                                  <span key={i} className="font-semibold text-slate-700 dark:text-slate-300 text-[11px] truncate max-w-[210px]">
                                    {em}
                                  </span>
                                ))}
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0 tabular-nums">
                                  {L.multiSendLabel(emailList.length)}
                                </span>
                              </div>
                            );
                          })()}
                          {lead.phone && (
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className="text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1 tabular-nums" title={lead.phone}>
                                <Phone size={10} className="shrink-0 text-slate-400" />
                                <span className="truncate max-w-[210px]">{lead.phone}</span>
                              </span>
                              {isMobilePhone(lead.phone) && (
                                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0">
                                  WhatsApp
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {(() => {
                          const emailList = getLeadEmails(lead.email);
                          let emailTracking = null;
                          if (tracking.byEmail) {
                            for (const em of emailList) {
                              if (tracking.byEmail[em]) {
                                emailTracking = tracking.byEmail[em];
                                break;
                              }
                            }
                          }

                          if (lead.status === 'unsubscribed') {
                            return (
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700 whitespace-nowrap shrink-0">
                                  <Ban size={12} className="shrink-0 text-rose-500" />
                                  <span>{L.stUnsubscribed}</span>
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap shrink-0">
                                  {L.stOptOutArt21}
                                </span>
                              </div>
                            );
                          }

                          if (lead.status === 'converted') {
                            return (
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 whitespace-nowrap shrink-0">
                                  <CheckCircle2 size={12} className="shrink-0" />
                                  <span>{L.stConverted}</span>
                                </span>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold whitespace-nowrap shrink-0">
                                  {L.stActiveTenant}
                                </span>
                              </div>
                            );
                          }

                          if (emailTracking?.clicks > 0) {
                            return (
                              <div className="flex flex-col items-center gap-0.5">
                                <span
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800 whitespace-nowrap shrink-0 shadow-xs tabular-nums"
                                  title={L.linksVisitedTitle(emailTracking.links?.join('\n') || 'qrtime.be')}
                                >
                                  <MousePointerClick size={12} className="shrink-0" />
                                  <span>{L.stClicked(emailTracking.clicks)}</span>
                                </span>
                                {emailTracking.lastClickAt && (
                                  <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap shrink-0 tabular-nums" title={new Date(emailTracking.lastClickAt).toLocaleString(dateLocale)}>
                                    {new Date(emailTracking.lastClickAt).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                )}
                              </div>
                            );
                          }

                          if (emailTracking?.opens > 0) {
                            return (
                              <div className="flex flex-col items-center gap-0.5">
                                <span
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0 shadow-xs tabular-nums"
                                  title={L.openedCountTitle(emailTracking.opens)}
                                >
                                  <Eye size={12} className="shrink-0" />
                                  <span>{L.stOpened(emailTracking.opens)}</span>
                                </span>
                                {emailTracking.lastOpenAt && (
                                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap shrink-0 tabular-nums" title={new Date(emailTracking.lastOpenAt).toLocaleString(dateLocale)}>
                                    {new Date(emailTracking.lastOpenAt).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                )}
                              </div>
                            );
                          }

                          if (emailTracking?.bounces > 0) {
                            const reasonTooltip = emailTracking.bounceReason
                              ? `${L.bounceReasonPrefix} ${emailTracking.bounceReason}`
                              : (emailTracking.bounceType === 'hard' ? L.bounceHardReason : L.bounceSoftReason);
                            return (
                              <div className="flex flex-col items-center gap-0.5">
                                <span
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800 whitespace-nowrap shrink-0 cursor-help"
                                  title={reasonTooltip}
                                >
                                  <AlertCircle size={12} className="shrink-0" />
                                  <span>Email Bounced</span>
                                </span>
                                <span className="text-[10px] text-rose-500 font-medium whitespace-nowrap shrink-0 cursor-help" title={reasonTooltip}>
                                  {emailTracking.bounceType === 'hard' ? L.bounceHardLabel : L.bounceSoftLabel}
                                </span>
                              </div>
                            );
                          }

                          if (lead.status === 'sent') {
                            return (
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="ui-accent-badge inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0">
                                  <Mail size={12} className="shrink-0" />
                                  <span>{L.stSent}</span>
                                </span>
                                {lead.email_sent_at && (
                                  <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap shrink-0 tabular-nums" title={new Date(lead.email_sent_at).toLocaleString(dateLocale)}>
                                    {new Date(lead.email_sent_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                )}
                              </div>
                            );
                          }

                          return (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 whitespace-nowrap shrink-0">
                              {L.stPending}
                            </span>
                          );
                        })()}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {lead.phone && waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="w-8 h-8 rounded-full border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              title={L.actWaTitle}
                              aria-label={L.actWaTitle}
                            >
                              <MessageCircle size={14} />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleInitiateSend(lead, true)}
                            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-primary-50 hover:text-primary-600 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                            title={L.actPreviewTitle}
                            aria-label={L.actPreviewTitle}
                          >
                            <Eye size={14} />
                          </button>

                          {lead.status === 'unsubscribed' ? null : lead.status === 'sent' ? (
                            <button
                              type="button"
                              onClick={() => handleInitiateSend(lead, false)}
                              className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              title={L.actResendTitle}
                              aria-label={L.actResendTitle}
                            >
                              <RotateCcw size={13} />
                            </button>
                          ) : lead.email ? (
                            <button
                              type="button"
                              onClick={() => handleInitiateSend(lead, false)}
                              className="w-8 h-8 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              title={L.actSendTitle}
                              aria-label={L.actSendTitle}
                            >
                              <Send size={13} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleInitiateSend(lead, false)}
                              className="w-8 h-8 rounded-full border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 hover:bg-amber-100 text-amber-600 dark:text-amber-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              title={L.actAddEmailTitle}
                              aria-label={L.actAddEmailTitle}
                            >
                              <Send size={13} />
                            </button>
                          )}

                          {lead.status !== 'unsubscribed' && (
                            <button
                              type="button"
                              onClick={() => setLeadToBlacklistConfirm(lead)}
                              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              title={L.actBlacklistTitle}
                              aria-label={L.actBlacklistTitle}
                            >
                              <Ban size={13} />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleConvertClick(lead)}
                            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-[var(--tenant-accent-soft)] hover:text-[var(--tenant-accent-text)] text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                            title={L.actConvertTitle}
                            aria-label={L.actConvertTitle}
                          >
                            <UserPlus size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleInitiateDeleteLead(lead)}
                            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-red-50 hover:text-red-600 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                            title={L.actDeleteTitle}
                            aria-label={L.actDeleteTitle}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredLeads.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/40 gap-3 tabular-nums">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {L.showingRange((currentPage - 1) * pageSize + 1, Math.min(currentPage * pageSize, totalItems), totalItems)}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>{L.rowsLabel}</span>
                <select
                  value={pageSize}
                  onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                  className="px-2 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-none cursor-pointer"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={200}>200</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-semibold px-2 text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <HarveySearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSearchComplete={(newLeads, message, searchedCountry, searchedCities, searchedNiches) => {
          if (searchedCountry) setCountryFilter(searchedCountry);
          if (searchedCities && searchedCities.length > 0) setCityFilter(searchedCities[0]);
          else setCityFilter('all');
          if (searchedNiches && searchedNiches.length > 0) setIndustryFilter(searchedNiches[0]);
          else setIndustryFilter('all');
          setStatusFilter('all');
          setSearchQuery('');
          setCurrentPage(1);
          if (newLeads && newLeads.length > 0) {
            setLeads((prev) => {
              const existingIds = new Set(prev.map((l) => l.id));
              const additions = newLeads.filter((l) => !existingIds.has(l.id));
              return [...additions, ...prev];
            });
          }
          fetchLeadsAndStats(true);
          showToast(message || L.toastSearchAdded(newLeads?.length || 0));
        }}
      />

      <HarveyAddLeadModal
        isOpen={isAddLeadModalOpen}
        onClose={() => setIsAddLeadModalOpen(false)}
        onLeadAdded={() => {
          fetchLeadsAndStats();
          showToast(L.toastLeadAdded);
        }}
      />

      <HarveyImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={(res) => {
          fetchLeadsAndStats();
          showToast(L.toastImported(res.imported));
        }}
      />

      <HarveySettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        onSaved={() => showToast(L.toastSettingsSaved)}
      />

      {selectedLeadForReview && (
        <HarveyReviewEmailModal
          isOpen={!!selectedLeadForReview}
          onClose={() => setSelectedLeadForReview(null)}
          lead={selectedLeadForReview}
          onUpdated={(updated) => {
            setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
            setSelectedLeadForReview(updated);
          }}
          onSent={(sentLead) => {
            setLeads((prev) => prev.map((l) => (l.id === sentLead.id ? sentLead : l)));
            setSelectedLeadForReview(null);
            fetchLeadsAndStats();
          }}
        />
      )}

      {/* Confirm Send Modal */}
      {leadToSendConfirm && (() => {
        const recipientList = getLeadEmails(confirmEmailInput || leadToSendConfirm.email);
        const isMultiple = recipientList.length > 1;
        const isResend = leadToSendConfirm.status === 'sent' || !!leadToSendConfirm.email_sent_at;

        return (
          <div className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="ui-sheet relative w-full max-w-md rounded-2xl p-6 space-y-5 overscroll-contain">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                    isResend
                      ? 'ui-accent-badge'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/40'
                  }`}>
                    {isResend ? <RotateCcw size={18} /> : <Send size={18} />}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {isResend ? L.confirmResendTitle : L.confirmSendTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isResend ? L.confirmResendSub : L.confirmSendSub}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => !isSendingConfirm && setLeadToSendConfirm(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                  disabled={isSendingConfirm}
                  aria-label={L.close}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/80 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{L.lblCompany}</span>
                  <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[210px]">
                    {leadToSendConfirm.company_name}
                  </span>
                </div>
                {leadToSendConfirm.email_sent_at && (
                  <div className="flex items-center justify-between gap-2 tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400">{L.lblPrevSent}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {new Date(leadToSendConfirm.email_sent_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                      {isMultiple ? L.lblRecipients(recipientList.length) : L.lblRecipient}
                    </span>
                    {recipientList.length > 0 && (
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-[220px]">
                        {recipientList.join(', ')}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={confirmEmailInput}
                    onChange={(e) => setConfirmEmailInput(e.target.value)}
                    placeholder={L.recipientPh}
                    className="w-full h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{L.lblSubject}</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[210px]">
                    {leadToSendConfirm.draft_subject || L.defaultSubject}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                  <button
                    type="button"
                    onClick={() => setShowEmailPreviewInConfirm(!showEmailPreviewInConfirm)}
                    className="w-full flex items-center justify-between text-xs font-bold ui-accent-text hover:opacity-80 py-0.5 transition-colors cursor-pointer select-none"
                  >
                    <span className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
                      <Eye size={13} className="shrink-0" />
                      <span>{showEmailPreviewInConfirm ? L.hidePreview : L.previewContent}</span>
                    </span>
                    <ChevronDown size={14} className={`transform transition-transform shrink-0 ${showEmailPreviewInConfirm ? 'rotate-180' : ''}`} />
                  </button>

                  {showEmailPreviewInConfirm && (
                    <div className="mt-2.5 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-h-48 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed shadow-inner">
                      {leadToSendConfirm.draft_body ? (
                        leadToSendConfirm.draft_body
                      ) : (
                        <span className="italic text-slate-400">
                          {L.autoGenNote}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isResend
                  ? (isMultiple
                    ? L.confirmResendMulti(leadToSendConfirm.company_name, recipientList.length, recipientList.join(', '))
                    : L.confirmResendSingle(leadToSendConfirm.company_name))
                  : (isMultiple
                    ? L.confirmSendMulti(leadToSendConfirm.company_name, recipientList.length, recipientList.join(', '))
                    : L.confirmSendSingle(leadToSendConfirm.company_name))}
              </p>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLeadToSendConfirm(null)}
                  disabled={isSendingConfirm}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {L.cancel}
                </button>

                <button
                  type="button"
                  onClick={() => setShowEmailPreviewInConfirm(!showEmailPreviewInConfirm)}
                  disabled={isSendingConfirm}
                  className="ui-btn-secondary px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Eye size={13} className="ui-accent-text shrink-0" />
                  <span>{showEmailPreviewInConfirm ? L.hideBtnShort : L.showBtnShort}</span>
                </button>

                <button
                  type="button"
                  onClick={handleConfirmSendDirect}
                  disabled={isSendingConfirm}
                  className={isResend
                    ? 'ui-btn-primary px-4.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50'
                    : 'px-4.5 py-2 text-xs font-semibold text-white rounded-full shadow-sm transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 bg-emerald-600 hover:bg-emerald-700'
                  }
                >
                  {isSendingConfirm ? (
                    <>
                      <RefreshCw size={13} className="animate-spin shrink-0" />
                      <span>{isResend ? L.resending : L.sending}</span>
                    </>
                  ) : (
                    <>
                      {isResend ? <RotateCcw size={13} className="shrink-0" /> : <Send size={13} className="shrink-0" />}
                      <span>{isResend ? L.resendBtn : L.confirmSendBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete Single Lead Modal */}
      {leadToDeleteConfirm && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setLeadToDeleteConfirm(null); }}
        >
          <div className="ui-sheet relative w-full max-w-sm rounded-2xl p-6 space-y-4 overscroll-contain">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-100 dark:border-red-800/40">
                <Trash2 size={18} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {L.delSingleTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {L.delConfirmSub}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {L.delSingleBody(leadToDeleteConfirm.company_name)}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLeadToDeleteConfirm(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {L.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteLead}
                className="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-full shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                {L.delSingleBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blacklist / Opt-Out Lead Modal */}
      {leadToBlacklistConfirm && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setLeadToBlacklistConfirm(null); }}
        >
          <div className="ui-sheet relative w-full max-w-sm rounded-2xl p-6 space-y-4 overscroll-contain">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-100 dark:border-rose-800/40">
                <Ban size={18} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {L.unsubSingleTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {L.unsubSingleSub}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {L.unsubSingleBody(leadToBlacklistConfirm.company_name)}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLeadToBlacklistConfirm(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {L.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmBlacklistLead}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-full shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {L.unsubSingleBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Modal */}
      {isBulkDeleteConfirmOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setIsBulkDeleteConfirmOpen(false); }}
        >
          <div className="ui-sheet relative w-full max-w-sm rounded-2xl p-6 space-y-4 overscroll-contain">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-100 dark:border-red-800/40">
                <Trash2 size={18} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {L.delBulkTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {L.delBulkSub}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed tabular-nums">
              {L.delBulkBody(selectedLeadIds.length)}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsBulkDeleteConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {L.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkDelete}
                className="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-full shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                {L.delBulkBtn(selectedLeadIds.length)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
