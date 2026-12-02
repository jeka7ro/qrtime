import React, { useState, useEffect } from 'react';
import { X, Settings, Coffee, Smartphone, Check, Loader2, AlertCircle, Image, Upload, Trash2, RotateCcw, Building2, Globe, ExternalLink, Copy, CheckCheck } from 'lucide-react';
import { useTranslation } from '../utils/i18n.jsx';

const APP_DEFAULT_LOGO = '/logo_default_tenant.png';

export default function TenantSettingsModal({ isOpen, onClose, tenant, onUpdateTenant }) {
  const { t, language } = useTranslation();
  const S = {
    fr: {
      errUploadLogo: 'Erreur lors de l’envoi du logo.',
      errUploadBg: 'Erreur lors de l’envoi de l’image d’arrière-plan.',
      errSave: 'Erreur lors de l’enregistrement des paramètres.',
      subdomainTitle: 'Adresse dédiée Portail & Kiosk',
      subdomainDesc: 'Le domaine unique de votre entreprise pour le pointage',
      activeBadge: 'ACTIF',
      copyTitle: 'Copier l’adresse dans le presse-papiers',
      copied: 'Copié !',
      copy: 'Copier',
      open: 'Ouvrir',
      defaultBadge: 'Par défaut (QR Time)',
      officialActive: 'Logo officiel actif',
      officialDesc: 'Votre logo est affiché dans le tableau de bord, sur l’écran kiosk et dans les e-mails.',
      defaultDesc: 'Les nouveaux comptes utilisent le logo de l’application. Vous pouvez importer votre logo à tout moment.',
      logoPlaceholder: 'https://entreprise.be/logo.png ou importez un fichier ci-dessus'
    },
    nl: {
      errUploadLogo: 'Fout bij het uploaden van het logo.',
      errUploadBg: 'Fout bij het uploaden van de achtergrondafbeelding.',
      errSave: 'Fout bij het opslaan van de instellingen.',
      subdomainTitle: 'Speciaal Portaal- & Kioskadres',
      subdomainDesc: 'Het unieke domein van uw bedrijf voor tijdregistratie',
      activeBadge: 'ACTIEF',
      copyTitle: 'Adres kopiëren naar klembord',
      copied: 'Gekopieerd!',
      copy: 'Kopiëren',
      open: 'Openen',
      defaultBadge: 'Standaard (QR Time)',
      officialActive: 'Officieel logo actief',
      officialDesc: 'Uw logo wordt weergegeven in het dashboard, op het kioskbord en in e-mails.',
      defaultDesc: 'Nieuwe accounts gebruiken het applicatielogo. U kunt op elk moment uw officiële bedrijfslogo uploaden.',
      logoPlaceholder: 'https://bedrijf.be/logo.png of upload hierboven een bestand'
    },
    en: {
      errUploadLogo: 'Error uploading logo.',
      errUploadBg: 'Error uploading background image.',
      errSave: 'Error saving settings.',
      subdomainTitle: 'Dedicated Portal & Kiosk URL',
      subdomainDesc: 'Your company’s dedicated time tracking domain',
      activeBadge: 'ACTIVE',
      copyTitle: 'Copy URL to clipboard',
      copied: 'Copied!',
      copy: 'Copy',
      open: 'Open',
      defaultBadge: 'Default (QR Time)',
      officialActive: 'Official logo active',
      officialDesc: 'Your logo is displayed on the dashboard, kiosk screen, and outgoing emails.',
      defaultDesc: 'New workspaces start with the default app logo. You can upload your company logo at any time.',
      logoPlaceholder: 'https://company.be/logo.png or upload a file above'
    }
  }[language] || {
    errUploadLogo: 'Erreur lors de l’envoi du logo.',
    errUploadBg: 'Erreur lors de l’envoi de l’image d’arrière-plan.',
    errSave: 'Erreur lors de l’enregistrement des paramètres.',
    subdomainTitle: 'Adresse dédiée Portail & Kiosk',
    subdomainDesc: 'Le domaine unique de votre entreprise pour le pointage',
    activeBadge: 'ACTIF',
    copyTitle: 'Copier l’adresse dans le presse-papiers',
    copied: 'Copié !',
    copy: 'Copier',
    open: 'Ouvrir',
    defaultBadge: 'Par défaut (QR Time)',
    officialActive: 'Logo officiel actif',
    officialDesc: 'Votre logo est affiché dans le tableau de bord, sur l’écran kiosk et dans les e-mails.',
    defaultDesc: 'Les nouveaux comptes utilisent le logo de l’application. Vous pouvez importer votre logo à tout moment.',
    logoPlaceholder: 'https://entreprise.be/logo.png ou importez un fichier ci-dessus'
  };
  const [logoUrl, setLogoUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [allowEmployeePortal, setAllowEmployeePortal] = useState(true);
  const [allowBreaks, setAllowBreaks] = useState(false);
  const [portalBgImageUrl, setPortalBgImageUrl] = useState('');
  const [portalBgColor, setPortalBgColor] = useState('');
  const [uploadingBg, setUploadingBg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (tenant) {
      setLogoUrl(tenant.logo_url || '');
      setAllowEmployeePortal(tenant.allow_employee_portal !== false);
      setAllowBreaks(Boolean(tenant.allow_breaks));
      setPortalBgImageUrl(tenant.portal_bg_image_url || '');
      setPortalBgColor(tenant.portal_bg_color || '');
      setError(null);
      setSuccess(false);
    }
  }, [tenant, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && typeof onClose === 'function') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    if (!tenant?.subdomain) return;
    const url = `https://${tenant.subdomain}.qrtime.be`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setError(null);
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      const uploadData = new FormData();
      uploadData.append('file', file);

      const res = await fetch(`${apiUrl}/api/tenants/upload-branding`, {
        method: 'POST',
        body: uploadData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || S.errUploadLogo);

      setLogoUrl(data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleBgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBg(true);
    setError(null);
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      const uploadData = new FormData();
      uploadData.append('file', file);

      const res = await fetch(`${apiUrl}/api/tenants/upload-branding`, {
        method: 'POST',
        body: uploadData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || S.errUploadBg);

      setPortalBgImageUrl(data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingBg(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      const res = await fetch(`${apiUrl}/api/tenants/${tenant.id}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logo_url: logoUrl || null,
          allow_employee_portal: allowEmployeePortal,
          allow_breaks: allowBreaks,
          portal_bg_image_url: portalBgImageUrl,
          portal_bg_color: portalBgColor
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || S.errSave);

      setSuccess(true);
      if (onUpdateTenant) {
        onUpdateTenant(data);
      }
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const themeColor = tenant?.theme_color || '#18181B';
  const hasCustomLogo = Boolean(logoUrl && logoUrl !== APP_DEFAULT_LOGO);
  const previewLogoSrc = hasCustomLogo
    ? (logoUrl.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${logoUrl}` : logoUrl)
    : APP_DEFAULT_LOGO;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 ui-sheet-backdrop animate-in fade-in duration-200 overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] overscroll-contain">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--ui-separator)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center ui-accent-solid">
              <Settings size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">{t('tenantSettingsTitle')}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('tenantSettingsSubtitle')}</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={t('close')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-6 overflow-y-auto overscroll-contain">
          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-xs font-semibold">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-2xl flex items-center gap-3 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
              <Check size={18} className="shrink-0" />
              <span>{t('settingsSavedSuccess')}</span>
            </div>
          )}

          {/* Adresă Dedicată Subdomeniu */}
          {tenant?.subdomain && (
            <div className="p-4 ui-inset-card space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl ui-accent-badge flex items-center justify-center shrink-0">
                    <Globe size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{S.subdomainTitle}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{S.subdomainDesc}</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0">
                  {S.activeBadge}
                </span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-[var(--ui-separator)]">
                <span className="font-semibold text-xs ui-accent-text flex-1 truncate select-all px-2">
                  https://{tenant.subdomain}.qrtime.be
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3 h-8 rounded-full ui-btn-secondary text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  title={S.copyTitle}
                >
                  {copiedLink ? <CheckCheck size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  <span>{copiedLink ? S.copied : S.copy}</span>
                </button>
                <a
                  href={`https://${tenant.subdomain}.qrtime.be`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 h-8 ui-btn-primary text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ExternalLink size={12} />
                  <span>{S.open}</span>
                </a>
              </div>
            </div>
          )}

          {/* 0. Logo Companie (Default App Logo sau Personalizat) */}
          <div className="p-4 ui-inset-card space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl ui-accent-badge flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('companyLogoTitle')}</h3>
                    {hasCustomLogo ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                        {t('customLogoActive')}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full ui-accent-badge whitespace-nowrap shrink-0">
                        {S.defaultBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('companyLogoDesc')}
                  </p>
                </div>
              </div>

              {hasCustomLogo && (
                <button
                  type="button"
                  onClick={() => setLogoUrl('')}
                  className="text-xs text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                  title={t('revertToAppLogo')}
                >
                  <RotateCcw size={13} />
                  <span>{t('revertToAppLogo')}</span>
                </button>
              )}
            </div>

            {/* Card Preview Logo */}
            <div className="flex items-center gap-4 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
              <div className="h-14 w-14 rounded-xl bg-white dark:bg-slate-800 p-1 flex items-center justify-center shrink-0 border border-slate-200/80 dark:border-slate-700/80 shadow-xs overflow-hidden">
                <img 
                  src={previewLogoSrc} 
                  alt="Logo Preview" 
                  className="max-h-full max-w-full object-contain"
                  onError={(e) => {
                    if (!e.currentTarget.src.includes(APP_DEFAULT_LOGO)) {
                      e.currentTarget.src = APP_DEFAULT_LOGO;
                    }
                  }}
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {hasCustomLogo ? S.officialActive : t('defaultAppLogoNote')}
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">
                  {hasCustomLogo 
                    ? S.officialDesc
                    : S.defaultDesc}
                </p>
              </div>

              <label 
                className="flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0 shadow-xs active:scale-98"
                title={t('uploadLogoBtn')}
              >
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  disabled={uploadingLogo}
                  onChange={handleLogoUpload}
                />
                {uploadingLogo ? <Loader2 size={14} className="animate-spin text-slate-500" /> : <Upload size={14} className="text-slate-500" />}
                <span>{uploadingLogo ? t('uploadingLogo') : (hasCustomLogo ? t('replaceLogoBtn') : t('uploadLogoBtn'))}</span>
              </label>
            </div>

            {/* Direct URL Input */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                {t('logoUrlLabel')}
              </label>
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder={S.logoPlaceholder}
                className="w-full px-3.5 h-10 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-xs"
              />
            </div>
          </div>

          {/* 1. Comutator ON/OFF: Acces Portal Angajați */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="ui-accent-badge w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <Smartphone size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('allowEmployeePortalTitle')}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('allowEmployeePortalDesc')}
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input 
                  type="checkbox" 
                  checked={allowEmployeePortal} 
                  onChange={(e) => setAllowEmployeePortal(e.target.checked)} 
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
            {!allowEmployeePortal && (
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/60 text-xs text-amber-600 dark:text-amber-400 font-medium">
                {t('employeePortalBlockedNote')}
              </div>
            )}
          </div>

          {/* 2. Comutator ON/OFF: Înregistrare Pauze */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Coffee size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('allowBreaksTitle')}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('allowBreaksDesc')}
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input 
                  type="checkbox" 
                  checked={allowBreaks} 
                  onChange={(e) => setAllowBreaks(e.target.checked)} 
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          </div>

          {/* 3. Fundal Autentificare & Portal */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Image size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('authBgTitle')}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('authBgDesc')}
                  </p>
                </div>
              </div>
              {portalBgImageUrl && (
                <button
                  type="button"
                  onClick={() => setPortalBgImageUrl('')}
                  className="text-xs text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>{t('deleteTooltip')}</span>
                </button>
              )}
            </div>

            {portalBgImageUrl && (
              <div className="relative rounded-xl overflow-hidden h-28 border border-slate-200 dark:border-slate-700 bg-slate-950 shadow-inner">
                <img 
                  src={portalBgImageUrl.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${portalBgImageUrl}` : portalBgImageUrl} 
                  alt="Preview" 
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
                  <span className="text-[11px] font-medium text-white/90 truncate">{portalBgImageUrl}</span>
                </div>
              </div>
            )}

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  {t('bgImageLabel')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={portalBgImageUrl}
                    onChange={(e) => setPortalBgImageUrl(e.target.value)}
                    placeholder={t('bgImagePlaceholder')}
                    className="flex-1 px-3.5 h-10 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-xs"
                  />
                  <label 
                    className="flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0 shadow-xs active:scale-98"
                    title={t('uploadFileBtn')}
                  >
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      disabled={uploadingBg}
                      onChange={handleBgUpload}
                    />
                    {uploadingBg ? <Loader2 size={14} className="animate-spin text-slate-500" /> : <Upload size={14} className="text-slate-500" />}
                    <span>{uploadingBg ? t('uploadingFile') : t('uploadFileBtn')}</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  {t('bgColorLabel')}
                </label>
                <div className="flex items-center gap-3">
                  <label 
                    className="relative flex items-center justify-center w-10 h-10 rounded-full border-2 border-slate-300 dark:border-slate-600 shadow-sm cursor-pointer shrink-0 overflow-hidden transition-transform hover:scale-105 active:scale-95 ring-2 ring-transparent hover:ring-primary-500/20"
                    style={{ backgroundColor: portalBgColor || '#0C0C0E' }}
                    title={t('bgColorHelp')}
                  >
                    <input 
                      type="color" 
                      value={portalBgColor || '#0C0C0E'} 
                      onChange={(e) => setPortalBgColor(e.target.value)}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                    />
                  </label>
                  <input 
                    type="text" 
                    value={portalBgColor} 
                    onChange={(e) => setPortalBgColor(e.target.value)}
                    placeholder="#0C0C0E"
                    className="w-32 px-3 h-10 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white uppercase font-bold text-center focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-xs"
                  />
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {t('bgColorHelp')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[var(--ui-separator)]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 h-11 ui-btn-secondary font-bold text-xs cursor-pointer"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-7 h-11 ui-btn-primary font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              {t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
