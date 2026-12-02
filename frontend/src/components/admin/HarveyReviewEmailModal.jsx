import React, { useState, useEffect } from 'react';
import { X, Mail, Send, Sparkles, RefreshCw, CheckCircle2, AlertCircle, ExternalLink, Globe, Save, Languages, RotateCcw, MessageCircle } from 'lucide-react';
import { getApiUrl, getAuthHeaders } from '../../utils/apiUrl';
import { useTranslation } from '../../utils/i18n';

const FlagEN = () => (
  <svg viewBox="0 0 640 480" className="w-3.5 h-2.5 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <path fill="#012169" d="M0 0h640v480H0z" />
    <path fill="#FFF" d="m75 0 245 180L565 0h75v60L435 240l205 180v60h-75L320 300 75 480H0v-60l205-180L0 60V0h75z" />
    <path fill="#C8102E" d="m424 288 216 156v36h-48L376 312zm-208-96L0 36V0h48l216 156zm176-36 248-180v24L416 156zM224 324 0 456v-24l224-132z" />
    <path fill="#FFF" d="M256 0h128v480H256zM0 176h640v128H0z" />
    <path fill="#C8102E" d="M280 0h80v480h-80zM0 200h640v80H0z" />
  </svg>
);

const FlagFR = () => (
  <svg viewBox="0 0 640 480" className="w-3.5 h-2.5 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#002654" d="M0 0h213.3v480H0z" />
      <path fill="#ECEFF4" d="M213.3 0h213.4v480H213.3z" />
      <path fill="#CE1126" d="M426.7 0H640v480H426.7z" />
    </g>
  </svg>
);

const FlagNL = () => (
  <svg viewBox="0 0 640 480" className="w-3.5 h-2.5 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#AE1C28" d="M0 0h640v160H0z" />
      <path fill="#FFF" d="M0 160h640v160H0z" />
      <path fill="#21468B" d="M0 320h640v160H0z" />
    </g>
  </svg>
);

const FlagDE = () => (
  <svg viewBox="0 0 640 480" className="w-3.5 h-2.5 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <path fill="#000" d="M0 0h640v160H0z" />
    <path fill="#D00" d="M0 160h640v160H0z" />
    <path fill="#FFCE00" d="M0 320h640v160H0z" />
  </svg>
);

