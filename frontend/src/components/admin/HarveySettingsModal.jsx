import React, { useState, useEffect } from 'react';
import { X, Settings, Key, CheckCircle2, AlertCircle, Save, Loader2, MapPin, Phone, Sparkles, ShieldCheck } from 'lucide-react';
import { getApiUrl, getAuthHeaders } from '../../utils/apiUrl';
import { useTranslation } from '../../utils/i18n';

const H_SET = {
  fr: {
    loadErr: 'Erreur lors du chargement des paramètres.',
    saveErr: 'Erreur lors de l’enregistrement.',
    savedMsg: 'Paramètres Harvey mis à jour avec succès.',
    title: 'Paramètres Harvey SDR & IA',
    subtitle: 'Configuration des modèles IA (Google Gemini / Claude), expéditeur Brevo et quotas d’envoi',
    close: 'Fermer',
    geminiTitle: 'Clé API Google Gemini (Google AI)',
    geminiActive: 'Gemini 1.5 Flash Actif',
    geminiFree: 'Gratuit avec compte Google',
    geminiPh: 'AIzaSy... (Clé gratuite Google AI Studio)',
    geminiHintPre: 'Recommandé : avec un compte Google / Google One, obtenez une clé gratuite en 1 minute sur',
    geminiHintPost: 'sans coût supplémentaire.',
    claudeTitle: 'Clé API Anthropic (Claude — Optionnel)',
    claudeActive: 'Claude 3.5 Actif',
    optional: 'Optionnel',
    claudePh: 'sk-ant-api03-... (Optionnel)',
    claudeHint: 'Sans clé API (Gemini ou Claude), Harvey utilise le générateur interne à modèles intelligents (100 % gratuit).',
    placesTitle: 'Clé API Google Places (Recherche Google Maps)',
    placesActive: 'Google Places Actif',
    placesOsm: 'OpenStreetMap Gratuit',
    placesPh: 'AIzaSy... (Clé API Google Cloud)',
    placesHint: 'Active la recherche directe et ultra-précise d’entreprises sur Google Maps (numéros réels, adresses, avis). Sinon OpenStreetMap (gratuit) est utilisé.',
    senderName: 'Nom d’expéditeur',
    senderEmailTitle: 'E-mail expéditeur (Brevo)',
    senderEmailLabel: 'E-mail (Brevo)',
    senderPhoneLabel: 'Téléphone / WhatsApp',
    dailyLimitLabel: 'Limite quotidienne d’envois',
    emailsPerDay: (n) => `${n} e-mails / jour`,
    dailyLimitHint: 'Protège la réputation de votre domaine contre le filtrage anti-spam. Recommandé : 20–30 e-mails/jour.',
    defaultPitchLabel: 'Angle d’approche par défaut',
    pitchDigital: 'Pointage Digital QR (Général)',
    pitchCompliance: 'Conformité Sociale (CJUE / SPF Emploi)',
    pitchKiosk: 'Terminal Kiosk sur Tablette à l’entrée',
    cancel: 'Annuler',
    saveBtn: 'Enregistrer les paramètres',
    gdprTitle: 'Conformité Belge & RGPD (Art. XII.13 CDE)',
    b2bFilterLabel: 'Filtre B2B Strict (adresses génériques uniquement)',
    b2bFilterDesc: 'Autorise uniquement les adresses génériques d’entreprise (info@, contact@, sales@...). Bloque les adresses nominatives et Gmail/Hotmail/Skynet sans opt-in préalable.',
    legalNameLabel: 'Raison sociale (Pied d’e-mail)',
    legalVatLabel: 'Numéro TVA / BCE',
    legalAddrLabel: 'Adresse du siège social (obligatoire en B2B)',
    legalAddrPh: 'Ex : Rue de la Loi 16, 1000 Bruxelles',
    legalMissingWarn: 'Renseignez l’adresse du siège social et le numéro BCE/TVA pour un pied d’e-mail 100 % conforme en Belgique.',
    brevoTrackNote: 'ePrivacy Art. 5(3) : activez « Anonymous e-mail tracking » dans Brevo (Transactional → Settings → Tracking) pour éviter le traçage nominatif des ouvertures.'
  },
  nl: {
    loadErr: 'Fout bij het laden van de instellingen.',
    saveErr: 'Fout bij het opslaan.',
    savedMsg: 'Harvey-instellingen succesvol bijgewerkt.',
    title: 'Instellingen Harvey SDR & AI',
    subtitle: 'Configuratie van AI-modellen (Google Gemini / Claude), Brevo-afzender en verzendlimieten',
    close: 'Sluiten',
    geminiTitle: 'Google Gemini API-sleutel (Google AI)',
    geminiActive: 'Gemini 1.5 Flash Actief',
    geminiFree: 'Gratis met Google-account',
    geminiPh: 'AIzaSy... (Gratis sleutel via Google AI Studio)',
    geminiHintPre: 'Aanbevolen: met een Google- / Google One-account krijgt u binnen 1 minuut een gratis sleutel op',
    geminiHintPost: 'zonder extra kosten.',
    claudeTitle: 'Anthropic API-sleutel (Claude — Alternatief)',
    claudeActive: 'Claude 3.5 Actief',
    optional: 'Optioneel',
    claudePh: 'sk-ant-api03-... (Optioneel)',
    claudeHint: 'Zonder API-sleutel (Gemini of Claude) gebruikt Harvey de interne slimme sjabloongenerator (100% gratis).',
    placesTitle: 'Google Places API-sleutel (Google Maps)',
    placesActive: 'Google Places Actief',
    placesOsm: 'OpenStreetMap Gratis',
    placesPh: 'AIzaSy... (Google Cloud API-sleutel)',
    placesHint: 'Activeert nauwkeurig zoeken naar bedrijven op Google Maps (telefoonnummers, adressen, reviews). Anders wordt gratis OpenStreetMap gebruikt.',
    senderName: 'Naam afzender',
    senderEmailTitle: 'E-mail afzender (Brevo)',
    senderEmailLabel: 'E-mail (Brevo)',
    senderPhoneLabel: 'Telefoon / WhatsApp',
    dailyLimitLabel: 'Dagelijkse verzendlimiet',
    emailsPerDay: (n) => `${n} e-mails / dag`,
    dailyLimitHint: 'Beschermt uw domeinreputatie tegen spamfilters. Aanbevolen: 20–30 e-mails/dag.',
    defaultPitchLabel: 'Standaard invalshoek',
    pitchDigital: 'Digitale QR-prikklok (Algemeen)',
    pitchCompliance: 'Sociale Naleving (HvJ-EU / FOD Werkgelegenheid)',
    pitchKiosk: 'Kiosk-tabletterminal aan de ingang',
    cancel: 'Annuleren',
    saveBtn: 'Instellingen opslaan',
    gdprTitle: 'Belgische Naleving & AVG (Art. XII.13 WER)',
    b2bFilterLabel: 'Strikt B2B-filter (alleen generieke adressen)',
    b2bFilterDesc: 'Staat alleen generieke bedrijfsadressen toe (info@, contact@, verkoop@...). Blokkeert persoonsnamen en Gmail/Hotmail/Telenet/Proximus zonder opt-in.',
    legalNameLabel: 'Maatschappelijke naam (E-mailfooter)',
    legalVatLabel: 'BTW- / KBO-nummer',
    legalAddrLabel: 'Adres maatschappelijke zetel (verplicht B2B)',
    legalAddrPh: 'Bijv.: Meir 24, 2000 Antwerpen',
    legalMissingWarn: 'Vul uw zeteladres en KBO/BTW-nummer in voor een volledig conforme Belgische e-mailfooter.',
    brevoTrackNote: 'ePrivacy Art. 5(3): activeer "Anonymous e-mail tracking" in Brevo (Transactional → Settings → Tracking) om individuele tracking te vermijden.'
  },
  en: {
    loadErr: 'Error loading settings.',
    saveErr: 'Error saving settings.',
    savedMsg: 'Harvey campaign settings updated.',
    title: 'Harvey SDR & AI Settings',
    subtitle: 'Configure AI models (Google Gemini / Claude), Brevo sender, and daily send quotas',
    close: 'Close',
    geminiTitle: 'Google Gemini API Key (Google AI)',
    geminiActive: 'Gemini 1.5 Flash Active',
    geminiFree: 'Free with Google Account',
    geminiPh: 'AIzaSy... (Free Google AI Studio key)',
    geminiHintPre: 'Recommended: with a Google / Google One account, get a free API key in 1 minute from',
    geminiHintPost: 'with no extra cost.',
    claudeTitle: 'Anthropic API Key (Claude — Optional)',
    claudeActive: 'Claude 3.5 Active',
    optional: 'Optional',
    claudePh: 'sk-ant-api03-... (Optional)',
    claudeHint: 'Without an API key (Gemini or Claude), Harvey uses its built-in smart template engine (100% free).',
    placesTitle: 'Google Places API Key (Google Maps Search)',
    placesActive: 'Google Places Active',
    placesOsm: 'Free OpenStreetMap',
    placesPh: 'AIzaSy... (Google Cloud API Key)',
    placesHint: 'Enables accurate business discovery on Google Maps (phone numbers, addresses, reviews). Falls back to free OpenStreetMap if empty.',
    senderName: 'Sender Name',
    senderEmailTitle: 'Sender Email (Brevo)',
    senderEmailLabel: 'Email (Brevo)',
    senderPhoneLabel: 'Phone / WhatsApp',
    dailyLimitLabel: 'Daily Sending Limit',
    emailsPerDay: (n) => `${n} emails / day`,
    dailyLimitHint: 'Protects your domain sender reputation against spam filters. Recommended: 20–30 emails/day.',
    defaultPitchLabel: 'Default Outreach Angle',
    pitchDigital: 'Digital QR Time Tracking (General)',
    pitchCompliance: 'Labor Compliance (CJEU / Belgian Labor)',
    pitchKiosk: 'Tablet Kiosk Terminal at Entrance',
    cancel: 'Cancel',
    saveBtn: 'Save Settings',
    gdprTitle: 'Belgian Compliance & GDPR (Art. XII.13 CDE)',
    b2bFilterLabel: 'Strict B2B Filter (generic corporate addresses only)',
    b2bFilterDesc: 'Allows impersonal functional corporate inboxes (info@, contact@, sales@...) and blocks named or Gmail/Hotmail/Skynet addresses without prior opt-in.',
    legalNameLabel: 'Legal Entity Name (Email Footer)',
    legalVatLabel: 'VAT / CBE Number',
    legalAddrLabel: 'Registered Business Address (Required B2B)',
    legalAddrPh: 'e.g. Rue de la Loi 16, 1000 Brussels',
    legalMissingWarn: 'Add your registered address and CBE/VAT number so every email footer meets Belgian commercial disclosure law.',
    brevoTrackNote: 'ePrivacy Art. 5(3): enable "Anonymous e-mail tracking" in Brevo (Transactional → Settings → Tracking) to avoid per-recipient open tracking.'
  }
};

