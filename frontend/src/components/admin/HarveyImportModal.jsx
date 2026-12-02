import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { getApiUrl, getAuthHeaders } from '../../utils/apiUrl';
import { useTranslation } from '../../utils/i18n';

const H_IMPORT = {
  fr: {
    defaultCity: 'Bruxelles',
    parseError: 'Aucun lead valide n’a pu être extrait. Vérifiez que chaque ligne contient un nom d’entreprise et une adresse e-mail valide.',
    importErr: 'Erreur lors de l’importation des leads',
    serverErr: 'Erreur lors de l’envoi vers le serveur',
    title: 'Import rapide de leads (CSV / Excel)',
    subtitle: 'Ajoutez des centaines d’entreprises depuis un fichier ou un tableau copié depuis Excel.',
    close: 'Fermer',
    tabPaste: 'Coller texte / tableau (Copier-Coller)',
    tabFile: 'Importer un fichier (.CSV / .TXT)',
    pasteLabel: 'Collez les lignes de votre fichier (Format : Entreprise, E-mail, Ville, Téléphone, Secteur)',
    pastePh: 'Exemple :\nBistro Bruxelles, contact@bistrobruxelles.be, Bruxelles, +32470112233, HORECA\nCabinet Comptable Delacroix, office@delacroix.be, Anvers, +3232001122, Secrétariats Sociaux & Comptables',
    filePrompt: 'Sélectionnez un fichier CSV ou texte exporté depuis Excel / Google Sheets',
    detectedCount: (n) => `${n} leads valides détectés prêts à être importés`,
    moreCount: (n) => `+ ${n} leads supplémentaires`,
    footerNote: 'Chaque lead recevra automatiquement un pitch professionnel adapté à son secteur.',
    cancel: 'Annuler',
    importing: 'Importation...',
    importBtn: (n) => `Importer ${n} leads`
  },
  nl: {
    defaultCity: 'Brussel',
    parseError: 'Geen geldige leads gevonden. Zorg dat elke regel een bedrijfsnaam en een geldig e-mailadres bevat.',
    importErr: 'Fout bij het importeren van leads',
    serverErr: 'Fout bij verzenden naar de server',
    title: 'Snelle leadimport (CSV / Excel)',
    subtitle: 'Voeg honderden bedrijven toe vanuit een bestand of een rechtstreeks uit Excel gekopieerde tabel.',
    close: 'Sluiten',
    tabPaste: 'Tekst / tabel plakken (Kopiëren-Plakken)',
    tabFile: 'Bestand uploaden (.CSV / .TXT)',
    pasteLabel: 'Plak de regels uit uw bestand (Formaat: Bedrijf, E-mail, Stad, Telefoon, Sector)',
    pastePh: 'Voorbeeld:\nBistro Brussel, contact@bistrobrussel.be, Brussel, +32470112233, HORECA\nBoekhoudkantoor Peeters, office@peeters.be, Antwerpen, +3232001122, Sociaal Secretariaat',
    filePrompt: 'Selecteer een CSV- of tekstbestand geëxporteerd vanuit Excel / Google Sheets',
    detectedCount: (n) => `${n} geldige leads gedetecteerd klaar voor import`,
    moreCount: (n) => `+ nog ${n} leads`,
    footerNote: 'Elke lead ontvangt automatisch een professionele pitch afgestemd op zijn sector.',
    cancel: 'Annuleren',
    importing: 'Importeren...',
    importBtn: (n) => `${n} leads importeren`
  },
  en: {
    defaultCity: 'Brussels',
    parseError: 'Could not extract valid leads. Ensure each row contains a company name and a valid email address.',
    importErr: 'Error importing leads',
    serverErr: 'Error sending data to server',
    title: 'Quick Lead Import (CSV / Excel)',
    subtitle: 'Add hundreds of companies from a file or table copied directly from Excel.',
    close: 'Close',
    tabPaste: 'Paste Text / Table (Copy-Paste)',
    tabFile: 'Upload File (.CSV / .TXT)',
    pasteLabel: 'Paste rows from your file (Format: Company Name, Email, City, Phone, Industry)',
    pastePh: 'Example:\nBistro Brussels, contact@bistrobruxelles.be, Brussels, +32470112233, HORECA\nAccounting Firm Delacroix, office@delacroix.be, Antwerp, +3232001122, Payroll & Accounting',
    filePrompt: 'Select a CSV or text file exported from Excel / Google Sheets',
    detectedCount: (n) => `${n} valid leads detected ready to import`,
    moreCount: (n) => `+ ${n} more leads`,
    footerNote: 'Each lead will automatically receive a tailored professional pitch for its industry.',
    cancel: 'Cancel',
    importing: 'Importing...',
    importBtn: (n) => `Import ${n} Leads`
  }
};