const H_REV = {
  fr: {
    langChangeErr: 'Erreur lors du changement de langue.',
    langAdaptedOk: (name) => `Message adapté automatiquement en ${name}.`,
    saveErr: 'Erreur lors de l’enregistrement.',
    savedOk: 'Modifications enregistrées avec succès.',
    regenErr: 'Erreur lors de la régénération.',
    regenOk: (name) => `Message régénéré avec succès en ${name}.`,
    invalidEmail: 'Veuillez saisir une adresse e-mail valide.',
    sendErr: 'L’envoi de l’e-mail a échoué.',
    sentOk: 'E-mail envoyé avec succès via Brevo.',
    testErr: 'L’envoi du test a échoué.',
    testOk: (to) => `E-mail de test envoyé avec succès à ${to}.`,
    title: 'Révision & Approbation E-mail (Human-in-the-Loop)',
    regionFallback: 'Belgique / International',
    close: 'Fermer',
    secCompany: 'ENTREPRISE & SIÈGE',
    secContact: 'COORDONNÉES DE CONTACT',
    emailPh: 'contact@entreprise.be (ou plusieurs séparés par ;)',
    multiSend: (n) => `Envoi aux ${n} adresses :`,
    emailLang: 'Langue de l’e-mail :',
    aiHook: (code) => `Angle adapté (${code}) : `,
    pitchLabel: 'Angle Pitch :',
    regenBtn: (code) => `Régénérer (${code})`,
    subjectLabel: 'Objet de l’e-mail',
    subjectPh: 'Objet de l’e-mail...',
    bodyLabel: 'Corps de l’e-mail (Éditable)',
    bodyPh: 'Message généré par l’IA...',
    saving: 'Enregistrement...',
    saveDraft: 'Enregistrer le brouillon',
    sendTestTitle: 'Envoyer un test sur l’e-mail administrateur sans modifier le statut du lead',
    sendingTest: 'Envoi test...',
    sendTestBtn: 'Envoyer un test sur mon e-mail',
    waTitle: 'Ouvrir WhatsApp directement avec le message pré-rempli',
    waBtn: 'WhatsApp Direct',
    sending: 'Envoi via Brevo...',
    resendBtn: 'Renvoyer l’e-mail',
    approveSendBtn: 'Approuver & Envoyer'
  },
  nl: {
    langChangeErr: 'Fout bij het wijzigen van de taal.',
    langAdaptedOk: (name) => `Bericht automatisch aangepast naar ${name}.`,
    saveErr: 'Fout bij het opslaan.',
    savedOk: 'Wijzigingen succesvol opgeslagen.',
    regenErr: 'Fout bij het regenereren.',
    regenOk: (name) => `Bericht succesvol opnieuw gegenereerd in ${name}.`,
    invalidEmail: 'Gelieve een geldig e-mailadres in te voeren.',
    sendErr: 'Verzenden van e-mail mislukt.',
    sentOk: 'E-mail succesvol verzonden via Brevo.',
    testErr: 'Verzenden van testmail mislukt.',
    testOk: (to) => `Testmail succesvol verzonden naar ${to}.`,
    title: 'E-mail Nakijken & Goedkeuren (Human-in-the-Loop)',
    regionFallback: 'België / Internationaal',
    close: 'Sluiten',
    secCompany: 'BEDRIJF & ZETEL',
    secContact: 'CONTACTGEGEVENS',
    emailPh: 'contact@bedrijf.be (of meerdere gescheiden door ;)',
    multiSend: (n) => `Verzenden naar beide (${n}):`,
    emailLang: 'E-mailtaal:',
    aiHook: (code) => `Aangepaste invalshoek (${code}): `,
    pitchLabel: 'Pitch-invalshoek:',
    regenBtn: (code) => `Opnieuw genereren (${code})`,
    subjectLabel: 'Onderwerp e-mail',
    subjectPh: 'Onderwerp van de e-mail...',
    bodyLabel: 'Inhoud e-mail (Bewerkbaar)',
    bodyPh: 'Door AI gegenereerd bericht...',
    saving: 'Opslaan...',
    saveDraft: 'Concept opslaan',
    sendTestTitle: 'Stuur een test naar uw beheerders-e-mail zonder de leadstatus te wijzigen',
    sendingTest: 'Test verzenden...',
    sendTestBtn: 'Test naar mijn e-mail sturen',
    waTitle: 'Open WhatsApp rechtstreeks met het voorbereide bericht',
    waBtn: 'WhatsApp Direct',
    sending: 'Verzenden via Brevo...',
    resendBtn: 'E-mail opnieuw sturen',
    approveSendBtn: 'Goedkeuren & Verzenden'
  },
  en: {
    langChangeErr: 'Error changing language.',
    langAdaptedOk: (name) => `Message automatically adapted into ${name}.`,
    saveErr: 'Error saving draft.',
    savedOk: 'Changes saved successfully.',
    regenErr: 'Error regenerating pitch.',
    regenOk: (name) => `Message successfully regenerated in ${name}.`,
    invalidEmail: 'Please enter a valid email address.',
    sendErr: 'Failed to send email.',
    sentOk: 'Email sent successfully via Brevo.',
    testErr: 'Failed to send test email.',
    testOk: (to) => `Test email sent successfully to ${to}.`,
    title: 'Review & Approve Email (Human-in-the-Loop)',
    regionFallback: 'Belgium / International',
    close: 'Close',
    secCompany: 'COMPANY & HQ',
    secContact: 'CONTACT DETAILS',
    emailPh: 'contact@company.be (or multiple separated by ;)',
    multiSend: (n) => `Sending to all (${n}):`,
    emailLang: 'Email Language:',
    aiHook: (code) => `Tailored angle (${code}): `,
    pitchLabel: 'Pitch Angle:',
    regenBtn: (code) => `Regenerate (${code})`,
    subjectLabel: 'Email Subject',
    subjectPh: 'Email subject line...',
    bodyLabel: 'Email Body (Editable)',
    bodyPh: 'AI-generated message...',
    saving: 'Saving...',
    saveDraft: 'Save Draft',
    sendTestTitle: 'Send a test to your admin email without changing the lead status',
    sendingTest: 'Sending test...',
    sendTestBtn: 'Send Test to My Email',
    waTitle: 'Open WhatsApp directly with pre-filled message',
    waBtn: 'WhatsApp Direct',
    sending: 'Sending via Brevo...',
    resendBtn: 'Resend Email Now',
    approveSendBtn: 'Approve & Send'
  }
};