export default function HarveySettingsModal({ isOpen, onClose, onSaved }) {
  const { language } = useTranslation();
  const L = H_SET[language] || H_SET.fr;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [anthropicApiKey, setAnthropicApiKey] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [googlePlacesApiKey, setGooglePlacesApiKey] = useState('');
  const [senderName, setSenderName] = useState('QR Time');
  const [senderEmail, setSenderEmail] = useState('contact@qrtime.be');
  const [senderPhone, setSenderPhone] = useState('+32 2 800 00 00');
  const [dailySendLimit, setDailySendLimit] = useState(25);
  const [defaultPitch, setDefaultPitch] = useState('pontaj_digital');
  const [legalEntityName, setLegalEntityName] = useState('QR Time');
  const [legalVatNumber, setLegalVatNumber] = useState('');
  const [legalAddress, setLegalAddress] = useState('');
  const [b2bGenericOnly, setB2bGenericOnly] = useState(true);
  const [hasAnthropicKey, setHasAnthropicKey] = useState(false);
  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const [hasGooglePlacesKey, setHasGooglePlacesKey] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/settings`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success && data.settings) {
        setSenderName(data.settings.sender_name || 'QR Time');
        setSenderEmail(data.settings.sender_email || 'contact@qrtime.be');
        setSenderPhone(data.settings.sender_phone || '+32 2 800 00 00');
        setDailySendLimit(data.settings.daily_send_limit || 25);
        setDefaultPitch(data.settings.default_pitch || 'pontaj_digital');
        setLegalEntityName(data.settings.legal_entity_name || data.settings.sender_name || 'QR Time');
        setLegalVatNumber(data.settings.legal_vat_number || '');
        setLegalAddress(data.settings.legal_address || '');
        setB2bGenericOnly(data.settings.b2b_generic_only !== false);
        setGeminiApiKey(data.settings.gemini_api_key || '');
        setHasGeminiKey(data.settings.has_gemini_key);
        setAnthropicApiKey(data.settings.anthropic_api_key || '');
        setHasAnthropicKey(data.settings.has_anthropic_key);
        setGooglePlacesApiKey(data.settings.google_places_api_key || '');
        setHasGooglePlacesKey(data.settings.has_google_places_key);
      }
    } catch {
      setError(L.loadErr);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSettings();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const payload = {
        senderName,
        senderEmail,
        senderPhone,
        dailySendLimit: Number(dailySendLimit),
        defaultPitch,
        legalEntityName,
        legalVatNumber,
        legalAddress,
        b2bGenericOnly,
        geminiApiKey,
        anthropicApiKey,
        googlePlacesApiKey
      };

      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.saveErr);
      }

      setSuccessMsg(L.savedMsg);
      if (onSaved) onSaved(data.settings);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-fade-in overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet relative w-full max-w-lg rounded-2xl overflow-hidden flex flex-col max-h-[90vh] overscroll-contain">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
              <Settings size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-800 dark:text-white truncate">
                {L.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {L.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={L.close}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div role="alert" className="flex items-center gap-2 p-3 text-xs font-semibold text-red-700 bg-red-50 dark:bg-red-950/40 dark:text-red-400 rounded-2xl border border-red-200 dark:border-red-800">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 p-3 text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-2xl border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Google Gemini API Key */}
          <div className="ui-inset-card p-3.5 rounded-2xl">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5 min-w-0">
                <Sparkles size={13} className="ui-accent-text shrink-0" />
                <span className="truncate">{L.geminiTitle}</span>
              </label>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                hasGeminiKey
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'ui-accent-badge'
              }`}>
                {hasGeminiKey ? L.geminiActive : L.geminiFree}
              </span>
            </div>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder={hasGeminiKey ? '••••••••••••••••' : L.geminiPh}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-[var(--tenant-accent-border)] focus:ring-2 focus:ring-[var(--tenant-accent-border)] bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {L.geminiHintPre}{' '}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="ui-accent-text underline font-semibold hover:opacity-80"
              >
                aistudio.google.com
              </a>{' '}
              {L.geminiHintPost}
            </p>
          </div>

          {/* Anthropic API Key */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 min-w-0">
                <Key size={13} className="text-primary-600 shrink-0" />
                <span className="truncate">{L.claudeTitle}</span>
              </label>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                hasAnthropicKey
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}>
                {hasAnthropicKey ? L.claudeActive : L.optional}
              </span>
            </div>
            <input
              type="password"
              value={anthropicApiKey}
              onChange={(e) => setAnthropicApiKey(e.target.value)}
              placeholder={hasAnthropicKey ? '••••••••••••••••' : L.claudePh}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {L.claudeHint}
            </p>
          </div>

          {/* Google Places API Key */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 min-w-0">
                <MapPin size={13} className="text-primary-600 shrink-0" />
                <span className="truncate">{L.placesTitle}</span>
              </label>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                hasGooglePlacesKey
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
              }`}>
                {hasGooglePlacesKey ? L.placesActive : L.placesOsm}
              </span>
            </div>
            <input
              type="password"
              value={googlePlacesApiKey}
              onChange={(e) => setGooglePlacesApiKey(e.target.value)}
              placeholder={hasGooglePlacesKey ? '••••••••••••••••' : L.placesPh}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {L.placesHint}
            </p>
          </div>

          {/* Sender Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 truncate">
                {L.senderName}
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="QR Time"
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 truncate" title={L.senderEmailTitle}>
                {L.senderEmailLabel}
              </label>
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="contact@qrtime.be"
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1 truncate" title={L.senderPhoneLabel}>
                <Phone size={12} className="text-primary-600 shrink-0" />
                <span className="truncate">{L.senderPhoneLabel}</span>
              </label>
              <input
                type="tel"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                placeholder="+32 2 800 00 00"
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          {/* Daily Send Limit */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {L.dailyLimitLabel}
              </label>
              <span className="text-xs font-bold text-primary-600 dark:text-primary-400 tabular-nums">
                {L.emailsPerDay(dailySendLimit)}
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={dailySendLimit}
              onChange={(e) => setDailySendLimit(e.target.value)}
              className="w-full accent-primary-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {L.dailyLimitHint}
            </p>
          </div>

          {/* Default Pitch */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {L.defaultPitchLabel}
            </label>
            <select
              value={defaultPitch}
              onChange={(e) => setDefaultPitch(e.target.value)}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs cursor-pointer"
            >
              <option value="pontaj_digital">{L.pitchDigital}</option>
              <option value="itm_compliance">{L.pitchCompliance}</option>
              <option value="kiosk_tableta">{L.pitchKiosk}</option>
            </select>
          </div>

          {/* Belgian Compliance & GDPR Section */}
          <div className="p-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              <ShieldCheck size={14} className="shrink-0" />
              <span>{L.gdprTitle}</span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={b2bGenericOnly}
              onClick={() => setB2bGenericOnly((prev) => !prev)}
              className="w-full min-h-[44px] flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/70 dark:border-emerald-900/50 text-left cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-white">{L.b2bFilterLabel}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{L.b2bFilterDesc}</div>
              </div>
              <span className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${b2bGenericOnly ? 'bg-emerald-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'}`}>
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 truncate">
                  {L.legalNameLabel}
                </label>
                <input
                  type="text"
                  value={legalEntityName}
                  onChange={(e) => setLegalEntityName(e.target.value)}
                  placeholder="QR Time"
                  className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-colors shadow-xs"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 truncate">
                  {L.legalVatLabel}
                </label>
                <input
                  type="text"
                  value={legalVatNumber}
                  onChange={(e) => setLegalVatNumber(e.target.value)}
                  placeholder="BE 0123.456.789"
                  className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-colors shadow-xs tabular-nums"
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {L.legalAddrLabel}
              </label>
              <input
                type="text"
                value={legalAddress}
                onChange={(e) => setLegalAddress(e.target.value)}
                placeholder={L.legalAddrPh}
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-colors shadow-xs"
              />
            </div>

            {(!legalAddress.trim() || !legalVatNumber.trim()) && (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 leading-snug">
                {L.legalMissingWarn}
              </p>
            )}
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {L.brevoTrackNote}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L.cancel}
            </button>
            <button
              type="submit"
              disabled={saving || loading}
              className="ui-btn-primary px-6 h-10 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Save size={16} className="shrink-0" />}
              <span>{L.saveBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