export default function HarveyImportModal({ isOpen, onClose, onImportSuccess }) {
  const { language } = useTranslation();
  const L = H_IMPORT[language] || H_IMPORT.fr;

  const [tab, setTab] = useState('paste'); // 'paste' | 'file'
  const [pasteText, setPasteText] = useState('');
  const [parsedLeads, setParsedLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parseRawText = (text) => {
    setErrorMsg('');
    if (!text || !text.trim()) {
      setParsedLeads([]);
      return;
    }

    const lines = text.trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return;

    const firstLine = lines[0];
    let sep = ',';
    if (firstLine.includes('\t')) sep = '\t';
    else if (firstLine.includes(';')) sep = ';';

    const leads = [];
    const lowerFirst = firstLine.toLowerCase();
    const hasHeader = lowerFirst.includes('email') ||
                      lowerFirst.includes('nume') ||
                      lowerFirst.includes('nom') ||
                      lowerFirst.includes('naam') ||
                      lowerFirst.includes('company') ||
                      lowerFirst.includes('entreprise') ||
                      lowerFirst.includes('bedrijf') ||
                      lowerFirst.includes('firma');

    const startIdx = hasHeader ? 1 : 0;

    for (let i = startIdx; i < lines.length; i++) {
      const line = lines[i];
      const cols = line.split(sep).map(c => c.replace(/^["']|["']$/g, '').trim());

      let company = '';
      let email = '';
      let city = L.defaultCity;
      let phone = '';
      let industry = 'General';

      const emailColIdx = cols.findIndex(c => c.includes('@') && c.includes('.'));
      if (emailColIdx !== -1) {
        email = cols[emailColIdx].toLowerCase();
        const nonEmailCols = cols.filter((_, idx) => idx !== emailColIdx);
        if (nonEmailCols.length > 0) company = nonEmailCols[0];
        if (nonEmailCols.length > 1) city = nonEmailCols[1];
        if (nonEmailCols.length > 2) phone = nonEmailCols[2];
        if (nonEmailCols.length > 3) industry = nonEmailCols[3];
      } else if (cols.length >= 2) {
        company = cols[0];
        email = cols[1].toLowerCase();
        if (cols[2]) city = cols[2];
        if (cols[3]) phone = cols[3];
        if (cols[4]) industry = cols[4];
      }

      if (company && email && email.includes('@')) {
        leads.push({
          company_name: company,
          email,
          city: city || L.defaultCity,
          phone: phone || '',
          industry: industry || 'General',
          country: 'BE'
        });
      }
    }

    setParsedLeads(leads);
    if (leads.length === 0) {
      setErrorMsg(L.parseError);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setPasteText(content);
        parseRawText(content);
      }
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = async () => {
    if (parsedLeads.length === 0) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/import`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ leads: parsedLeads })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.importErr);
      }

      if (onImportSuccess) {
        onImportSuccess(data);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message || L.serverErr);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] overscroll-contain">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Upload size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight truncate">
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
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 px-6 pt-3 gap-4 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('paste')}
            className={`pb-2.5 text-xs font-bold transition-all border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'paste'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            {L.tabPaste}
          </button>
          <button
            type="button"
            onClick={() => setTab('file')}
            className={`pb-2.5 text-xs font-bold transition-all border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'file'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            {L.tabFile}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm flex-1">
          {tab === 'paste' ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {L.pasteLabel}
              </label>
              <textarea
                value={pasteText}
                onChange={(e) => {
                  setPasteText(e.target.value);
                  parseRawText(e.target.value);
                }}
                placeholder={L.pastePh}
                rows={6}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-base sm:text-xs font-normal focus:outline-none focus:border-emerald-500 dark:text-white"
              />
            </div>
          ) : (
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center bg-slate-50/50 dark:bg-slate-800/30">
              <FileText className="mx-auto text-slate-400 mb-3" size={36} />
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mb-3">
                {L.filePrompt}
              </p>
              <input
                type="file"
                accept=".csv, .txt"
                onChange={handleFileUpload}
                className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
              />
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 rounded-2xl text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Detected Leads Preview */}
          {parsedLeads.length > 0 && (
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 tabular-nums">
                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                  {L.detectedCount(parsedLeads.length)}
                </span>
              </div>
              <div className="max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {parsedLeads.slice(0, 50).map((l, idx) => (
                  <div key={idx} className="p-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="min-w-0 truncate">
                      <strong className="text-slate-800 dark:text-white">{l.company_name}</strong>
                      <span className="text-slate-400 ml-2">({l.city} &bull; {l.industry})</span>
                    </div>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium shrink-0">{l.email}</span>
                  </div>
                ))}
                {parsedLeads.length > 50 && (
                  <div className="p-2 text-center text-xs text-slate-400 tabular-nums">
                    {L.moreCount(parsedLeads.length - 50)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            {L.footerNote}
          </div>
          <div className="flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L.cancel}
            </button>
            <button
              type="button"
              onClick={handleImportSubmit}
              disabled={loading || parsedLeads.length === 0}
              className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              {loading && <Loader2 size={14} className="animate-spin shrink-0" />}
              <span className="whitespace-nowrap">
                {loading ? L.importing : L.importBtn(parsedLeads.length)}
              </span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