const detectInitialLang = (item) => {
  if (!item) return 'fr';
  if (item.language && ['fr', 'nl', 'en', 'de'].includes(item.language)) return item.language;
  const str = `${item.city || ''} ${item.address || ''}`.toLowerCase();
  if (str.includes('antwerpen') || str.includes('gent') || str.includes('brugge') || str.includes('leuven') || str.includes('nederland') || str.includes('amsterdam')) {
    return 'nl';
  }
  if (str.includes('deutschland') || str.includes('germany') || str.includes('berlin') || str.includes('münchen') || str.includes('wien')) {
    return 'de';
  }
  if (str.includes('bruxelles') || str.includes('brussel') || str.includes('belg') || str.includes('liège') || str.includes('liege') || str.includes('namur') || str.includes('charleroi') || str.includes('france') || str.includes('paris')) {
    return 'fr';
  }
  return 'fr';
};

const buildWhatsAppMessage = (lang, company, city) => {
  const safeCompany = company || 'your team';
  const cityPart = city ? ` (${city})` : '';
  if (lang === 'nl') {
    return `Goedendag! Ik neem contact op namens QR Time (qrtime.be) voor ${safeCompany}${cityPart}.\n\nWij bieden een eenvoudige digitale prikklok via QR-code en tablet, volledig conform de Europese arbeidsregistratie.\n\nWe bieden 15 dagen gratis proefperiode aan. Past een korte demo van 2 minuten via WhatsApp?`;
  }
  if (lang === 'de') {
    return `Guten Tag! Ich melde mich im Namen von QR Time (qrtime.be) für ${safeCompany}${cityPart}.\n\nWir bieten eine einfache digitale Zeiterfassung per QR-Code und Tablet gemäß EU-Richtlinien.\n\nWir bieten 15 Tage kostenlose Testphase an. Hätten Sie Interesse an einer kurzen 2-Minuten-Demo über WhatsApp?`;
  }
  if (lang === 'en') {
    return `Hello! Reaching out from QR Time (qrtime.be) regarding ${safeCompany}${cityPart}.\n\nWe provide a simple digital QR code & tablet time tracking solution compliant with EU labor regulations.\n\nWe offer a 15-day free trial. Would a quick 2-minute WhatsApp demo be helpful?`;
  }
  return `Bonjour ! Je vous contacte de la part de QR Time (qrtime.be) pour ${safeCompany}${cityPart}.\n\nNous proposons une solution simple de pointage digital par code QR et tablette pour les équipes, conforme aux exigences sociales européennes et sans papier.\n\nNous offrons 15 jours d’essai gratuit complet. Souhaitez-vous une courte démo de 2 minutes sur WhatsApp ?`;
};

