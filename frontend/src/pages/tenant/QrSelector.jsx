import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { TabletSmartphone, Plus, Edit2, Trash2, MapPin, Search, ChevronLeft, ChevronRight, X, AlertCircle, ExternalLink, Lock, Unlock, Monitor, Smartphone, ScanLine, Copy, CheckCheck, Sparkles, Tv } from 'lucide-react';
import ConfirmModal from '../../components/ConfirmModal';
import IpadGuideModal from '../../components/IpadGuideModal';
import { useTranslation } from '../../utils/i18n';

export default function QrSelector({ tenant, themeColor }) {
  const { t, language } = useTranslation();
  const Q = {
    fr: {
      saveErr: 'Erreur lors de l’enregistrement',
      portalSaved: 'Paramètres du portail enregistrés !',
      loadErr: 'Impossible de charger les données.',
      reqErr: 'Le nom et le site sont obligatoires.',
      genericErr: 'Une erreur est survenue.',
      delErr: 'Impossible de supprimer le Kiosk.',
      copyToast: (name) => `Le lien pour « ${name} » a été copié ! Ouvrez-le sur la tablette ou le Smart TV.`,
      namePh: 'Ex : Tablette Entrée Principale',
      defaultKioskTitle: 'QR Time',
      defaultKioskSub: 'Ouvrez l’appareil photo de votre téléphone et scannez le QR code pour pointer votre entrée ou sortie.',
      guideTitle: 'Guide rapide : Utiliser le Kiosk sur tablette ou TV',
      guideBadge: '3 étapes simples',
      guideDesc: 'L’écran de pointage fonctionne directement dans le navigateur sur iPad, tablette Android ou Smart TV. Les employés scannent le QR code avec leur appareil photo sans installer d’application.',
      guideBtn: 'Guide iPad / Android / TV',
      step1Title: 'Créer le Kiosk',
      step1Desc: 'Cliquez sur « + Ajouter Kiosk », choisissez le site et éventuellement un code PIN de secours.',
      step2Title: 'Ouvrir sur tablette',
      step2Desc: 'Cliquez sur « Copier lien tablette » et ouvrez l’URL dans Safari/Chrome sur la tablette de l’entrée.',
      step3Title: 'Verrouiller l’écran',
      step3Desc: 'Activez l’Accès guidé sur iPad, Pin App sur Android ou la touche F11 sur Smart TV/PC.',
      copyBtnTitle: 'Copier le lien pour l’ouvrir sur tablette ou TV',
      copiedLabel: 'Lien copié !',
      copyLabel: 'Copier lien tablette',
      openBtn: 'Ouvrir',
      recordsUnit: 'enregistrements'
    },
    nl: {
      saveErr: 'Fout bij het opslaan',
      portalSaved: 'Portaalinstellingen opgeslagen!',
      loadErr: 'Kan de gegevens niet laden.',
      reqErr: 'Naam en locatie zijn verplicht.',
      genericErr: 'Er is een fout opgetreden.',
      delErr: 'Kan de Kiosk niet verwijderen.',
      copyToast: (name) => `Link voor “${name}” gekopieerd! Open deze in de browser van de tablet of Smart TV.`,
      namePh: 'Bijv.: Tablet Hoofdingang',
      defaultKioskTitle: 'QR Time',
      defaultKioskSub: 'Open de camera van uw telefoon en scan de QR-code om in of uit te klokken.',
      guideTitle: 'Snelle gids: Kiosk gebruiken op tablet of TV',
      guideBadge: '3 eenvoudige stappen',
      guideDesc: 'Het prikklokscherm werkt rechtstreeks in de browser op elke iPad, Android-tablet of Smart TV. Medewerkers scannen de dynamische QR-code met hun telefooncamera zonder app!',
      guideBtn: 'Gids iPad / Android / TV',
      step1Title: 'Maak de Kiosk aan',
      step1Desc: 'Klik op “+ Kiosk toevoegen”, kies de locatie en optioneel een back-up pincode.',
      step2Title: 'Kopieer naar tablet',
      step2Desc: 'Klik op “Tabletlink kopiëren” en open de link in Safari/Chrome op de tablet bij de ingang.',
      step3Title: 'Vergrendel het scherm',
      step3Desc: 'Schakel Begeleide toegang in op iPad, Pin App op Android of druk op F11 op TV.',
      copyBtnTitle: 'Kopieer de link voor tablet of televisie',
      copiedLabel: 'Link gekopieerd!',
      copyLabel: 'Tabletlink kopiëren',
      openBtn: 'Openen',
      recordsUnit: 'records'
    },
    en: {
      saveErr: 'Error saving settings',
      portalSaved: 'Portal settings saved!',
      loadErr: 'Could not load data.',
      reqErr: 'Name and location are required.',
      genericErr: 'An error occurred.',
      delErr: 'Could not delete kiosk.',
      copyToast: (name) => `Link for “${name}” copied! Open it in your tablet or Smart TV browser.`,
      namePh: 'e.g. Main Entrance Tablet',
      defaultKioskTitle: 'QR Time',
      defaultKioskSub: 'Open your phone camera and scan the QR code to record clock-in or clock-out.',
      guideTitle: 'Quick Guide: Running Kiosk on Tablet or TV',
      guideBadge: '3 Simple Steps',
      guideDesc: 'The attendance screen runs directly in the browser on any iPad, Android tablet, or Smart TV. Employees scan the live QR code with their camera with zero app install.',
      guideBtn: 'iPad / Android / TV Guide',
      step1Title: 'Create Kiosk',
      step1Desc: 'Click “+ Add Kiosk”, choose your location, and optionally set a backup PIN.',
      step2Title: 'Copy to Tablet',
      step2Desc: 'Click “Copy Tablet Link” and open the URL in Safari/Chrome on your entrance tablet.',
      step3Title: 'Lock Screen',
      step3Desc: 'Turn on Guided Access on iPad, App Pinning on Android, or F11 fullscreen on TV/PC.',
      copyBtnTitle: 'Copy link to open on tablet or TV',
      copiedLabel: 'Link copied!',
      copyLabel: 'Copy Tablet Link',
      openBtn: 'Open',
      recordsUnit: 'records'
    }
  }[language] || {
    saveErr: 'Erreur lors de l’enregistrement',
    portalSaved: 'Paramètres du portail enregistrés !',
    loadErr: 'Impossible de charger les données.',
    reqErr: 'Le nom et le site sont obligatoires.',
    genericErr: 'Une erreur est survenue.',
    delErr: 'Impossible de supprimer le Kiosk.',
    copyToast: (name) => `Le lien pour « ${name} » a été copié ! Ouvrez-le sur la tablette ou le Smart TV.`,
    namePh: 'Ex : Tablette Entrée Principale',
    defaultKioskTitle: 'QR Time',
    defaultKioskSub: 'Ouvrez l’appareil photo de votre téléphone et scannez le QR code pour pointer votre entrée ou sortie.',
    guideTitle: 'Guide rapide : Utiliser le Kiosk sur tablette ou TV',
    guideBadge: '3 étapes simples',
    guideDesc: 'L’écran de pointage fonctionne directement dans le navigateur sur iPad, tablette Android ou Smart TV. Les employés scannent le QR code avec leur appareil photo sans installer d’application.',
    guideBtn: 'Guide iPad / Android / TV',
    step1Title: 'Créer le Kiosk',
    step1Desc: 'Cliquez sur « + Ajouter Kiosk », choisissez le site et éventuellement un code PIN de secours.',
    step2Title: 'Ouvrir sur tablette',
    step2Desc: 'Cliquez sur « Copier lien tablette » et ouvrez l’URL dans Safari/Chrome sur la tablette de l’entrée.',
    step3Title: 'Verrouiller l’écran',
    step3Desc: 'Activez l’Accès guidé sur iPad, Pin App sur Android ou la touche F11 sur Smart TV/PC.',
    copyBtnTitle: 'Copier le lien pour l’ouvrir sur tablette ou TV',
    copiedLabel: 'Lien copié !',
    copyLabel: 'Copier lien tablette',
    openBtn: 'Ouvrir',
    recordsUnit: 'enregistrements'
  };
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [kiosks, setKiosks] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [showIpadGuide, setShowIpadGuide] = useState(false);
  const [copiedKioskId, setCopiedKioskId] = useState(null);
  const [copyToast, setCopyToast] = useState(null);

  // Table State
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Form State
  const [formData, setFormData] = useState({ name: '', location_id: '', kiosk_pin: '', kiosk_show_photo: true, kiosk_orientation: 'horizontal' });
  const [formError, setFormError] = useState(null);

  // Portal Settings State
  const [portalSettings, setPortalSettings] = useState({
    portal_bg_image_url: tenant?.portal_bg_image_url || '',
    portal_bg_color: tenant?.portal_bg_color || '#000000'
  });
  const [savingPortal, setSavingPortal] = useState(false);
  const [portalMsg, setPortalMsg] = useState(null);

  useEffect(() => {
    fetchData();
  }, [tenant.id]);

  useEffect(() => {
    if (searchParams.get('action') === 'new' || searchParams.get('new') === 'true') {
      setShowAddForm(true);
      setEditingId(null);
      setFormData({ name: '', location_id: '', kiosk_pin: '', kiosk_show_photo: true, kiosk_orientation: 'horizontal' });
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('action');
      newParams.delete('new');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, location.search]);

  const savePortalSettings = async () => {
    setSavingPortal(true);
    setPortalMsg(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/portal-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(portalSettings)
      });
      if (!res.ok) throw new Error(t('saveError') || Q.saveErr);
      setPortalMsg({ type: 'success', text: t('portalSettingsSaved') || Q.portalSaved });
      setTimeout(() => setPortalMsg(null), 3000);
    } catch (err) {
      setPortalMsg({ type: 'error', text: err.message });
    }
    setSavingPortal(false);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;

      const [kRes, lRes] = await Promise.all([
        fetch(`${apiUrl}/api/tenants/${tenant.id}/kiosks`, { cache: 'no-store' }),
        fetch(`${apiUrl}/api/tenants/${tenant.id}/locations`, { cache: 'no-store' })
      ]);

      if (!kRes.ok || !lRes.ok) throw new Error(t('dataLoadError') || Q.loadErr);

      setKiosks(await kRes.json());
      setLocations(await lRes.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredKiosks = useMemo(() => {
    return kiosks.filter(k =>
      k.name.toLowerCase().includes(search.toLowerCase()) ||
      (k.location_name && k.location_name.toLowerCase().includes(search.toLowerCase()))
    );
  }, [kiosks, search]);

  const total = filteredKiosks.length;
  const totalPages = rowsPerPage === 9999 ? 1 : Math.ceil(total / rowsPerPage);
  const currentData = rowsPerPage === 9999 ? filteredKiosks : filteredKiosks.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  // Reset page if search changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name || !formData.location_id) {
      setFormError(t('nameAndLocationRequired') || Q.reqErr);
      return;
    }

    try {
      const url = editingId
        ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/kiosks/${editingId}`
        : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/kiosks`;

      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || t('genericError') || Q.genericErr);
      }

      await fetchData();
      setShowAddForm(false);
      setEditingId(null);
      setFormData({ name: '', location_id: '', kiosk_pin: '', kiosk_show_photo: true, kiosk_orientation: 'horizontal' });
    } catch (err) {
      setFormError(err.message);
    }
  };

  const confirmDelete = async () => {
    if(!deleteConfirmId) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/kiosks/${deleteConfirmId}`, {
        method: 'DELETE',
        cache: 'no-store'
      });
      if (!res.ok) throw new Error(t('deleteError') || Q.delErr);
      await fetchData();
      setDeleteConfirmId(null);
    } catch (err) {
      console.error(err.message);
    }
  };

  const openKiosk = (kioskId, mode = null) => {
    let url = `/kiosk/${tenant.id}/${kioskId}`;
    if (mode) url += `?mode=${mode}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const copyKioskLink = (kiosk) => {
    let url = `${window.location.origin}/kiosk/${tenant.id}/${kiosk.id}`;
    if (kiosk.qr_mode && kiosk.qr_mode !== 'DYNAMIC') {
      url += `?mode=${kiosk.qr_mode.toLowerCase()}`;
    }
    navigator.clipboard.writeText(url);
    setCopiedKioskId(kiosk.id);
    setCopyToast(Q.copyToast(kiosk.name));
    setTimeout(() => setCopiedKioskId(null), 2500);
    setTimeout(() => setCopyToast(null), 4500);
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><div className="animate-spin rounded-lg h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="w-full space-y-6 relative">
      {/* Toast Notificare Copiere Link */}
      {copyToast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white text-xs font-bold px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-top-4 fade-in duration-200 border border-emerald-400/40">
          <CheckCheck size={18} className="shrink-0" />
          <span className="whitespace-nowrap shrink-0">{copyToast}</span>
        </div>
      )}

      {/* Setări Portal Angajați */}
      <div className="ui-card p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
              <Smartphone className="ui-accent-text" size={24} /> {t('digitalBadgeSettings')}
            </h2>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
              {t('digitalBadgeDesc')}
            </p>
          </div>
          <button
            type="button"
            onClick={savePortalSettings}
            disabled={savingPortal}
            className="ui-btn-primary px-5 h-10 text-sm font-bold disabled:opacity-50"
          >
            {savingPortal ? t('savingSettings') : t('saveSettingsBtn')}
          </button>
        </div>

        {portalMsg && (
          <div className={`p-4 rounded-lg mb-6 flex items-start gap-3 ${portalMsg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <p className="font-medium text-sm">{portalMsg.text}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('portalBgImageLabel')}</label>
            <input 
              type="url"
              value={portalSettings.portal_bg_image_url}
              onChange={e => setPortalSettings({...portalSettings, portal_bg_image_url: e.target.value})}
              placeholder="https://example.be/background.jpg"
              className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium text-slate-700 dark:text-slate-300"
            />
            <p className="text-xs text-slate-400 mt-2 ml-2">{t('leaveEmptyForColor')}</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('screenBgColorLabel')}</label>
            <div className="flex items-center gap-2">
              <input 
                type="color"
                value={portalSettings.portal_bg_color || '#000000'}
                onChange={e => setPortalSettings({...portalSettings, portal_bg_color: e.target.value})}
                className="w-12 h-12 rounded-full cursor-pointer border-0"
                style={{ 
                  border: `2px solid ${portalSettings.portal_bg_color || '#000000'}`, 
                  backgroundColor: 'white', 
                  padding: '3px' 
                }}
              />
              <button 
                onClick={() => setPortalSettings({...portalSettings, portal_bg_color: '#000000'})}
                className="text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-full"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      <hr className="border-slate-200 dark:border-slate-800 my-8" />

      {/* Controls Kiosk */}
      <div className="flex items-center justify-end gap-2.5 flex-wrap mb-6">
        <button
          type="button"
          onClick={() => setShowIpadGuide(true)}
          className="px-4 h-10 text-sm ui-btn-secondary font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <TabletSmartphone size={18} className="ui-accent-text shrink-0" />
          <span>{t('ipadGuideBtn')}</span>
        </button>

        {!showAddForm && (
          <button
            type="button"
            onClick={() => { setShowAddForm(true); setFormData({ name: '', location_id: '', kiosk_pin: '', kiosk_show_photo: true, kiosk_orientation: 'horizontal', kiosk_timer_color: '', kiosk_timer_bg_color: '', kiosk_title: 'Pointage Digital', kiosk_subtitle: 'Ouvrez l’appareil photo de votre téléphone et scannez le QR code pour enregistrer votre arrivée ou départ.', kiosk_bg_color: '', kiosk_logo_bg: '', kiosk_show_logo_bg: true, kiosk_show_timer_bg: true, kiosk_logo_size: 1, kiosk_logo_position: 'top-left' }); }}
            className="ui-btn-primary px-4 h-10 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus size={18} className="shrink-0" />
            {t('addKioskBtn')}
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="text-sm font-bold text-red-800">{t('error') || 'Erreur'}</h3>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Formular Adăugare/Editare */}
      {showAddForm && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mb-8">
          <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">{editingId ? t('editKioskModalTitle') : t('newKioskModalTitle')}</h2>
            <button
              onClick={() => { setShowAddForm(false); setEditingId(null); setFormError(null); }}
              className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <div className="p-6">
            {formError && <div className="mb-4 text-sm text-red-600 font-bold bg-red-50 p-3 rounded-lg border border-red-100">{formError}</div>}

            {locations.length === 0 ? (
              <div className="text-center p-6 bg-orange-50 border border-orange-200 rounded-lg">
                <AlertCircle className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <h3 className="font-bold text-orange-800 mb-1">{t('noLocationsAlert')}</h3>
                <p className="text-sm text-orange-700">{t('noLocationsAlertDesc')}</p>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-4 max-w-2xl">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('kioskNameLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder={Q.namePh}
                    className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-shadow font-medium text-base sm:text-sm text-slate-700 dark:text-slate-200"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('kioskLocationLabel')}</label>
                  <select
                    required
                    className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium text-slate-700 dark:text-slate-200 appearance-none"
                    value={formData.location_id}
                    onChange={e => setFormData({ ...formData, location_id: e.target.value })}
                  >
                    <option value="">{t('selectLocationOption')}</option>
                    {locations.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name} {loc.address ? `(${loc.address})` : ''}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('kioskTitleLabel')}</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium text-slate-700 dark:text-slate-200"
                      value={formData.kiosk_title || Q.defaultKioskTitle}
                      onChange={e => setFormData({ ...formData, kiosk_title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('kioskSubtitleLabel')}</label>
                    <textarea
                      rows="2"
                      className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-shadow font-medium text-slate-700 dark:text-slate-200 text-base sm:text-sm"
                      value={formData.kiosk_subtitle || Q.defaultKioskSub}
                      onChange={e => setFormData({ ...formData, kiosk_subtitle: e.target.value })}
                    ></textarea>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('kioskPinLabel')}</label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder={t('kioskPinPlaceholder') || 'Ex: 1234'}
                      className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium text-slate-700 dark:text-slate-200"
                      value={formData.kiosk_pin || ''}
                      onChange={e => setFormData({ ...formData, kiosk_pin: e.target.value.replace(/[^0-9]/g, '') })}
                    />
                  </div>
                  <div className="flex items-center pt-8">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={formData.kiosk_show_photo}
                        onChange={e => setFormData({ ...formData, kiosk_show_photo: e.target.checked })}
                      />
                      <div
                        className={`w-11 h-6 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-lg after:h-5 after:w-5 after:transition-all ${!formData.kiosk_show_photo ? 'bg-slate-200 dark:bg-slate-700' : ''}`}
                        style={formData.kiosk_show_photo ? { backgroundColor: 'var(--tenant-accent)' } : undefined}
                      ></div>
                      <span className="ml-3 text-sm font-bold text-slate-700 dark:text-slate-300">{t('showPhotosOnKiosk')}</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('orientationLabel')}</label>
                    <select
                      className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none transition-all font-medium text-slate-700 dark:text-slate-200 appearance-none"
                      value={formData.kiosk_orientation}
                      onChange={e => setFormData({ ...formData, kiosk_orientation: e.target.value })}
                    >
                      <option value="horizontal">{t('horizontalLandscape')}</option>
                      <option value="vertical">{t('verticalPortrait')}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('timerColorLabel')}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData.kiosk_timer_color || '#3b82f6'}
                        onChange={e => setFormData({ ...formData, kiosk_timer_color: e.target.value })}
                        className="w-12 h-12 rounded-full cursor-pointer border-0 bg-transparent"
                        style={{ 
                          border: `2px solid ${formData.kiosk_timer_color || '#3b82f6'}`, 
                          backgroundColor: 'white', 
                          padding: '3px' 
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, kiosk_timer_color: '' })}
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-500"
                      >{t('reset') || 'Reset'}</button>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('timerBgColorLabel')}</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={formData.kiosk_show_timer_bg !== false}
                          onChange={e => setFormData({ ...formData, kiosk_show_timer_bg: e.target.checked })}
                        />
                        <div
                          className={`w-9 h-5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-lg after:h-4 after:w-4 after:transition-all ${formData.kiosk_show_timer_bg === false ? 'bg-slate-200 dark:bg-slate-700' : ''}`}
                          style={formData.kiosk_show_timer_bg !== false ? { backgroundColor: 'var(--tenant-accent)' } : undefined}
                        ></div>
                      </label>
                    </div>
                    {formData.kiosk_show_timer_bg !== false && (
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.kiosk_timer_bg_color || '#000000'}
                          onChange={e => setFormData({ ...formData, kiosk_timer_bg_color: e.target.value })}
                          className="w-12 h-12 rounded-full cursor-pointer border-0 bg-transparent"
                          style={{ 
                            border: `2px solid ${formData.kiosk_timer_bg_color || '#000000'}`, 
                            backgroundColor: 'white', 
                            padding: '3px' 
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, kiosk_timer_bg_color: '' })}
                          className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-500"
                        >{t('reset') || 'Reset'}</button>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('screenBgColorLabel')}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData.kiosk_bg_color || '#020617'}
                        onChange={e => setFormData({ ...formData, kiosk_bg_color: e.target.value })}
                        className="w-12 h-12 rounded-full cursor-pointer border-0 bg-transparent"
                        style={{ 
                          border: `2px solid ${formData.kiosk_bg_color || '#020617'}`, 
                          backgroundColor: 'white', 
                          padding: '3px' 
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, kiosk_bg_color: '' })}
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-500"
                      >{t('reset') || 'Reset'}</button>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('logoBgColorLabel')}</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={formData.kiosk_show_logo_bg !== false}
                          onChange={e => setFormData({ ...formData, kiosk_show_logo_bg: e.target.checked })}
                        />
                        <div
                          className={`w-9 h-5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-lg after:h-4 after:w-4 after:transition-all ${formData.kiosk_show_logo_bg === false ? 'bg-slate-200 dark:bg-slate-700' : ''}`}
                          style={formData.kiosk_show_logo_bg !== false ? { backgroundColor: 'var(--tenant-accent)' } : undefined}
                        ></div>
                      </label>
                    </div>
                    {formData.kiosk_show_logo_bg !== false && (
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.kiosk_logo_bg || '#0f172a'}
                          onChange={e => setFormData({ ...formData, kiosk_logo_bg: e.target.value })}
                          className="w-12 h-12 rounded-full cursor-pointer border-0 bg-transparent"
                          style={{ 
                            border: `2px solid ${formData.kiosk_logo_bg || '#0f172a'}`, 
                            backgroundColor: 'white', 
                            padding: '3px' 
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, kiosk_logo_bg: '' })}
                          className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-500"
                        >{t('reset') || 'Reset'}</button>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('logoSizeLabel')} ({formData.kiosk_logo_size || 1})</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        step="1"
                        value={formData.kiosk_logo_size || 1}
                        onChange={e => setFormData({ ...formData, kiosk_logo_size: parseInt(e.target.value) })}
                        className="w-full accent-primary-600 cursor-pointer"
                        style={{ accentColor: themeColor }}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('logoPositionLabel')}</label>
                    <div className="flex flex-col gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                          <span>{t('leftPos')}</span>
                          <span>{t('horizontalPos')}: {formData.kiosk_logo_x ?? 5}%</span>
                          <span>{t('rightPos')}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="1"
                          value={formData.kiosk_logo_x ?? 5}
                          onChange={e => setFormData({ ...formData, kiosk_logo_x: parseInt(e.target.value) })}
                          className="w-full cursor-pointer"
                          style={{ accentColor: themeColor }}
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                          <span>{t('topPos')}</span>
                          <span>{t('verticalPos')}: {formData.kiosk_logo_y ?? 5}%</span>
                          <span>{t('bottomPos')}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="1"
                          value={formData.kiosk_logo_y ?? 5}
                          onChange={e => setFormData({ ...formData, kiosk_logo_y: parseInt(e.target.value) })}
                          className="w-full cursor-pointer"
                          style={{ accentColor: themeColor }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => { setShowAddForm(false); setEditingId(null); setFormError(null); }}
                    className="px-5 h-10 text-sm flex items-center justify-center rounded-full font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="ui-btn-primary px-5 h-10 text-sm flex items-center justify-center font-bold"
                  >
                    {editingId ? t('saveChangesBtn') : t('addKioskBtn')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Tabel Kiosk-uri */}
      {!showAddForm && (
        <>
          {/* Ghid Rapid Configurare Kiosk pe Tabletă */}
          <div className="mb-6 ui-card p-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--ui-separator)]">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl ui-accent-solid flex items-center justify-center shrink-0">
                  <TabletSmartphone size={22} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      {Q.guideTitle}
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider ui-accent-badge px-2.5 py-0.5 rounded-full font-black whitespace-nowrap shrink-0">
                      {Q.guideBadge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {Q.guideDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start lg:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => setShowIpadGuide(true)}
                  className="ui-btn-primary px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <TabletSmartphone size={14} />
                  <span>{Q.guideBtn}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
              <div className="ui-inset-card p-3.5 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full ui-accent-solid font-black text-xs flex items-center justify-center shrink-0">1</span>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">{Q.step1Title}</div>
                  <p className="text-slate-500 dark:text-slate-400">{Q.step1Desc}</p>
                </div>
              </div>

              <div className="ui-inset-card p-3.5 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full ui-accent-solid font-black text-xs flex items-center justify-center shrink-0">2</span>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">{Q.step2Title}</div>
                  <p className="text-slate-500 dark:text-slate-400">{Q.step2Desc}</p>
                </div>
              </div>

              <div className="ui-inset-card p-3.5 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full ui-accent-solid font-black text-xs flex items-center justify-center shrink-0">3</span>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">{Q.step3Title}</div>
                  <p className="text-slate-500 dark:text-slate-400">{Q.step3Desc}</p>
                </div>
              </div>
            </div>
          </div>

          {/* SEARCH BAR */}
          <div className="mb-4">
            <div style={{ position: 'relative' }} className="w-full max-w-sm">
              <Search className="w-4 h-4 text-slate-400" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }} />
              <input
                className="w-full h-12 pl-12 pr-6 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white shadow-sm outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] transition-colors text-base sm:text-sm font-medium rounded-full"
                placeholder={t('searchKioskPlaceholder')}
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
              {search && (
                <div className="ui-accent-solid rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}>
                  {filteredKiosks.length} / {total}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="p-4 border-b border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/50 rounded-t-2xl">
              <div className="font-bold text-slate-700 dark:text-slate-300">
                {t('total') || 'Total'}: {total} {t('recordsUnit') || Q.recordsUnit}
              </div>
            </div>

            <div className="overflow-x-auto min-h-[300px]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-700">
                    <th style={{ width: 50, textAlign: 'center' }} className="py-3 font-bold text-xs tracking-wider text-slate-500 dark:text-slate-400">Nr.</th>
                    <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Kiosk</th>
                    <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('colAssignedLocation')}</th>
                    <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('colSettings')}</th>
                    <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">{t('colActionsHeader')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {currentData.length > 0 ? (
                    currentData.map((kiosk, index) => (
                      <tr key={kiosk.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                        <td className="text-center text-slate-500 dark:text-slate-400 text-[13px]">
                          {(page - 1) * rowsPerPage + index + 1}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <TabletSmartphone size={16} className="text-primary-500" />
                            {kiosk.name}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-300">
                          {kiosk.location_name ? (
                            <span className="flex items-center gap-1">
                              <MapPin size={14} className="opacity-70" /> {kiosk.location_name}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">{t('locationDeleted')}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-3">
                            {kiosk.kiosk_pin ? (
                              <Lock size={16} className="text-amber-500" title={t('pinActive')} />
                            ) : (
                              <Unlock size={16} className="text-green-500" title={t('noPin')} />
                            )}
                            {kiosk.kiosk_orientation === 'vertical' ? (
                              <Smartphone size={16} className="text-slate-500 dark:text-slate-400" title={t('orientationPortrait')} />
                            ) : (
                              <Monitor size={16} className="text-slate-500 dark:text-slate-400" title={t('orientationLandscape')} />
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Buton Copiază Link Tabletă */}
                            <button
                              type="button"
                              onClick={() => copyKioskLink(kiosk)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 border shadow-xs cursor-pointer ${
                                copiedKioskId === kiosk.id
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-primary-500 hover:text-primary-600'
                              }`}
                              title={Q.copyBtnTitle}
                            >
                              {copiedKioskId === kiosk.id ? (
                                <>
                                  <CheckCheck size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                                  <span className="whitespace-nowrap shrink-0">{Q.copiedLabel}</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={14} className="text-slate-400 shrink-0" />
                                  <span className="whitespace-nowrap shrink-0">{Q.copyLabel}</span>
                                </>
                              )}
                            </button>

                            {kiosk.qr_mode === 'HYBRID' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openKiosk(kiosk.id, 'kiosk')}
                                  aria-label={t('openDynamicQr')}
                                  className="p-2 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:ui-accent-text rounded-full transition-all shrink-0 cursor-pointer"
                                  title={t('openDynamicQr')}
                                >
                                  <TabletSmartphone size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openKiosk(kiosk.id, 'scanner')}
                                  aria-label={t('openHardwareScanner')}
                                  className="p-2 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 rounded-full transition-all shrink-0 cursor-pointer"
                                  title={t('openHardwareScanner')}
                                >
                                  <ScanLine size={16} />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openKiosk(kiosk.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full ui-btn-secondary ui-accent-text whitespace-nowrap shrink-0 cursor-pointer"
                                title={kiosk.qr_mode === 'HARDWARE' ? t('openScanner') : t('openKioskScreen')}
                              >
                                {kiosk.qr_mode === 'HARDWARE' ? <ScanLine size={14} className="shrink-0" /> : <ExternalLink size={14} className="shrink-0" />}
                                <span className="whitespace-nowrap shrink-0">{Q.openBtn}</span>
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setEditingId(kiosk.id);
                                setFormData({
                                  name: kiosk.name,
                                  location_id: kiosk.location_id,
                                  kiosk_pin: kiosk.kiosk_pin || '',
                                  kiosk_show_photo: kiosk.kiosk_show_photo,
                                  kiosk_orientation: kiosk.kiosk_orientation || 'horizontal',
                                  kiosk_timer_color: kiosk.kiosk_timer_color || '',
                                  kiosk_timer_bg_color: kiosk.kiosk_timer_bg_color || '',
                                  kiosk_title: kiosk.kiosk_title || Q.defaultKioskTitle,
                                  kiosk_subtitle: kiosk.kiosk_subtitle || Q.defaultKioskSub,
                                  kiosk_bg_color: kiosk.kiosk_bg_color || '',
                                  kiosk_logo_bg: kiosk.kiosk_logo_bg || '',
                                  kiosk_show_logo_bg: kiosk.kiosk_show_logo_bg !== false,
                                  kiosk_show_timer_bg: kiosk.kiosk_show_timer_bg !== false,
                                  kiosk_logo_size: kiosk.kiosk_logo_size || 1,
                                  kiosk_logo_position: kiosk.kiosk_logo_position || 'top-left',
                                  kiosk_logo_x: kiosk.kiosk_logo_x ?? 5,
                                  kiosk_logo_y: kiosk.kiosk_logo_y ?? 5
                                });
                                setShowAddForm(true);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="p-2 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:text-primary-600 hover:bg-primary-50 hover:border-primary-200 rounded-full transition-all"
                              title={t('edit')}
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(kiosk.id)}
                              className="p-2 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-full transition-all"
                              title={t('delete')}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-12 text-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/20">
                        <TabletSmartphone className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
                        <p className="font-medium">{t('noKiosksFound')}</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* FOOTER PAGINARE */}
            <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-b-xl">
              <div className="flex flex-wrap items-center justify-between sm:justify-start w-full sm:w-auto gap-3 sm:gap-4">
                <span className="whitespace-nowrap text-[13px] text-slate-500 dark:text-slate-400 font-bold">
                  {t('show')}&nbsp;
                  <select value={rowsPerPage} onChange={e => { setRowsPerPage(Number(e.target.value)); setPage(1); }} className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-full px-2 py-0.5 text-base sm:text-[13px] outline-none dark:text-white">
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={9999}>{t('allOption')}</option>
                  </select>
                </span>
                <span className="whitespace-nowrap text-[13px] text-slate-500 dark:text-slate-400">{t('totalRecords')}: <strong className="text-slate-800 dark:text-white">{total}</strong></span>
              </div>
              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2">
                <span className="whitespace-nowrap text-[13px] text-slate-500 dark:text-slate-400 font-bold mr-2">{t('page')} {page} {t('of')} {totalPages || 1}</span>
                <button type="button" aria-label={t('prevPage') || 'Previous page'} className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors shadow-sm cursor-pointer" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}><ChevronLeft size={16} /></button>
                <button type="button" aria-label={t('nextPage') || 'Next page'} className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors shadow-sm cursor-pointer" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}><ChevronRight size={16} /></button>
              </div>
            </div>
          </div>
        </>
      )}

      <ConfirmModal 
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={confirmDelete}
        title={t('deleteKioskConfirmTitle')}
        message={t('deleteKioskConfirmMsg')}
      />

      <IpadGuideModal 
        isOpen={showIpadGuide}
        onClose={() => setShowIpadGuide(false)}
        themeColor={themeColor}
      />
    </div>
  );
}
