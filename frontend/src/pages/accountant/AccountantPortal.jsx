import React, { useState, useEffect } from 'react';
import {
  Building2,
  Download,
  Users,
  FileSpreadsheet,
  Plus,
  Copy,
  Check,
  Coins,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  LogOut,
  X
} from 'lucide-react';
import { applyTenantTheme } from '../../utils/theme';
import { useLanguage } from '../../utils/i18n.jsx';
import LanguageToggle from '../../components/LanguageToggle';

const ACC_COPY = {
  fr: {
    locale: 'fr-BE',
    heroBadge: 'Programme Partenaires Secrétariats Sociaux & Experts-Comptables (QR Time)',
    heroTitle: 'Éliminez définitivement les feuilles de présence papier de vos clients',
    heroSub: 'Vos clients pointent leurs équipes en 1 seconde sur tablette ou smartphone conformément à la jurisprudence CJUE C-55/18, et vous récupérez les exports structurés pour la paie (SD Worx, Liantis, Securex, Partena, Acerta).',
    feat1Title: 'Export 1-Click Secrétariat Social',
    feat1Desc: 'Téléchargez les pointages bruts et le récapitulatif mensuel avec heures régulières, supplémentaires (>38h), de nuit (20h-06h), dimanches/fériés et pauses.',
    feat2Title: 'Conformité Droit Social Belge',
    feat2Desc: 'Zéro risque lors des contrôles SPF Emploi / Inspection sociale : chaque arrivée et départ est horodaté et vérifié avec empreinte SHA-256.',
    feat3Title: '20% Commission Récurrente',
    feat3Desc: 'Percevez 20% chaque mois sur l’abonnement actif de chaque entreprise connectée par votre cabinet.',
    formTitle: 'Activez votre Compte Partenaire Gratuit',
    formSub: 'Sans carte bancaire, sans frais d’activation. Accès immédiat à votre portail d’export paie QR Time.',
    regNameLbl: 'Nom du Cabinet / Gestionnaire Paie *',
    regNamePh: 'Ex : Fiduciaire Bruxelles SRL ou Claire Vermeulen',
    regEmailLbl: 'Email Professionnel *',
    regEmailPh: 'contact@fiduciaire.be',
    regPhoneLbl: 'Téléphone Mobile',
    regVatLbl: 'N° TVA / BCE Cabinet (optionnel)',
    regCityLbl: 'Ville',
    regCityPh: 'Ex : Bruxelles, Anvers, Liège',
    activatingBtn: 'Activation en cours…',
    activateBtn: 'Activer & Ouvrir le Portail',
    officialPartnerBadge: 'Partenaire Officiel QR Time',
    partnerHeaderSub: 'Portail Paie & Secrétariat Social • Code Partenaire :',
    copyInvite: 'Copier le lien d’invitation',
    copiedInvite: 'Lien copié !',
    addClientBtn: 'Associer une entreprise cliente',
    disconnectTitle: 'Déconnexion du portail partenaire',
    kpiClients: 'Entreprises connectées',
    kpiEmployees: 'Salariés pointés',
    kpiCommission: 'Commission estimée / mois',
    exportPanelTitle: 'Export Paie & Secrétariat Social par Client',
    exportPanelSub: 'Sélectionnez le mois et téléchargez les données réelles calculées pour votre secrétariat social.',
    monthAria: 'Mois',
    yearAria: 'Année',
    emptyClientsTitle: 'Aucune entreprise cliente associée pour le moment',
    emptyClientsSub: 'Cliquez sur « Associer une entreprise cliente » pour connecter un dossier via son N° BCE / TVA ou partagez votre lien partenaire.',
    thCompany: 'Entreprise',
    thVat: 'N° TVA / BCE',
    thEmployees: 'Salariés',
    thCommission: 'Commission (20%)',
    thExport: 'Export Paie',
    vatNotSpecified: 'Non spécifié',
    employeesUnit: 'employés',
    perMonth: '/ mois',
    journalCsvBtn: 'Journal CSV',
    journalCsvTitle: 'Exporter le journal détaillé des pointages',
    payrollCsvBtn: 'Récapitulatif Paie',
    payrollCsvTitle: 'Exporter le récapitulatif mensuel paie (heures rég., supp., nuit, dimanches, pauses, NISS, SHA-256)',
    exporting: 'Export…',
    guideTitle: 'Comment importer dans votre Secrétariat Social :',
    guideStep1Title: '1. Journal des pointages (CSV) :',
    guideStep1Desc: 'archive mensuelle des entrées, sorties, pauses et sites au fuseau Europe/Bruxelles avec empreinte SHA-256.',
    guideStep2Title: '2. Récapitulatif Paie BE (SD Worx, Liantis, Securex, Partena, Acerta) :',
    guideStep2Desc: 'heures régulières, heures supplémentaires (>38h/sem.), heures de nuit (20h-06h), dimanches & jours fériés belges, pauses déduites, NISS et statut Dimona.',
    modalTitle: 'Associer une Entreprise Cliente',
    modalSub: 'Saisissez le numéro de TVA / BCE et les coordonnées de l’entreprise cliente.',
    modalVatLbl: 'N° TVA / BCE',
    modalCompanyLbl: 'Nom de l’Entreprise *',
    modalCompanyPh: 'Ex : Brasserie Royale SRL',
    modalEmailLbl: 'Email Administrateur / Gérant',
    modalEmailPh: 'direction@brasserie.be',
    cancelBtn: 'Annuler',
    savingBtn: 'Association en cours…',
    saveClientBtn: 'Enregistrer et connecter',
    errRegister: 'Erreur lors de l’inscription',
    errLink: 'Erreur lors de l’association',
    errExport: 'Impossible de télécharger l’export pour cette entreprise.',
  },
  nl: {
    locale: 'nl-BE',
    heroBadge: 'Partnerprogramma Sociale Secretariaten & Boekhoudkantoren (QR Time)',
    heroTitle: 'Schaf papieren aanwezigheidslijsten definitief af bij uw klanten',
    heroSub: 'Uw klanten klokken in 1 seconde via tablet of smartphone conform HvJ-EU C-55/18, en u downloadt gestructureerde exports voor de loonverwerking (SD Worx, Liantis, Securex, Partena, Acerta).',
    feat1Title: '1-Klik Sociaal Secretariaat Export',
    feat1Desc: 'Download ruwe prikgegevens en het maandoverzicht met normale uren, overuren (>38u), nachturen (20u-06u), zondagen/feestdagen en pauzes.',
    feat2Title: 'Belgische Sociale Compliance',
    feat2Desc: 'Nul risico bij inspecties van FOD WASO / Sociale Inspectie: elke aankomst en vertrek krijgt een tijdstempel met SHA-256 controlehash.',
    feat3Title: '20% Terugkerende Commissie',
    feat3Desc: 'Ontvang maandelijks 20% commissie op elk actief abonnement van een door uw kantoor gekoppeld bedrijf.',
    formTitle: 'Activeer uw Gratis Partneraccount',
    formSub: 'Zonder kredietkaart of activatiekosten. Direct toegang tot uw QR Time loonexportportaal.',
    regNameLbl: 'Naam Kantoor / Dossierbeheerder *',
    regNamePh: 'Bijv: Boekhoudkantoor Antwerpen BV',
    regEmailLbl: 'Professioneel E-mailadres *',
    regEmailPh: 'contact@kantoor.be',
    regPhoneLbl: 'Mobiel Nummer',
    regVatLbl: 'BTW / KBO-nummer Kantoor (optioneel)',
    regCityLbl: 'Stad',
    regCityPh: 'Bijv: Antwerpen, Gent, Brussel',
    activatingBtn: 'Activeren…',
    activateBtn: 'Activeer & Open Portaal',
    officialPartnerBadge: 'Officieel QR Time Partner',
    partnerHeaderSub: 'Loon- & Sociaal Secretariaat Portaal • Partnercode:',
    copyInvite: 'Uitnodigingslink kopiëren',
    copiedInvite: 'Gekopieerd!',
    addClientBtn: 'Klantbedrijf koppelen',
    disconnectTitle: 'Uitloggen uit partnerportaal',
    kpiClients: 'Gekoppelde bedrijven',
    kpiEmployees: 'Actieve werknemers',
    kpiCommission: 'Geschatte commissie / maand',
    exportPanelTitle: 'Loonexport & Sociaal Secretariaat per Klant',
    exportPanelSub: 'Kies de maand en download de berekende uren voor uw sociaal secretariaat.',
    monthAria: 'Maand',
    yearAria: 'Jaar',
    emptyClientsTitle: 'Nog geen klantbedrijf gekoppeld',
    emptyClientsSub: 'Klik op « Klantbedrijf koppelen » om een dossier via KBO/BTW te verbinden of deel uw uitnodigingslink.',
    thCompany: 'Onderneming',
    thVat: 'BTW / KBO',
    thEmployees: 'Werknemers',
    thCommission: 'Commissie (20%)',
    thExport: 'Loonexport',
    vatNotSpecified: 'Niet opgegeven',
    employeesUnit: 'werknemers',
    perMonth: '/ maand',
    journalCsvBtn: 'Dagboek CSV',
    journalCsvTitle: 'Gedetailleerd inklokdagboek exporteren',
    payrollCsvBtn: 'Loonoverzicht CSV',
    payrollCsvTitle: 'Maandelijks loonoverzicht exporteren (normale uren, overuren, nacht, zondag, pauzes, INSZ, SHA-256)',
    exporting: 'Exporteren…',
    guideTitle: 'Importeren in uw Sociaal Secretariaat:',
    guideStep1Title: '1. Prikklokdagboek (CSV):',
    guideStep1Desc: 'maandarchief van in-/uitklokkingen en pauzes in tijdzone Europe/Brussels met SHA-256 hash.',
    guideStep2Title: '2. Belgisch Loonoverzicht (SD Worx, Liantis, Securex, Partena, Acerta):',
    guideStep2Desc: 'normale uren, overuren (>38u/w), nachturen (20u-06u), zondagen & Belgische feestdagen, afgetrokken pauzes, INSZ en Dimona-status.',
    modalTitle: 'Klantbedrijf Koppelen',
    modalSub: 'Vul het BTW/KBO-nummer en de gegevens van de klant in.',
    modalVatLbl: 'BTW / KBO-nummer',
    modalCompanyLbl: 'Bedrijfsnaam *',
    modalCompanyPh: 'Bijv: Bakkerij De Kroon BV',
    modalEmailLbl: 'E-mail Zaakvoerder / HR',
    modalEmailPh: 'directie@bakkerij.be',
    cancelBtn: 'Annuleren',
    savingBtn: 'Koppelen…',
    saveClientBtn: 'Opslaan en koppelen',
    errRegister: 'Fout bij registratie',
    errLink: 'Fout bij koppelen',
    errExport: 'Kan het loonoverzicht voor dit bedrijf niet downloaden.',
  },
  en: {
    locale: 'en-GB',
    heroBadge: 'Social Secretariats & Accounting Partners Program (QR Time)',
    heroTitle: 'Eliminate paper timesheets across all your Belgian clients',
    heroSub: 'Your clients’ teams clock in in 1 second via tablet or smartphone compliant with CJEU C-55/18, while you download payroll-ready exports for SD Worx, Liantis, Securex, Partena, or Acerta.',
    feat1Title: '1-Click Payroll Export',
    feat1Desc: 'Download raw punch logs and monthly payroll summaries with regular hours, weekly overtime (>38h), night hours (20:00–06:00), Sundays/holidays, and breaks.',
    feat2Title: 'Belgian Labor Compliance',
    feat2Desc: 'Audit-ready for Social Inspection (SPF Emploi / FOD WASO): second-accurate timestamps verified with a SHA-256 integrity hash.',
    feat3Title: '20% Recurring Commission',
    feat3Desc: 'Earn 20% recurring monthly revenue share for every active client subscription connected by your practice.',
    formTitle: 'Activate Your Free Partner Account',
    formSub: 'No credit card, no setup fees. Instant access to your QR Time payroll portal.',
    regNameLbl: 'Firm / Payroll Manager Name *',
    regNamePh: 'Ex: Brussels Accounting SRL or Claire Vermeulen',
    regEmailLbl: 'Work Email *',
    regEmailPh: 'contact@firm.be',
    regPhoneLbl: 'Mobile Phone',
    regVatLbl: 'Firm VAT / BCE Number (optional)',
    regCityLbl: 'City',
    regCityPh: 'Ex: Brussels, Antwerp, Liège',
    activatingBtn: 'Activating…',
    activateBtn: 'Activate & Open Portal',
    officialPartnerBadge: 'Official QR Time Partner',
    partnerHeaderSub: 'Payroll & Social Secretariat Portal • Partner Code:',
    copyInvite: 'Copy referral link',
    copiedInvite: 'Link copied!',
    addClientBtn: 'Link client company',
    disconnectTitle: 'Sign out of partner portal',
    kpiClients: 'Connected companies',
    kpiEmployees: 'Active employees',
    kpiCommission: 'Est. monthly commission',
    exportPanelTitle: 'Payroll & Social Secretariat Export per Client',
    exportPanelSub: 'Select the period and download calculated payroll hours ready for import.',
    monthAria: 'Month',
    yearAria: 'Year',
    emptyClientsTitle: 'No client companies linked yet',
    emptyClientsSub: 'Click "Link client company" to connect a client by VAT / BCE number or share your referral link.',
    thCompany: 'Company',
    thVat: 'VAT / BCE No.',
    thEmployees: 'Staff',
    thCommission: 'Commission (20%)',
    thExport: 'Payroll Export',
    vatNotSpecified: 'Not specified',
    employeesUnit: 'employees',
    perMonth: '/ month',
    journalCsvBtn: 'Events CSV',
    journalCsvTitle: 'Export chronological punch log CSV',
    payrollCsvBtn: 'Payroll CSV',
    payrollCsvTitle: 'Export monthly Belgian payroll breakdown (regular, overtime, night, Sundays/holidays, breaks, NISS, SHA-256)',
    exporting: 'Exporting…',
    guideTitle: 'How to import into your Social Secretariat:',
    guideStep1Title: '1. Punch Events Log (CSV):',
    guideStep1Desc: 'monthly chronological archive of clock-ins, clock-outs, and breaks in Europe/Brussels time with SHA-256 hash.',
    guideStep2Title: '2. Belgian Payroll Summary (SD Worx, Liantis, Securex, Partena, Acerta):',
    guideStep2Desc: 'regular hours, overtime (>38h/wk), night hours (20:00–06:00), Sundays & Belgian public holidays, deducted breaks, NISS, and Dimona status.',
    modalTitle: 'Link a Client Company',
    modalSub: 'Enter the client company VAT / BCE number and contact details.',
    modalVatLbl: 'VAT / BCE Number',
    modalCompanyLbl: 'Company Name *',
    modalCompanyPh: 'Ex: Brasserie Royale SRL',
    modalEmailLbl: 'Director / HR Email',
    modalEmailPh: 'direction@company.be',
    cancelBtn: 'Cancel',
    savingBtn: 'Linking…',
    saveClientBtn: 'Save & Link',
    errRegister: 'Registration error',
    errLink: 'Failed to link client company',
    errExport: 'Unable to download payroll export for this company.',
  },
};