export default function HarveyReviewEmailModal({ isOpen, onClose, lead, onUpdated, onSent }) {
  const { language } = useTranslation();
  const L = H_REV[language] || H_REV.fr;

  const [selectedLanguage, setSelectedLanguage] = useState(() => detectInitialLang(lead));
  const [subject, setSubject] = useState(lead?.draft_subject || '');
  const [body, setBody] = useState(lead?.draft_body || '');
  const [email, setEmail] = useState(lead?.email || '');
  const [pitchFocus, setPitchFocus] = useState('pontaj_digital');
  const [customNotes, setCustomNotes] = useState(lead?.notes || '');

  const [regenerating, setRegenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (lead) {
      const initialLang = detectInitialLang(lead);
      setSelectedLanguage(initialLang);
      setSubject(lead.draft_subject || '');
      setBody(lead.draft_body || '');
      setEmail(lead.email || '');
      setCustomNotes(lead.notes || '');
      setError(null);
      setSuccessMsg(null);
    }
  }, [lead?.id]);

  if (!isOpen || !lead) return null;

  const languagesList = [
    { code: 'fr', label: 'FR', Flag: FlagFR, title: 'Français', fullName: 'Français' },
    { code: 'nl', label: 'NL', Flag: FlagNL, title: 'Nederlands', fullName: 'Nederlands' },
    { code: 'en', label: 'ENG', Flag: FlagEN, title: 'English', fullName: 'English' },
    { code: 'de', label: 'DE', Flag: FlagDE, title: 'Deutsch', fullName: 'Deutsch' }
  ];

  const getLanguageLabel = (code) => {
    return languagesList.find((l) => l.code === code)?.fullName || code.toUpperCase();
  };

  const handleLanguageChange = async (newLang) => {
    if (newLang === selectedLanguage) return;
    setSelectedLanguage(newLang);
    setRegenerating(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${lead.id}/generate-pitch`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          language: newLang,
          pitchFocus,
          customNotes
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.langChangeErr);
      }

      setSubject(data.lead.draft_subject || '');
      setBody(data.lead.draft_body || '');
      setSuccessMsg(L.langAdaptedOk(getLanguageLabel(newLang)));
      if (onUpdated) onUpdated(data.lead);
    } catch (err) {
      setError(err.message);
    } finally {
      setRegenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${lead.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          draftSubject: subject,
          draftBody: body,
          email: email,
          notes: customNotes,
          language: selectedLanguage
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.saveErr);
      }

      setSuccessMsg(L.savedOk);
      if (onUpdated) onUpdated(data.lead);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateWithAi = async () => {
    setRegenerating(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${lead.id}/generate-pitch`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          pitchFocus,
          customNotes,
          language: selectedLanguage
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.regenErr);
      }

      setSubject(data.lead.draft_subject || '');
      setBody(data.lead.draft_body || '');
      setSuccessMsg(L.regenOk(getLanguageLabel(selectedLanguage)));
      if (onUpdated) onUpdated(data.lead);
    } catch (err) {
      setError(err.message);
    } finally {
      setRegenerating(false);
    }
  };

  const handleSendEmail = async () => {
    if (!email || !email.includes('@')) {
      setError(L.invalidEmail);
      return;
    }

    setSending(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const baseUrl = getApiUrl();
      await fetch(`${baseUrl}/api/admin/harvey/leads/${lead.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          draftSubject: subject,
          draftBody: body,
          email: email,
          language: selectedLanguage
        })
      });

      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${lead.id}/send`, {
        method: 'POST',
        headers: getAuthHeaders()
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.sendErr);
      }

      setSuccessMsg(L.sentOk);
      if (onSent) onSent(data.lead);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${lead.id}/test-send`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.testErr);
      }
      setSuccessMsg(L.testOk(data.recipient));
    } catch (err) {
      setError(err.message);
    } finally {
      setSendingTest(false);
    }
  };

  const getPitchOptions = () => {
    if (selectedLanguage === 'nl') {
      return [
        { value: 'pontaj_digital', label: 'Digitale Tijdsregistratie & Sociaal Secretariaat' },
        { value: 'itm_compliance', label: 'Conforme Aanwezigheidsregistratie & Inspectie' },
        { value: 'kiosk_tableta', label: 'Tablet Prikklok aan de Ingang' }
      ];
    }
    if (selectedLanguage === 'en') {
      return [
        { value: 'pontaj_digital', label: 'Digital Time Tracking & Payroll Timesheets' },
        { value: 'itm_compliance', label: 'Labor Law & Overtime Compliance' },
        { value: 'kiosk_tableta', label: 'Tablet Kiosk Time Clock' }
      ];
    }
    if (selectedLanguage === 'de') {
      return [
        { value: 'pontaj_digital', label: 'Digitale Zeiterfassung & Lohnabrechnung' },
        { value: 'itm_compliance', label: 'Rechtssichere Zeiterfassung & Prüfungen' },
        { value: 'kiosk_tableta', label: 'Tablet-Stechuhr am Eingang' }
      ];
    }
    return [
      { value: 'pontaj_digital', label: 'Pointage Digital & Feuilles de Présence (Général)' },
      { value: 'itm_compliance', label: 'Conformité Légale & Dimona (Inspection Sociale)' },
      { value: 'kiosk_tableta', label: 'Borne Tablette Kiosk à l’Entrée' }
    ];
  };

  return (
    <div className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="ui-sheet relative w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[92vh] overscroll-contain">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="ui-accent-badge w-10 h-10 rounded-full flex items-center justify-center shrink-0">
              <Mail size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-800 dark:text-white truncate">
                {L.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lead.company_name} — {lead.city || L.regionFallback}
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

        {/* Content */}
        <div className="p-6 space-y-4 overflow-y-auto">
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

          {/* Company Card */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="min-w-0">
              <span className="font-bold text-slate-500 dark:text-slate-400 block mb-1">{L.secCompany}</span>
              <p className="font-bold text-slate-800 dark:text-white text-sm">{lead.company_name}</p>
              {lead.address && <p className="text-slate-600 dark:text-slate-400 mt-0.5">{lead.address}</p>}
            </div>
            <div className="min-w-0">
              <span className="font-bold text-slate-500 dark:text-slate-400 block mb-1">{L.secContact}</span>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={L.emailPh}
                  className="w-full px-3 h-9 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none"
                />
              </div>
              {(() => {
                const parsedList = (email || '')
                  .split(/[;,\/\|\n\r\s]+/)
                  .map((s) => s.trim().replace(/^<|>$/g, '').toLowerCase())
                  .filter((s) => s && s.includes('@'));
                if (parsedList.length > 1) {
                  return (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0 tabular-nums">
                        {L.multiSend(parsedList.length)}
                      </span>
                      {parsedList.map((addr, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0"
                        >
                          {addr}
                        </span>
                      ))}
                    </div>
                  );
                }
                return null;
              })()}
              {lead.website && (
                <a
                  href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-primary-600 hover:underline mt-1.5 font-medium"
                >
                  <Globe size={12} className="shrink-0" />
                  <span className="truncate max-w-[200px]">{lead.website}</span>
                  <ExternalLink size={10} className="shrink-0" />
                </a>
              )}
            </div>
          </div>

          {/* Email Language Selector (FR, NL, ENG, DE) */}
          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
              <Languages size={15} className="text-primary-600 dark:text-primary-400 shrink-0" />
              <span>{L.emailLang}</span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
              {languagesList.map((lang) => {
                const isSelected = selectedLanguage === lang.code;
                const Flag = lang.Flag;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLanguageChange(lang.code)}
                    disabled={regenerating}
                    title={lang.title}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                      isSelected
                        ? 'ui-accent-solid shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Flag />
                    <span>{lang.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Hook Bar */}
          {lead.ai_hook && (
            <div className="ui-inset-card flex items-start gap-2 p-3 rounded-2xl text-xs">
              <Sparkles size={16} className="ui-accent-text shrink-0 mt-0.5" />
              <div>
                <span className="font-bold ui-accent-text">{L.aiHook(selectedLanguage.toUpperCase())}</span>
                <span className="text-slate-700 dark:text-slate-300">{lead.ai_hook}</span>
              </div>
            </div>
          )}

          {/* Pitch Angle & Regenerate */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                {L.pitchLabel}
              </span>
              <select
                value={pitchFocus}
                onChange={(e) => setPitchFocus(e.target.value)}
                className="px-3 h-8 text-base sm:text-xs font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none cursor-pointer max-w-[280px] truncate"
              >
                {getPitchOptions().map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleRegenerateWithAi}
              disabled={regenerating}
              className="ui-btn-secondary px-3.5 h-8 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={13} className={regenerating ? 'animate-spin shrink-0' : 'shrink-0'} />
              <span>{L.regenBtn(selectedLanguage.toUpperCase())}</span>
            </button>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {L.subjectLabel}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={L.subjectPh}
              className="w-full px-4 h-10 text-base sm:text-sm font-semibold rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
          </div>

          {/* Body */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {L.bodyLabel}
            </label>
            <textarea
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={L.bodyPh}
              className="w-full p-4 text-base sm:text-xs leading-relaxed rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs resize-y"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving || sending || sendingTest}
              className="px-4 h-10 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              <Save size={14} className="shrink-0" />
              <span>{saving ? L.saving : L.saveDraft}</span>
            </button>

            <button
              type="button"
              onClick={handleSendTestEmail}
              disabled={saving || sending || sendingTest}
              className="ui-btn-secondary px-4 h-10 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
              title={L.sendTestTitle}
            >
              <Mail size={14} className="ui-accent-text shrink-0" />
              <span>{sendingTest ? L.sendingTest : L.sendTestBtn}</span>
            </button>

            {lead.phone && (() => {
              let digits = lead.phone.replace(/[^0-9]/g, '');
              if (digits.startsWith('0')) digits = '32' + digits.substring(1);
              else if (!digits.startsWith('32') && digits.length <= 9) digits = '32' + digits;
              if (digits.length < 10) return null;
              const msg = buildWhatsAppMessage(selectedLanguage, lead.company_name, lead.city);
              const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
              return (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 h-10 rounded-full border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  title={L.waTitle}
                >
                  <MessageCircle size={14} className="shrink-0" />
                  <span>{L.waBtn}</span>
                </a>
              );
            })()}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={sending}
              className="px-5 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L.close}
            </button>
            <button
              type="button"
              onClick={handleSendEmail}
              disabled={sending}
              className="ui-btn-primary px-6 h-10 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {lead.status === 'sent' ? <RotateCcw size={15} className="shrink-0" /> : <Send size={15} className="shrink-0" />}
              <span>{sending ? L.sending : lead.status === 'sent' ? L.resendBtn : L.approveSendBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
