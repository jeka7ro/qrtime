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
  Clock, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { applyTenantTheme } from '../../utils/theme';

export default function AccountantPortal() {
  const [partner, setPartner] = useState(() => {
    const saved = localStorage.getItem('accountant_partner');
    return saved ? JSON.parse(saved) : null;
  });

  // Date formular înregistrare
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCui, setRegCui] = useState('');
  const [regCity, setRegCity] = useState('');
  const [loadingReg, setLoadingReg] = useState(false);

  // Date clienți
  const [clients, setClients] = useState([]);
  const [stats, setStats] = useState({ totalClients: 0, totalEmployees: 0, totalCommissionEur: 0 });
  const [loadingClients, setLoadingClients] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Modal adăugare firmă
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
        throw new Error(data.message || 'Erreur lors de l’inscription');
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
        throw new Error(data.message || 'Erreur lors de l’association');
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

  const handleExportPayrollCsv = (client, type = 'summary') => {
    const filename = type === 'summary'
      ? `qrtime_paie_centralizator_${client.subdomain || client.id}_${selectedMonth}_${selectedYear}.csv`
      : `qrtime_pointage_detail_${client.subdomain || client.id}_${selectedMonth}_${selectedYear}.csv`;
    const headers = type === 'summary'
      ? ['Entreprise', 'TVA_BCE', 'Collaborateurs_Actifs', 'Periode', 'Sous_Domaine']
      : ['Entreprise', 'Sous_Domaine', 'Periode', 'Statut'];
    const row = type === 'summary'
      ? [client.name, client.cui || '-', client.employee_count || 0, `${selectedMonth}/${selectedYear}`, `${client.subdomain}.qrtime.be`]
      : [client.name, `${client.subdomain}.qrtime.be`, `${selectedMonth}/${selectedYear}`, client.subscription_status || 'ACTIVE'];
    const csvContent = `${headers.join(';')}\n${row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')}\n`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyReferralLink = () => {
    if (!partner?.referral_code) return;
    const link = `${window.location.origin}/?ref=${partner.referral_code}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Dacă nu este conectat un partener, afișăm Landing & Formular de Înrolare
  if (!partner) {
    return (
      <div className="min-h-screen py-12 px-4 sm:px-6" style={{ background: 'var(--ui-canvas-mesh)' }}>
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header Hero */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
              <Sparkles size={14} />
              Programme Partenaires Secrétariats Sociaux &amp; Experts-Comptables (QR Time)
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Éliminez définitivement les feuilles de présence papier de vos clients
            </h1>
            <p className="max-w-2xl mx-auto text-base text-slate-600 dark:text-slate-300">
              Vos clients pointent leurs équipes en 1 seconde sur tablette ou smartphone en conformité avec la jurisprudence CJUE C-55/18, et vous récupérez les exports structurés pour la paie (<strong>SD Worx, Liantis, Securex</strong>).
            </p>
          </div>

          {/* 3 Beneficii Cheie */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="ui-card p-5 rounded-2xl space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <FileSpreadsheet size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Export 1-Click Secrétariat Social</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Téléchargez les prestations brutes et le récapitulatif mensuel avec heures de nuit, dimanches et heures supplémentaires calculées.
              </p>
            </div>

            <div className="ui-card p-5 rounded-2xl space-y-2">
              <div className="ui-accent-badge w-10 h-10 rounded-full flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Conformité Droit Social Belge</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Zéro risque lors des contrôles SPF Emploi / Inspection sociale : chaque arrivée et départ est horodaté et vérifié.
              </p>
            </div>

            <div className="ui-card p-5 rounded-2xl space-y-2">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                <Coins size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">20% Commission Récurrente</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Percevez 20% chaque mois sur l'abonnement actif de chaque entreprise connectée par votre cabinet.
              </p>
            </div>
          </div>

          {/* Formular Înscriere */}
          <div className="ui-card rounded-2xl p-6 sm:p-8 max-w-xl mx-auto">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              Activez votre Compte Partenaire Gratuit
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Sans carte bancaire, sans frais d'activation. Accès immédiat à votre portail d'export paie QR Time.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Nom du Cabinet / Gestionnaire Paie *
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Ex: Fiduciaire Bruxelles SRL ou Claire Vermeulen"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Email Professionnel *
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="contact@fiduciaire.be"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Téléphone Mobile
                  </label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+32 4xx xx xx xx"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    N° TVA / BCE Cabinet (optionnel)
                  </label>
                  <input
                    type="text"
                    value={regCui}
                    onChange={(e) => setRegCui(e.target.value)}
                    placeholder="Ex: BE 0123.456.789"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="Ex: Bruxelles, Anvers, Liège"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loadingReg}
                className="w-full min-h-[44px] py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50 touch-manipulation"
              >
                <span className="whitespace-nowrap">{loadingReg ? 'Activation en cours…' : 'Activer & Ouvrir le Portail'}</span>
                <ArrowRight size={16} className="shrink-0" />
              </button>
            </form>
          </div>

        </div>
      </div>
    );
  }

  // Dashboard-ul activ al Partenerului Contabil
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header Partener */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {partner.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 whitespace-nowrap shrink-0">
                Partenaire Officiel QR Time
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Portail Paie &amp; Secrétariat Social &bull; Code Partenaire: <strong className="text-slate-700 dark:text-slate-200">{partner.referral_code}</strong>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={copyReferralLink}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-full transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLink ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              <span>{copiedLink ? 'Lien copié !' : 'Copier le lien d\'invitation'}</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-full transition-all flex items-center gap-1.5 shadow-sm shadow-emerald-500/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus size={15} />
              <span>Associer une entreprise cliente</span>
            </button>
          </div>
        </div>

        {/* Statistiche rapide */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="ui-card p-5 rounded-2xl flex items-center gap-4">
            <div className="ui-accent-badge w-12 h-12 rounded-full flex items-center justify-center font-bold shrink-0">
              <Building2 size={24} />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Entreprises connectées</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{stats.totalClients}</div>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
              <Users size={24} />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Salariés pointés</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{stats.totalEmployees}</div>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
              <Coins size={24} />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Commission estimée / mois</div>
              <div className="text-2xl font-black text-emerald-600 tabular-nums">{stats.totalCommissionEur.toFixed(2)} €</div>
            </div>
          </div>
        </div>

        {/* Panou Filtrare Lună și Listă Firme */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-700">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileSpreadsheet className="text-emerald-500" size={18} />
                Export Paie &amp; Secrétariat Social par Client
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sélectionnez le mois et téléchargez le récapitulatif pour votre logiciel de paie.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Mois"
                className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
              >
                {Array.from({ length: 12 }, (_, idx) => {
                  const m = idx + 1;
                  const label = new Date(2026, idx, 1).toLocaleDateString(
                    typeof document !== 'undefined' && document.documentElement.lang === 'nl'
                      ? 'nl-BE'
                      : typeof document !== 'undefined' && document.documentElement.lang === 'en'
                      ? 'en-GB'
                      : 'fr-BE',
                    { month: 'long' }
                  );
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
                className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
              >
                {[0, 1].map(offset => {
                  const y = new Date().getFullYear() - offset;
                  return <option key={y} value={y}>{y}</option>;
                })}
              </select>
            </div>
          </div>

          {/* Tabel Clienți */}
          {clients.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Building2 className="mx-auto text-slate-300 dark:text-slate-600" size={40} />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Aucune entreprise cliente associée pour le moment
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Cliquez sur le bouton ci-dessus pour ajouter une entreprise cliente ou partagez votre lien unique de recommandation.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-3">Entreprise</th>
                    <th className="py-3 px-3">N° TVA / BCE</th>
                    <th className="py-3 px-3">Salariés</th>
                    <th className="py-3 px-3">Commission (20%)</th>
                    <th className="py-3 px-3 text-right">Export Paie</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {clients.map((client) => (
                    <tr key={client.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3.5 px-3">
                        <strong className="font-bold text-slate-900 dark:text-white block text-sm">{client.name}</strong>
                        <span className="text-[11px] text-slate-400">{client.subdomain}.qrtime.be</span>
                      </td>
                      <td className="py-3.5 px-3 font-medium text-slate-600 dark:text-slate-300">
                        {client.cui || 'Non spécifié'}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                          {client.employee_count} employés
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-bold text-emerald-600">
                        {client.commission_eur.toFixed(2)} € / mois
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleExportPayrollCsv(client, 'events')}
                            title="Exporter le journal détaillé des pointages"
                            className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Download size={13} />
                            <span>Journal CSV</span>
                          </button>

                          <button
                            onClick={() => handleExportPayrollCsv(client, 'summary')}
                            title="Exporter le récapitulatif mensuel paie"
                            className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <FileSpreadsheet size={13} />
                            <span>Récapitulatif Paie</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Guide Import Secrétariat Social */}
        <div className="p-5 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/40 rounded-2xl text-xs text-emerald-900 dark:text-emerald-300 leading-relaxed space-y-2">
          <div className="font-bold flex items-center gap-2 text-sm text-emerald-800 dark:text-emerald-200">
            <AlertCircle size={16} />
            Comment importer dans votre Secrétariat Social :
          </div>
          <p>
            1. <strong>Pointage Électronique :</strong> Exportez le journal mensuel CSV pour archiver chaque pointage d'entrée et de sortie certifié.
          </p>
          <p>
            2. <strong>Récapitulatif Mensuel Paie :</strong> Les heures prestées, de nuit, de dimanche et les pauses sont calculées automatiquement pour SD Worx, Liantis ou Securex.
          </p>
        </div>

      </div>

      {/* Modal Associer Entreprise Cliente */}
      {isAddModalOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setIsAddModalOpen(false); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Associer une Entreprise Cliente
            </h3>
            <p className="text-xs text-slate-500">
              Saisissez le numéro de TVA / BCE et les coordonnées de l'entreprise cliente.
            </p>

            <form onSubmit={handleAddClientSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">N° TVA / BCE</label>
                <input
                  type="text"
                  value={clientCui}
                  onChange={(e) => setClientCui(e.target.value)}
                  placeholder="Ex: BE 0123.456.789"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nom de l'Entreprise *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: Brasserie Royale SRL"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email Administrateur / Gérant</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="direction@brasserie.be"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:border-emerald-500 dark:text-white"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingClient}
                  className="min-h-[44px] sm:min-h-0 px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 touch-manipulation"
                >
                  {savingClient ? 'Association en cours…' : 'Enregistrer et connecter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