export default function AccountantPortal() {
  const { language } = useLanguage();
  const c = ACC_COPY[language] || ACC_COPY.fr;

  const [partner, setPartner] = useState(() => {
    try {
      const saved = localStorage.getItem('accountant_partner');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCui, setRegCui] = useState('');
  const [regCity, setRegCity] = useState('');
  const [loadingReg, setLoadingReg] = useState(false);

  const [clients, setClients] = useState([]);
  const [stats, setStats] = useState({ totalClients: 0, totalEmployees: 0, totalCommissionEur: 0 });
  const [loadingClients, setLoadingClients] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1));
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [exportingKey, setExportingKey] = useState(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [clientCui, setClientCui] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [savingClient, setSavingClient] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');

  useEffect(() => {
    applyTenantTheme('#18181B');
    if (partner?.id) {
      fetchClients(partner.id);
    }
  }, [partner?.id]);

  useEffect(() => {
    if (!isAddModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsAddModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAddModalOpen]);

  const fetchClients = async (partnerId) => {
    setLoadingClients(true);
    try {
      const res = await fetch(`${baseUrl}/api/accountants/${partnerId}/clients`);
      const data = await res.json();
      if (data.success) {
        setClients(data.clients || []);
        setStats(data.stats || { totalClients: 0, totalEmployees: 0, totalCommissionEur: 0 });
      }
    } catch (err) {
      console.error('Erreur fetch clients :', err);
    } finally {
      setLoadingClients(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regName || !regEmail) return;
    setLoadingReg(true);
    setErrorMsg('');

    try {
      const res = await fetch(`${baseUrl}/api/accountants/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          phone: regPhone,
          cui: regCui,
          city: regCity
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || c.errRegister);
      }

      setPartner(data.partner);
      localStorage.setItem('accountant_partner', JSON.stringify(data.partner));
      fetchClients(data.partner.id);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingReg(false);
    }
  };

  const handleAddClientSubmit = async (e) => {
    e.preventDefault();
    if (!clientName && !clientCui) return;
    setSavingClient(true);
    setErrorMsg('');

    try {
      const res = await fetch(`${baseUrl}/api/accountants/${partner.id}/link-client`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cui: clientCui,
          name: clientName,
          email: clientEmail,
          phone: clientPhone
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || c.errLink);
      }

      setIsAddModalOpen(false);
      setClientCui('');
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      fetchClients(partner.id);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSavingClient(false);
    }
  };

  const handleExportPayrollCsv = async (client, type = 'summary') => {
    if (!partner?.id || !client?.id) return;
    const key = `${client.id}-${type}`;
    setExportingKey(key);
    setErrorMsg('');

    try {
      const format = type === 'events' ? 'events' : 'csv';
      const url = `${baseUrl}/api/accountants/${partner.id}/clients/${client.id}/payroll?month=${encodeURIComponent(selectedMonth)}&year=${encodeURIComponent(selectedYear)}&format=${format}`;
      const res = await fetch(url);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || c.errExport);
      }

      const blob = await res.blob();
      const cd = res.headers.get('content-disposition') || '';
      const fnMatch = cd.match(/filename="?([^"]+)"?/i);
      const paddedMonth = String(selectedMonth).padStart(2, '0');
      const fallbackName = type === 'events'
        ? `qrtime_journal_pointages_${client.subdomain || client.id}_${selectedYear}_${paddedMonth}.csv`
        : `qrtime_paie_belgique_${client.subdomain || client.id}_${selectedYear}_${paddedMonth}.csv`;
      const filename = fnMatch ? fnMatch[1] : fallbackName;

      const dlUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = dlUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      URL.revokeObjectURL(dlUrl);
    } catch (err) {
      console.error('Export payroll error:', err);
      setErrorMsg(err.message || c.errExport);
    } finally {
      setExportingKey(null);
    }
  };

  const copyReferralLink = () => {
    if (!partner?.referral_code) return;
    const link = `${window.location.origin}/?ref=${partner.referral_code}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleLogoutPartner = () => {
    localStorage.removeItem('accountant_partner');
    setPartner(null);
    setClients([]);
  };

  if (!partner) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6" style={{ background: 'var(--ui-canvas-mesh)' }}>
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex justify-end">
            <LanguageToggle />
          </div>

          <div className="text-center space-y-4">
            <div className="ui-accent-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold">
              <Sparkles size={14} className="shrink-0" />
              <span>{c.heroBadge}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {c.heroTitle}
            </h1>
            <p className="max-w-2xl mx-auto text-base text-slate-600 dark:text-slate-300">
              {c.heroSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="ui-card p-5 rounded-2xl space-y-2">
              <div className="ui-accent-badge w-10 h-10 rounded-full flex items-center justify-center font-bold">
                <FileSpreadsheet size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">{c.feat1Title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{c.feat1Desc}</p>
            </div>

            <div className="ui-card p-5 rounded-2xl space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">{c.feat2Title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{c.feat2Desc}</p>
            </div>

            <div className="ui-card p-5 rounded-2xl space-y-2">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
                <Coins size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">{c.feat3Title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{c.feat3Desc}</p>
            </div>
          </div>

          <div className="ui-card rounded-2xl p-6 sm:p-8 max-w-xl mx-auto">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{c.formTitle}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">{c.formSub}</p>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {c.regNameLbl}
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={c.regNamePh}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    {c.regEmailLbl}
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={c.regEmailPh}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    {c.regPhoneLbl}
                  </label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+32 4xx xx xx xx"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    {c.regVatLbl}
                  </label>
                  <input
                    type="text"
                    value={regCui}
                    onChange={(e) => setRegCui(e.target.value)}
                    placeholder="Ex: BE 0123.456.789"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    {c.regCityLbl}
                  </label>
                  <input
                    type="text"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder={c.regCityPh}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loadingReg}
                className="ui-btn-primary w-full min-h-[44px] py-3 px-4 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50 touch-manipulation"
              >
                <span className="whitespace-nowrap">{loadingReg ? c.activatingBtn : c.activateBtn}</span>
                <ArrowRight size={16} className="shrink-0" />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6" style={{ background: 'var(--ui-canvas)' }}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="ui-card flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-6 rounded-2xl">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white truncate">
                {partner.name}
              </h1>
              <span className="ui-accent-badge px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0">
                {c.officialPartnerBadge}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {c.partnerHeaderSub} <strong className="text-slate-700 dark:text-slate-200">{partner.referral_code}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <LanguageToggle />

            <button
              type="button"
              onClick={copyReferralLink}
              className="ui-btn-secondary px-4 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLink ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              <span>{copiedLink ? c.copiedInvite : c.copyInvite}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="ui-btn-primary px-5 py-2.5 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus size={15} />
              <span>{c.addClientBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleLogoutPartner}
              title={c.disconnectTitle}
              aria-label={c.disconnectTitle}
              className="p-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg('')} aria-label={c.cancelBtn} className="p-1 cursor-pointer">
              <X size={14} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="ui-card p-5 rounded-2xl flex items-center gap-4">
            <div className="ui-accent-badge w-12 h-12 rounded-full flex items-center justify-center font-bold shrink-0">
              <Building2 size={24} />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{c.kpiClients}</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{stats.totalClients}</div>
            </div>
          </div>

          <div className="ui-card p-5 rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold shrink-0">
              <Users size={24} />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{c.kpiEmployees}</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{stats.totalEmployees}</div>
            </div>
          </div>

          <div className="ui-card p-5 rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold shrink-0">
              <Coins size={24} />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{c.kpiCommission}</div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">{stats.totalCommissionEur.toFixed(2)} €</div>
            </div>
          </div>
        </div>

        <div className="ui-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-700/70">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileSpreadsheet className="ui-accent-text" size={18} />
                <span>{c.exportPanelTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{c.exportPanelSub}</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label={c.monthAria}
                className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
              >
                {Array.from({ length: 12 }, (_, idx) => {
                  const m = idx + 1;
                  const label = new Date(2026, idx, 1).toLocaleDateString(c.locale, { month: 'long' });
                  const formatted = label.charAt(0).toUpperCase() + label.slice(1);
                  return (
                    <option key={m} value={String(m)}>
                      {String(m).padStart(2, '0')} - {formatted}
                    </option>
                  );
                })}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label={c.yearAria}
                className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
              >
                {[0, 1].map(offset => {
                  const y = String(new Date().getFullYear() - offset);
                  return <option key={y} value={y}>{y}</option>;
                })}
              </select>
            </div>
          </div>

          {loadingClients ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">...</div>
          ) : clients.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Building2 className="mx-auto text-slate-300 dark:text-slate-600" size={40} />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{c.emptyClientsTitle}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">{c.emptyClientsSub}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-3">{c.thCompany}</th>
                    <th className="py-3 px-3">{c.thVat}</th>
                    <th className="py-3 px-3">{c.thEmployees}</th>
                    <th className="py-3 px-3">{c.thCommission}</th>
                    <th className="py-3 px-3 text-right">{c.thExport}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {clients.map((client) => {
                    const isEventsBusy = exportingKey === `${client.id}-events`;
                    const isSummaryBusy = exportingKey === `${client.id}-summary`;
                    return (
                      <tr key={client.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-3">
                          <strong className="font-bold text-slate-900 dark:text-white block text-sm">{client.name}</strong>
                          <span className="text-[11px] text-slate-400">{client.subdomain}.qrtime.be</span>
                        </td>
                        <td className="py-3.5 px-3 font-medium text-slate-600 dark:text-slate-300">
                          {client.cui || c.vatNotSpecified}
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 tabular-nums">
                            {client.employee_count} {c.employeesUnit}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                          {client.commission_eur.toFixed(2)} € {c.perMonth}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isEventsBusy || isSummaryBusy}
                              onClick={() => handleExportPayrollCsv(client, 'events')}
                              title={c.journalCsvTitle}
                              className="ui-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                            >
                              <Download size={13} />
                              <span>{isEventsBusy ? c.exporting : c.journalCsvBtn}</span>
                            </button>

                            <button
                              type="button"
                              disabled={isEventsBusy || isSummaryBusy}
                              onClick={() => handleExportPayrollCsv(client, 'summary')}
                              title={c.payrollCsvTitle}
                              className="ui-btn-primary px-3.5 py-1.5 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                            >
                              <FileSpreadsheet size={13} />
                              <span>{isSummaryBusy ? c.exporting : c.payrollCsvBtn}</span>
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
        </div>

        <div className="ui-inset-card p-5 rounded-2xl text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
          <div className="font-bold flex items-center gap-2 text-sm text-slate-900 dark:text-white">
            <AlertCircle size={16} className="ui-accent-text shrink-0" />
            <span>{c.guideTitle}</span>
          </div>
          <p>
            <strong>{c.guideStep1Title}</strong> {c.guideStep1Desc}
          </p>
          <p>
            <strong>{c.guideStep2Title}</strong> {c.guideStep2Desc}
          </p>
        </div>
      </div>

      {isAddModalOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setIsAddModalOpen(false); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{c.modalTitle}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{c.modalSub}</p>
              </div>
              <button
                type="button"
                aria-label={c.cancelBtn}
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddClientSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">{c.modalVatLbl}</label>
                <input
                  type="text"
                  value={clientCui}
                  onChange={(e) => setClientCui(e.target.value)}
                  placeholder="Ex: BE 0123.456.789"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">{c.modalCompanyLbl}</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={c.modalCompanyPh}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">{c.modalEmailLbl}</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder={c.modalEmailPh}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="ui-btn-secondary min-h-[44px] sm:min-h-0 px-4 py-2 cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
                >
                  {c.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={savingClient}
                  className="ui-btn-primary min-h-[44px] sm:min-h-0 px-5 py-2 font-bold cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 touch-manipulation"
                >
                  {savingClient ? c.savingBtn : c.saveClientBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
