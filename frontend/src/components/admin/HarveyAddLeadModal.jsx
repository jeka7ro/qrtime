import React, { useState, useEffect } from 'react';
import { X, Plus, AlertCircle, Loader2 } from 'lucide-react';
import { getApiUrl, getAuthHeaders } from '../../utils/apiUrl';
import { useTranslation } from '../../utils/i18n';

const H_ADD = {
  fr: {
    nameRequired: 'Le nom de l’entreprise est obligatoire.',
    addErr: 'Erreur lors de l’ajout de l’entreprise.',
    title: 'Ajouter un lead manuellement au pipeline',
    subtitle: 'Saisissez les coordonnées de l’entreprise pour générer automatiquement le pitch',
    close: 'Fermer',
    vatLabel: 'Numéro TVA / BCE (Optionnel)',
    vatPh: 'Ex : BE 0123.456.789',
    companyLabel: 'Nom de l’entreprise *',
    companyPh: 'Ex : Brasserie Bruxelles SRL',
    cityLabel: 'Ville',
    cityPh: 'Bruxelles',
    industryLabel: 'Secteur / Niche',
    indHoreca: 'Restaurants / HORECA',
    indHotels: 'Hôtels & Hébergement',
    indCleaning: 'Entreprises de Nettoyage',
    indMedical: 'Cliniques & Cabinets',
    indConstruction: 'Construction & Installations',
    indLogistics: 'Logistique & Entrepôts',
    indGeneral: 'Général / Services',
    emailLabel: 'Adresse e-mail de contact',
    emailPh: 'contact@entreprise.be',
    phoneLabel: 'Numéro de téléphone',
    phonePh: '+32 4xx xx xx xx',
    websiteLabel: 'Site web',
    websitePh: 'https://entreprise.be',
    cancel: 'Annuler',
    submit: 'Ajouter & Générer le pitch'
  },
  nl: {
    nameRequired: 'De bedrijfsnaam is verplicht.',
    addErr: 'Fout bij het toevoegen van het bedrijf.',
    title: 'Lead handmatig toevoegen aan pipeline',
    subtitle: 'Voer de bedrijfsgegevens in voor automatische pitch-generatie',
    close: 'Sluiten',
    vatLabel: 'BTW- / KBO-nummer (Optioneel)',
    vatPh: 'Bijv. BE 0123.456.789',
    companyLabel: 'Bedrijfsnaam *',
    companyPh: 'Bijv. Brasserie Brussel BV',
    cityLabel: 'Stad',
    cityPh: 'Brussel',
    industryLabel: 'Sector / Niche',
    indHoreca: 'Restaurants / HORECA',
    indHotels: 'Hotels & Verblijf',
    indCleaning: 'Schoonmaakbedrijven',
    indMedical: 'Klinieken & Praktijken',
    indConstruction: 'Bouw & Installaties',
    indLogistics: 'Logistiek & Magazijnen',
    indGeneral: 'Algemeen / Diensten',
    emailLabel: 'E-mailadres contactpersoon',
    emailPh: 'contact@entreprise.be',
    phoneLabel: 'Telefoonnummer',
    phonePh: '+32 4xx xx xx xx',
    websiteLabel: 'Website',
    websitePh: 'https://entreprise.be',
    cancel: 'Annuleren',
    submit: 'Toevoegen & Pitch genereren'
  },
  en: {
    nameRequired: 'Company name is required.',
    addErr: 'Error adding company.',
    title: 'Manually Add Lead to Pipeline',
    subtitle: 'Enter company details for automatic pitch generation',
    close: 'Close',
    vatLabel: 'VAT / CBE Number (Optional)',
    vatPh: 'E.g., BE 0123.456.789',
    companyLabel: 'Company Name *',
    companyPh: 'E.g., Brasserie Brussels SRL',
    cityLabel: 'City',
    cityPh: 'Brussels',
    industryLabel: 'Industry / Niche',
    indHoreca: 'Restaurants / HORECA',
    indHotels: 'Hotels & Hospitality',
    indCleaning: 'Cleaning Companies',
    indMedical: 'Clinics & Practices',
    indConstruction: 'Construction & Trades',
    indLogistics: 'Logistics & Warehousing',
    indGeneral: 'General / Services',
    emailLabel: 'Contact Email Address',
    emailPh: 'contact@entreprise.be',
    phoneLabel: 'Phone Number',
    phonePh: '+32 4xx xx xx xx',
    websiteLabel: 'Website',
    websitePh: 'https://entreprise.be',
    cancel: 'Cancel',
    submit: 'Add & Generate Pitch'
  }
};

export default function HarveyAddLeadModal({ isOpen, onClose, onLeadAdded }) {
  const { language } = useTranslation();
  const L = H_ADD[language] || H_ADD.fr;

  const [companyName, setCompanyName] = useState('');
  const [cui, setCui] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [industry, setIndustry] = useState('Restaurante');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setError(L.nameRequired);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          companyName,
          cui,
          city,
          address,
          website,
          email,
          phone,
          contactPerson,
          industry,
          notes
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L.addErr);
      }

      if (onLeadAdded) onLeadAdded(data.lead);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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
            <div className="ui-accent-badge w-10 h-10 rounded-full flex items-center justify-center shrink-0">
              <Plus size={20} />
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="flex items-center gap-2 p-3 text-xs font-semibold text-red-700 bg-red-50 dark:bg-red-950/40 dark:text-red-400 rounded-2xl border border-red-200 dark:border-red-800">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* TVA / BCE */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {L.vatLabel}
            </label>
            <input
              type="text"
              value={cui}
              onChange={(e) => setCui(e.target.value)}
              placeholder={L.vatPh}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
          </div>

          {/* Company Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {L.companyLabel}
            </label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder={L.companyPh}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
          </div>

          {/* City & Industry */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                {L.cityLabel}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={L.cityPh}
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                {L.industryLabel}
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs cursor-pointer"
              >
                <option value="Restaurante">{L.indHoreca}</option>
                <option value="Hoteluri & Pensiuni">{L.indHotels}</option>
                <option value="Firme Curățenie">{L.indCleaning}</option>
                <option value="Clinici Medicale">{L.indMedical}</option>
                <option value="Construcții">{L.indConstruction}</option>
                <option value="Logistică">{L.indLogistics}</option>
                <option value="General">{L.indGeneral}</option>
              </select>
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                {L.emailLabel}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={L.emailPh}
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                {L.phoneLabel}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={L.phonePh}
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          {/* Website */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {L.websiteLabel}
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder={L.websitePh}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L.cancel}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="ui-btn-primary px-6 h-10 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Plus size={16} className="shrink-0" />}
              <span>{L.submit}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
