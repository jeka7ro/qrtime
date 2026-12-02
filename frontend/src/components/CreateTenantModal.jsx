import React, { useState, useEffect } from 'react';
import { X, Upload, Copy, ExternalLink, Smartphone, Coffee, Eye, EyeOff } from 'lucide-react';
import { resolveFaviconUrl } from '../utils/favicon';
import { useTranslation } from '../utils/i18n';

const CT = {
  fr: {
    uploadErr: 'Erreur lors du téléchargement de l’image.',
    createErr: 'Une erreur est survenue lors de la création de l’entreprise.',
    editTitle: 'Modifier l’entreprise',
    createTitle: 'Créer une nouvelle entreprise',
    close: 'Fermer',
    sec1Title: '1. Informations générales',
    locationName: 'Nom de l’entreprise / site *',
    locationPh: 'Ex : La Trattoria Bruxelles',
    moduleType: 'Secteur d’activité',
    optHoreca: 'Restaurant / HORECA',
    optConst: 'Chantier / Construction',
    optFitness: 'Salle de sport / Fitness',
    optOffice: 'Bureau / Corporate',
    vatLabel: 'Numéro TVA / BCE (Belgique)',
    vatPh: 'Ex : BE 0123.456.789',
    billingAddrLabel: 'Adresse du siège social / facturation',
    billingAddrPh: 'Ex : Rue de la Loi 16, 1000 Bruxelles',
    empPortalTitle: 'Accès Portail Employés (Mobile / Code & PIN)',
    empPortalDesc: 'Permet aux employés de se connecter sur leur téléphone avec leur code et PIN pour consulter leurs heures travaillées.',
    empPortalBlocked: 'La connexion mobile des employés sera BLOQUÉE. Les employés pourront uniquement pointer sur tablette / Kiosk.',
    breaksTitle: 'Enregistrement des pauses repas',
    breaksDesc: 'Affiche les options de pause repas et de reprise sur l’écran de pointage.',
    billingTitle: 'Tarification & Facturation',
    billingDesc: 'Active l’inclusion automatique de cette entreprise dans le module de calcul de facturation.',
    billingPerEmp: 'Tarification par employé',
    pricePerEmp: 'Prix par employé actif (€ / mois) *',
    ruleTitle: 'Règle du seuil de 15 jours (contrat) :',
    ruleLt15: (amt) => `• < 15 jours d’activité : 50 % du tarif (${amt} €)`,
    ruleGe15: (amt) => `• ≥ 15 jours d’activité : 100 % du tarif (${amt} €)`,
    sec2Title: '2. Branding (Marque Blanche)',
    logoCompany: 'Logo de l’entreprise',
    remove: 'Supprimer',
    urlPh: 'Adresse Web (URL)...',
    orWord: 'OU',
    uploading: 'Chargement...',
    uploadFileMax: 'Importer un fichier (Max 2 Mo)',
    themeColorHex: 'Couleur du thème (Hex)',
    chooseThemeColor: 'Choisir la couleur du thème',
    faviconPh: 'Ex : https://entreprise.be ou lien direct icône',
    extract: 'Extraire',
    extractTitle: 'Convertir le domaine en favicon officiel',
    uploadIco: 'Importer (.ico, .png)',
    faviconActive: 'Favicon actif et visible',
    faviconLocal: 'Ou choisir un fichier local',
    loginBgLabel: 'Arrière-plan Connexion & Portail',
    removeBg: 'Supprimer le fond',
    bgImgLabel: 'Image de fond (URL ou fichier local)',
    bgImgPh: 'Collez le lien de l’image (ex : https://...)',
    chooseLocalFile: 'Choisir un fichier local',
    uploadFile: 'Importer un fichier',
    bgColorHex: 'Couleur de fond (Hex)',
    chooseBgColor: 'Choisir la couleur de fond',
    bgShadeNote: 'Teinte de fond pour la page de connexion',
    sec3Title: '3. Compte Admin Local',
    adminName: 'Nom de l’administrateur',
    adminNamePh: 'Ex : Marc Janssens',
    adminEmail: 'E-mail de l’administrateur *',
    adminEmailPh: 'contact@entreprise.be',
    initPassword: 'Mot de passe initial *',
    hidePw: 'Masquer le mot de passe',
    showPw: 'Afficher le mot de passe',
    sec4Title: '4. Fonctionnalités / Upsell (Feature Flags)',
    showUpsellsLabel: 'Afficher les modules inactifs (avec cadenas)',
    sec4Desc: 'Activez les modules souscrits par ce client. S’ils sont désactivés (et l’option ci-dessus activée), un écran verrouillé lui proposera de vous contacter.',
    selectAll: 'Tout sélectionner',
    modLeaves: 'Congés & Absences',
    modGeofence: 'Geofence Avancé sur Carte',
    modOffline: 'Mode Hors-ligne (Résilience)',
    modErp: 'Module ERP & Contrats',
    modShifts: 'Planificateur d’équipes (Shifts)',
    modFace: 'Reconnaissance Faciale (IA)',
    modWhatsapp: 'Alertes WhatsApp / SMS',
    modAssets: 'Gestion d’équipements',
    licenseLabel: 'Licence :',
    licPerm: 'Permanente',
    lic7: 'Essai (7 jours)',
    lic14: 'Essai (14 jours)',
    lic30: 'Essai (30 jours)',
    lic90: 'Essai (3 mois)',
    licExp: (d) => `Expire le ${d}`,
    sec6Title: '6. Liens rapides',
    managerPanelLink: 'Lien Espace Manager',
    openNewTab: 'Ouvrir dans un nouvel onglet',
    copyLink: 'Copier le lien',
    scanAppLink: 'Application Pointage Employés (URL Code QR)',
    cancel: 'Annuler',
    saving: 'Enregistrement...',
    saveChanges: 'Enregistrer les modifications',
    saveAndCreate: 'Enregistrer et créer'
  },
  nl: {
    uploadErr: 'Fout bij het uploaden van de afbeelding.',
    createErr: 'Er is een fout opgetreden bij het aanmaken van het bedrijf.',
    editTitle: 'Bedrijf bewerken',
    createTitle: 'Nieuw bedrijf aanmaken',
    close: 'Sluiten',
    sec1Title: '1. Algemene gegevens',
    locationName: 'Bedrijfs- / locatienaam *',
    locationPh: 'Bijv.: La Trattoria Brussel',
    moduleType: 'Sector / Moduletype',
    optHoreca: 'Restaurant / HORECA',
    optConst: 'Werf / Bouw',
    optFitness: 'Sportzaal / Fitness',
    optOffice: 'Kantoor / Corporate',
    vatLabel: 'BTW- / KBO-nummer (België)',
    vatPh: 'Bijv.: BE 0123.456.789',
    billingAddrLabel: 'Adres maatschappelijke zetel / facturatie',
    billingAddrPh: 'Bijv.: Wetstraat 16, 1000 Brussel',
    empPortalTitle: 'Toegang Werknemersportaal (Mobiel / Code & PIN)',
    empPortalDesc: 'Staat werknemers toe in te loggen op hun telefoon met code en PIN om gewerkte uren te bekijken.',
    empPortalBlocked: 'Mobiele login voor werknemers wordt GEBLOKKEERD. Werknemers kunnen alleen inklokken op tablet / Kiosk.',
    breaksTitle: 'Registratie van eetpauzes',
    breaksDesc: 'Toont opties voor pauzestart en -einde op het inklokscherm.',
    billingTitle: 'Tarifering & Facturatie',
    billingDesc: 'Schakelt automatische opname van dit bedrijf in de facturatiemodule in.',
    billingPerEmp: 'Tarief per werknemer',
    pricePerEmp: 'Prijs per actieve werknemer (€ / maand) *',
    ruleTitle: '15-dagendrempelregel (contract):',
    ruleLt15: (amt) => `• < 15 dagen activiteit: 50% van het tarief (${amt} €)`,
    ruleGe15: (amt) => `• ≥ 15 dagen activiteit: 100% van het tarief (${amt} €)`,
    sec2Title: '2. Branding (White-Label)',
    logoCompany: 'Bedrijfslogo',
    remove: 'Verwijderen',
    urlPh: 'Webadres (URL)...',
    orWord: 'OF',
    uploading: 'Uploaden...',
    uploadFileMax: 'Bestand uploaden (Max 2 MB)',
    themeColorHex: 'Themakleur (Hex)',
    chooseThemeColor: 'Kies themakleur',
    faviconPh: 'Bijv.: https://bedrijf.be of directe icoonlink',
    extract: 'Ophalen',
    extractTitle: 'Domein omzetten naar officieel favicon',
    uploadIco: 'Uploaden (.ico, .png)',
    faviconActive: 'Favicon actief en zichtbaar',
    faviconLocal: 'Of kies een lokaal bestand',
    loginBgLabel: 'Achtergrond Login & Portaal',
    removeBg: 'Achtergrond verwijderen',
    bgImgLabel: 'Achtergrondafbeelding (URL of lokaal bestand)',
    bgImgPh: 'Plak de afbeeldingslink (bijv.: https://...)',
    chooseLocalFile: 'Lokaal bestand kiezen',
    uploadFile: 'Bestand uploaden',
    bgColorHex: 'Achtergrondkleur (Hex)',
    chooseBgColor: 'Kies achtergrondkleur',
    bgShadeNote: 'Achtergrondtint voor de aanmeldpagina',
    sec3Title: '3. Lokaal Beheerdersaccount',
    adminName: 'Naam beheerder',
    adminNamePh: 'Bijv.: Marc Janssens',
    adminEmail: 'E-mail beheerder *',
    adminEmailPh: 'contact@bedrijf.be',
    initPassword: 'Initieel wachtwoord *',
    hidePw: 'Wachtwoord verbergen',
    showPw: 'Wachtwoord tonen',
    sec4Title: '4. Functionaliteiten / Upsell (Feature Flags)',
    showUpsellsLabel: 'Inactieve modules tonen (met slotje)',
    sec4Desc: 'Activeer de modules die deze klant heeft afgenomen. Indien uitgeschakeld (en bovenstaande schakelaar aan), zien zij een vergrendeld scherm om contact op te nemen.',
    selectAll: 'Alles selecteren',
    modLeaves: 'Verlof & Afwezigheden',
    modGeofence: 'Geavanceerde Geofence-kaart',
    modOffline: 'Offline Modus (Veerkracht)',
    modErp: 'ERP-module & Contracten',
    modShifts: 'Dienstenplanner (Shifts)',
    modFace: 'Gezichtsherkenning (AI)',
    modWhatsapp: 'WhatsApp / SMS-meldingen',
    modAssets: 'Materiaalbeheer',
    licenseLabel: 'Licentie:',
    licPerm: 'Permanent',
    lic7: 'Proef (7 dagen)',
    lic14: 'Proef (14 dagen)',
    lic30: 'Proef (30 dagen)',
    lic90: 'Proef (3 maanden)',
    licExp: (d) => `Verloopt op ${d}`,
    sec6Title: '6. Snelle links',
    managerPanelLink: 'Link Managerpaneel',
    openNewTab: 'Openen in nieuw tabblad',
    copyLink: 'Link kopiëren',
    scanAppLink: 'Scan-app Werknemers (QR-code URL)',
    cancel: 'Annuleren',
    saving: 'Opslaan...',
    saveChanges: 'Wijzigingen opslaan',
    saveAndCreate: 'Opslaan & Aanmaken'
  },
  en: {
    uploadErr: 'Error uploading image.',
    createErr: 'An error occurred while creating the company.',
    editTitle: 'Edit Company',
    createTitle: 'Create New Company',
    close: 'Close',
    sec1Title: '1. General Information',
    locationName: 'Company / Location Name *',
    locationPh: 'E.g.: La Trattoria Brussels',
    moduleType: 'Module Type',
    optHoreca: 'Restaurant / HORECA',
    optConst: 'Site / Construction',
    optFitness: 'Gym / Fitness',
    optOffice: 'Office / Corporate',
    vatLabel: 'VAT / CBE Number (Belgium)',
    vatPh: 'E.g.: BE 0123.456.789',
    billingAddrLabel: 'Registered / Billing Address',
    billingAddrPh: 'E.g.: Rue de la Loi 16, 1000 Brussels',
    empPortalTitle: 'Employee Portal Access (Mobile / Code & PIN)',
    empPortalDesc: 'Allows employees to sign in on mobile using their code and PIN to view worked hours.',
    empPortalBlocked: 'Mobile employee login will be BLOCKED. Employees can only clock in physically at the tablet / Kiosk.',
    breaksTitle: 'Meal Break Tracking',
    breaksDesc: 'Displays break start and end options on the clock-in screen.',
    billingTitle: 'Pricing & Billing',
    billingDesc: 'Enables automatic inclusion of this company in the billing calculation module.',
    billingPerEmp: 'Per-employee billing',
    pricePerEmp: 'Price per active employee (€ / month) *',
    ruleTitle: '15-day threshold rule (contract):',
    ruleLt15: (amt) => `• < 15 active days: 50% of rate (${amt} €)`,
    ruleGe15: (amt) => `• ≥ 15 active days: 100% of rate (${amt} €)`,
    sec2Title: '2. Branding (White-Label)',
    logoCompany: 'Company Logo',
    remove: 'Remove',
    urlPh: 'Web URL...',
    orWord: 'OR',
    uploading: 'Uploading...',
    uploadFileMax: 'Upload File (Max 2MB)',
    themeColorHex: 'Theme Color (Hex)',
    chooseThemeColor: 'Choose theme color',
    faviconPh: 'E.g.: https://company.be or direct icon URL',
    extract: 'Extract',
    extractTitle: 'Convert domain into official favicon',
    uploadIco: 'Upload (.ico, .png)',
    faviconActive: 'Favicon active & visible',
    faviconLocal: 'Or pick a local file',
    loginBgLabel: 'Login & Portal Background',
    removeBg: 'Remove Background',
    bgImgLabel: 'Background Image (URL or Local File)',
    bgImgPh: 'Paste image URL (e.g.: https://...)',
    chooseLocalFile: 'Choose local file',
    uploadFile: 'Upload File',
    bgColorHex: 'Background Color (Hex)',
    chooseBgColor: 'Choose background color',
    bgShadeNote: 'Background tint for the login screen',
    sec3Title: '3. Local Admin Account',
    adminName: 'Administrator Name',
    adminNamePh: 'E.g.: Marc Janssens',
    adminEmail: 'Administrator Email *',
    adminEmailPh: 'contact@company.be',
    initPassword: 'Initial Password *',
    hidePw: 'Hide password',
    showPw: 'Show password',
    sec4Title: '4. Features / Upsell (Feature Flags)',
    showUpsellsLabel: 'Show inactive modules (locked)',
    sec4Desc: 'Enable modules purchased by this client. If inactive (and the toggle above is enabled), they will see a lock screen to contact you.',
    selectAll: 'Select All',
    modLeaves: 'Leave & Time Off',
    modGeofence: 'Advanced Map Geofence',
    modOffline: 'Offline Mode (Resilience)',
    modErp: 'ERP & Contracts Module',
    modShifts: 'Shift Planner',
    modFace: 'Face Recognition (AI)',
    modWhatsapp: 'WhatsApp / SMS Alerts',
    modAssets: 'Equipment Management',
    licenseLabel: 'License:',
    licPerm: 'Permanent',
    lic7: 'Trial (7 days)',
    lic14: 'Trial (14 days)',
    lic30: 'Trial (30 days)',
    lic90: 'Trial (3 months)',
    licExp: (d) => `Expires on ${d}`,
    sec6Title: '6. Quick Links',
    managerPanelLink: 'Manager Dashboard Link',
    openNewTab: 'Open in new tab',
    copyLink: 'Copy link',
    scanAppLink: 'Employee Scan App (QR Code URL)',
    cancel: 'Cancel',
    saving: 'Saving...',
    saveChanges: 'Save Changes',
    saveAndCreate: 'Save & Create'
  }
};

export default function CreateTenantModal({ onClose, onTenantCreated, editTenant = null, initialLead = null }) {
  const { language, locale } = useTranslation();
  const L = CT[language] || CT.fr;

  const [showInitialPassword, setShowInitialPassword] = useState(false);

  const [formData, setFormData] = useState({
    nume_locatie: initialLead?.company_name || '',
    cui: initialLead?.cui || '',
    billing_address: initialLead?.address || '',
    nume_admin: initialLead?.contact_person || '',
    tip_modul: initialLead?.industry === 'Restaurante' ? 'Restaurant / HORECA' : 'Birou / Corporate',
    country_code: 'BE',
    timezone: 'Europe/Brussels',
    allow_employee_portal: true,
    allow_breaks: true,
    logo_url: '',
    favicon_url: '',
    portal_bg_image_url: '',
    portal_bg_color: '',
    culoare_tema: '#18181B',
    email_admin: initialLead?.email || '',
    parola_initiala: '',
    distanta_gps: '100',
    mod_qr: 'DYNAMIC',
    billing_per_employee: false,
    price_per_employee: '9.90',
    modules: {
      billing: false,
      leaves: false,
      geofence: false,
      offline: false,
      erp: false,
      shifts: false,
      face_recognition: false,
      whatsapp: false,
      assets: false,
      show_upsells: true
    }
  });

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingBg, setUploadingBg] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (field === 'logo_url') setUploadingLogo(true);
    else if (field === 'portal_bg_image_url') setUploadingBg(true);
    else setUploadingFavicon(true);

    setError(null);
    try {
      const formPayload = new FormData();
      formPayload.append('file', file);

      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const res = await fetch(`${baseUrl}/api/tenants/upload-branding`, {
        method: 'POST',
        body: formPayload
      });

      if (!res.ok) throw new Error(L.uploadErr);
      const data = await res.json();
      if (data.url) {
        setFormData(prev => ({ ...prev, [field]: data.url }));
      }
    } catch (err) {
      setError(err.message || L.uploadErr);
    } finally {
      if (field === 'logo_url') setUploadingLogo(false);
      else if (field === 'portal_bg_image_url') setUploadingBg(false);
      else setUploadingFavicon(false);
    }
  };

  const handleAutoDetectFavicon = () => {
    if (!formData.favicon_url) return;
    const resolved = resolveFaviconUrl(formData.favicon_url);
    if (resolved) {
      setFormData(prev => ({ ...prev, favicon_url: resolved }));
    }
  };

  const resolvedFavicon = resolveFaviconUrl(formData.favicon_url);

  useEffect(() => {
    if (editTenant) {
      setFormData({
        nume_locatie: editTenant.nume || '',
        cui: editTenant.cui || editTenant.vat_number || '',
        billing_address: editTenant.billing_address || '',
        tip_modul: editTenant.tip_modul || 'Restaurant / HORECA',
        country_code: editTenant.country_code || 'BE',
        timezone: editTenant.timezone || 'Europe/Brussels',
        allow_employee_portal: editTenant.allow_employee_portal !== false,
        allow_breaks: editTenant.allow_breaks !== false,
        logo_url: editTenant.logo_url || '',
        favicon_url: editTenant.favicon_url || '',
        portal_bg_image_url: editTenant.portal_bg_image_url || '',
        portal_bg_color: editTenant.portal_bg_color || '',
        culoare_tema: editTenant.culoare || '#18181B',
        email_admin: '',
        parola_initiala: '',
        distanta_gps: editTenant.raza_gps?.toString() || '100',
        mod_qr: editTenant.mod_qr || 'DYNAMIC',
        billing_per_employee: Boolean(editTenant.billing_per_employee),
        price_per_employee: editTenant.price_per_employee ? editTenant.price_per_employee.toString() : '9.90',
        modules: {
          billing: false,
          leaves: false,
          geofence: false,
          offline: false,
          erp: false,
          shifts: false,
          face_recognition: false,
          whatsapp: false,
          assets: false,
          show_upsells: true,
          ...(editTenant.modules || {})
        }
      });
    }
  }, [editTenant]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleModuleToggle = (moduleName) => {
    setFormData(prev => ({
      ...prev,
      modules: {
        ...prev.modules,
        [moduleName]: prev.modules[moduleName] ? false : true
      }
    }));
  };

  const handleTrialChange = (moduleName, e) => {
    const val = e.target.value;
    if (val === 'true') {
      setFormData(prev => ({
        ...prev,
        modules: { ...prev.modules, [moduleName]: true }
      }));
    } else if (val && val !== 'custom') {
      const days = parseInt(val, 10);
      const date = new Date();
      date.setDate(date.getDate() + days);
      setFormData(prev => ({
        ...prev,
        modules: { ...prev.modules, [moduleName]: date.toISOString() }
      }));
    }
  };

  const handleSelectAllToggle = (e) => {
    const isChecked = e.target.checked;
    setFormData(prev => ({
      ...prev,
      modules: {
        ...prev.modules,
        billing: isChecked,
        leaves: isChecked,
        geofence: isChecked,
        offline: isChecked,
        erp: isChecked,
        shifts: isChecked,
        face_recognition: isChecked,
        whatsapp: isChecked,
        assets: isChecked
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = editTenant
        ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${editTenant.id}`
        : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants`;
      const method = editTenant ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || L.createErr);
      }

      if (onTenantCreated) {
        onTenantCreated();
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="ui-sheet-backdrop flex items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] my-auto overscroll-contain">
        <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white truncate">
            {editTenant ? L.editTitle : L.createTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={L.close}
            className="text-slate-400 hover:text-slate-300 transition-colors cursor-pointer shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          {error && (
            <div role="alert" className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
              <p className="text-sm font-bold text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <form id="create-tenant-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-white uppercase tracking-wider">{L.sec1Title}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.locationName}</label>
                  <input
                    type="text"
                    name="nume_locatie"
                    value={formData.nume_locatie}
                    onChange={handleChange}
                    required
                    className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm"
                    placeholder={L.locationPh}
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.moduleType}</label>
                  <select
                    name="tip_modul"
                    value={formData.tip_modul}
                    onChange={handleChange}
                    className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm cursor-pointer"
                  >
                    <option value="Restaurant / HORECA">{L.optHoreca}</option>
                    <option value="Șantier / Construcții">{L.optConst}</option>
                    <option value="Sală de Sport / Fitness">{L.optFitness}</option>
                    <option value="Birou / Corporate">{L.optOffice}</option>
                  </select>
                </div>
              </div>

              {/* Belgian Fiscal Data (TVA / BCE) */}
              <div className="ui-inset-card p-4 rounded-2xl space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    {L.vatLabel}
                  </label>
                  <input
                    type="text"
                    name="cui"
                    value={formData.cui}
                    onChange={handleChange}
                    placeholder={L.vatPh}
                    className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    {L.billingAddrLabel}
                  </label>
                  <textarea
                    name="billing_address"
                    rows={2}
                    value={formData.billing_address}
                    onChange={handleChange}
                    placeholder={L.billingAddrPh}
                    className="w-full px-3.5 py-2.5 text-base sm:text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500 font-medium resize-none"
                  />
                </div>
              </div>

              {/* ON/OFF: Employee Portal Access */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="ui-accent-badge w-8 h-8 rounded-2xl flex items-center justify-center shrink-0 mt-0.5">
                      <Smartphone size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {L.empPortalTitle}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {L.empPortalDesc}
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={formData.allow_employee_portal !== false}
                      onChange={(e) => setFormData(prev => ({ ...prev, allow_employee_portal: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:bg-emerald-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </label>
                </div>
                {!formData.allow_employee_portal && (
                  <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-700/60 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    {L.empPortalBlocked}
                  </div>
                )}
              </div>

              {/* ON/OFF: Breaks */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Coffee size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {L.breaksTitle}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {L.breaksDesc}
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.allow_breaks)}
                      onChange={(e) => setFormData(prev => ({ ...prev, allow_breaks: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:bg-emerald-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Pricing / Per Employee Billing */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-white uppercase tracking-wider">
                    {L.billingTitle}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {L.billingDesc}
                  </p>
                </div>

                <label className="flex items-center gap-2 cursor-pointer group shrink-0">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {L.billingPerEmp}
                  </span>
                  <div className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={Boolean(formData.billing_per_employee)}
                      onChange={(e) => setFormData(prev => ({ ...prev, billing_per_employee: e.target.checked }))}
                    />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </div>
                </label>
              </div>

              {formData.billing_per_employee && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="min-w-0">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                        {L.pricePerEmp}
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          name="price_per_employee"
                          value={formData.price_per_employee}
                          onChange={handleChange}
                          required={formData.billing_per_employee}
                          className="w-full pl-4 pr-12 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all font-semibold tabular-nums"
                          placeholder="3.50"
                        />
                        <span className="absolute right-4 top-2.5 text-xs font-bold text-slate-400">EUR</span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 tabular-nums">
                      <div className="font-semibold text-slate-800 dark:text-white">{L.ruleTitle}</div>
                      <div className="text-slate-500 dark:text-slate-400">{L.ruleLt15(((parseFloat(formData.price_per_employee) || 0) * 0.5).toFixed(2))}</div>
                      <div className="text-slate-500 dark:text-slate-400">{L.ruleGe15((parseFloat(formData.price_per_employee) || 0).toFixed(2))}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-white uppercase tracking-wider">{L.sec2Title}</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Logo Section */}
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L.logoCompany}</label>
                    {formData.logo_url && (
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, logo_url: '' }))}
                        className="text-[11px] text-red-500 hover:text-red-600 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {L.remove}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col space-y-2">
                    <input
                      type="text"
                      name="logo_url"
                      value={formData.logo_url}
                      onChange={handleChange}
                      placeholder={L.urlPh}
                      className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm"
                    />
                    <div className="relative flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                      <span className="bg-white dark:bg-slate-900 px-2 text-xs">{L.orWord}</span>
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
                      </div>
                    </div>
                    <label className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer flex flex-col items-center justify-center h-24 overflow-hidden relative">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'logo_url')}
                        disabled={uploadingLogo}
                      />
                      {formData.logo_url ? (
                        <img
                          src={formData.logo_url.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${formData.logo_url}` : formData.logo_url}
                          alt="Logo Preview"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <>
                          <Upload size={16} className="text-slate-400 mb-1" />
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {uploadingLogo ? L.uploading : L.uploadFileMax}
                          </span>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                {/* Favicon & Color Section */}
                <div className="space-y-4 min-w-0">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.themeColorHex}</label>
                    <div className="flex space-x-2">
                      <label
                        className="relative flex items-center justify-center w-10 h-10 rounded-full border-2 border-slate-300 dark:border-slate-600 shadow-xs cursor-pointer shrink-0 overflow-hidden transition-transform hover:scale-105 active:scale-95"
                        style={{ backgroundColor: formData.culoare_tema || '#18181B' }}
                        title={L.chooseThemeColor}
                      >
                        <input
                          type="color"
                          name="culoare_tema"
                          value={formData.culoare_tema}
                          onChange={handleChange}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        />
                      </label>
                      <input
                        type="text"
                        name="culoare_tema"
                        value={formData.culoare_tema}
                        onChange={handleChange}
                        className="flex-1 min-w-0 px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Favicon</label>
                      {formData.favicon_url && (
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, favicon_url: '' }))}
                          className="text-[11px] text-red-500 hover:text-red-600 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {L.remove}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          name="favicon_url"
                          value={formData.favicon_url}
                          onChange={handleChange}
                          placeholder={L.faviconPh}
                          className="flex-1 min-w-0 px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm"
                        />
                        {formData.favicon_url && !formData.favicon_url.match(/\.(ico|png|jpg|jpeg|svg|webp)($|\?)/i) && (
                          <button
                            type="button"
                            onClick={handleAutoDetectFavicon}
                            className="px-3 h-10 text-xs font-bold rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            title={L.extractTitle}
                          >
                            {L.extract}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3 p-2 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                        <div className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                          {resolvedFavicon ? (
                            <img
                              src={resolvedFavicon}
                              alt="Favicon"
                              className="w-7 h-7 object-contain"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <span className="text-[10px] text-slate-400 font-bold">ICO</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs whitespace-nowrap">
                            <Upload size={13} className="text-slate-500 shrink-0" />
                            <span>{uploadingFavicon ? L.uploading : L.uploadIco}</span>
                            <input
                              type="file"
                              accept=".ico,.png,.jpg,.jpeg,.svg,.webp"
                              className="hidden"
                              onChange={(e) => handleFileUpload(e, 'favicon_url')}
                              disabled={uploadingFavicon}
                            />
                          </label>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {resolvedFavicon ? L.faviconActive : L.faviconLocal}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Login & Portal Background */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {L.loginBgLabel}
                      </label>
                      {formData.portal_bg_image_url && (
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, portal_bg_image_url: '' }))}
                          className="text-[11px] text-red-500 hover:text-red-600 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {L.removeBg}
                        </button>
                      )}
                    </div>

                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                          {L.bgImgLabel}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            name="portal_bg_image_url"
                            value={formData.portal_bg_image_url}
                            onChange={handleChange}
                            placeholder={L.bgImgPh}
                            className="flex-1 min-w-0 px-4 h-10 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm font-medium"
                          />
                          <label
                            className="flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 shadow-sm active:scale-98"
                            title={L.chooseLocalFile}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileUpload(e, 'portal_bg_image_url')}
                              disabled={uploadingBg}
                            />
                            <Upload size={13} className="text-slate-500 shrink-0" />
                            <span>{uploadingBg ? L.uploading : L.uploadFile}</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                          {L.bgColorHex}
                        </label>
                        <div className="flex items-center gap-3 flex-wrap">
                          <label
                            className="relative flex items-center justify-center w-10 h-10 rounded-full border-2 border-slate-300 dark:border-slate-600 shadow-xs cursor-pointer shrink-0 overflow-hidden transition-transform hover:scale-105 active:scale-95"
                            style={{ backgroundColor: formData.portal_bg_color || '#020617' }}
                            title={L.chooseBgColor}
                          >
                            <input
                              type="color"
                              name="portal_bg_color"
                              value={formData.portal_bg_color || '#020617'}
                              onChange={handleChange}
                              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                            />
                          </label>
                          <input
                            type="text"
                            name="portal_bg_color"
                            value={formData.portal_bg_color}
                            onChange={handleChange}
                            placeholder="#020617"
                            className="w-32 px-3 h-10 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm uppercase font-bold text-center"
                          />
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            {L.bgShadeNote}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {!editTenant && (
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white uppercase tracking-wider">{L.sec3Title}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="min-w-0">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.adminName}</label>
                    <input
                      type="text"
                      name="nume_admin"
                      value={formData.nume_admin}
                      onChange={handleChange}
                      className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm"
                      placeholder={L.adminNamePh}
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.adminEmail}</label>
                    <input
                      type="email"
                      name="email_admin"
                      value={formData.email_admin}
                      onChange={handleChange}
                      required
                      className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm"
                      placeholder={L.adminEmailPh}
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.initPassword}</label>
                    <div className="relative">
                      <input
                        type={showInitialPassword ? 'text' : 'password'}
                        name="parola_initiala"
                        value={formData.parola_initiala}
                        onChange={handleChange}
                        required
                        className="w-full pl-4 pr-10 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-all shadow-sm"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowInitialPassword(!showInitialPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        aria-label={showInitialPassword ? L.hidePw : L.showPw}
                        title={showInitialPassword ? L.hidePw : L.showPw}
                      >
                        {showInitialPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white uppercase tracking-wider">{L.sec4Title}</h4>

                <label className="flex items-center gap-2 cursor-pointer group">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">{L.showUpsellsLabel}</span>
                  <div className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={formData.modules?.show_upsells !== false}
                      onChange={() => handleModuleToggle('show_upsells')}
                    />
                    <div
                      className="w-9 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all"
                      style={{ backgroundColor: formData.modules?.show_upsells !== false ? 'var(--tenant-accent)' : undefined }}
                    ></div>
                  </div>
                </label>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{L.sec4Desc}</p>

              <div className="flex justify-end mb-3">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors">{L.selectAll}</span>
                  <div className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      onChange={handleSelectAllToggle}
                      checked={
                        Boolean(
                          formData.modules?.billing &&
                          formData.modules?.leaves &&
                          formData.modules?.geofence &&
                          formData.modules?.offline &&
                          formData.modules?.erp &&
                          formData.modules?.shifts &&
                          formData.modules?.face_recognition &&
                          formData.modules?.whatsapp &&
                          formData.modules?.assets
                        )
                      }
                    />
                    <div
                      className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                      style={{ backgroundColor: (
                        formData.modules?.billing &&
                        formData.modules?.leaves &&
                        formData.modules?.geofence &&
                        formData.modules?.offline &&
                        formData.modules?.erp &&
                        formData.modules?.shifts &&
                        formData.modules?.face_recognition &&
                        formData.modules?.whatsapp &&
                        formData.modules?.assets
                      ) ? 'var(--tenant-accent)' : undefined }}
                    ></div>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { id: 'leaves', label: L.modLeaves },
                  { id: 'geofence', label: L.modGeofence },
                  { id: 'offline', label: L.modOffline },
                  { id: 'erp', label: L.modErp },
                  { id: 'shifts', label: L.modShifts },
                  { id: 'face_recognition', label: L.modFace },
                  { id: 'whatsapp', label: L.modWhatsapp },
                  { id: 'assets', label: L.modAssets }
                ].map(mod => {
                  const val = formData.modules[mod.id];
                  const isChecked = !!val;
                  const isTrial = typeof val === 'string' && val.length > 10;

                  const formatTrialDate = (isoString) => {
                    if (!isoString) return '';
                    const d = new Date(isoString);
                    return d.toLocaleDateString(locale || 'fr-BE');
                  };

                  return (
                    <div key={mod.id} className="flex flex-col p-3 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 min-w-0">{mod.label}</span>
                        <div className="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={isChecked}
                            onChange={() => handleModuleToggle(mod.id)}
                          />
                          <div
                            onClick={() => handleModuleToggle(mod.id)}
                            className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                            style={{ backgroundColor: isChecked ? 'var(--tenant-accent)' : undefined }}
                          ></div>
                        </div>
                      </div>

                      {isChecked && (
                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase font-bold text-slate-500">{L.licenseLabel}</span>
                          <select
                            className="text-base sm:text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full py-1 px-3 text-slate-700 dark:text-slate-300 outline-none font-medium cursor-pointer"
                            value={isTrial ? 'custom' : 'true'}
                            onChange={(e) => handleTrialChange(mod.id, e)}
                          >
                            <option value="true">{L.licPerm}</option>
                            <option value="7">{L.lic7}</option>
                            <option value="14">{L.lic14}</option>
                            <option value="30">{L.lic30}</option>
                            <option value="90">{L.lic90}</option>
                            {isTrial && <option value="custom">{L.licExp(formatTrialDate(val))}</option>}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {editTenant && (
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white uppercase tracking-wider">{L.sec6Title}</h4>
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl space-y-4">
                  {(() => {
                    let host = window.location.host;
                    if (host.startsWith('admin.')) host = host.replace('admin.', '');
                    if (host.startsWith('www.')) host = host.replace('www.', '');

                    const generateSlug = (text) => {
                      if (!text) return 'company';
                      return text.toString().toLowerCase().replace(/[^a-z0-9]/g, '');
                    };

                    const sub = editTenant.subdomain || generateSlug(editTenant.nume || formData.nume_locatie);
                    const managerLink = `${window.location.protocol}//${sub}.${host}/admin/login`;
                    const scanLink = `${window.location.protocol}//${sub}.${host}/`;

                    return (
                      <>
                        <div>
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{L.managerPanelLink}</p>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              readOnly
                              value={managerLink}
                              className="flex-1 min-w-0 px-3 h-9 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white outline-none text-slate-600 dark:text-slate-300 font-medium"
                            />
                            <a
                              href={managerLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-9 h-9 flex items-center justify-center bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-full transition-colors shrink-0"
                              title={L.openNewTab}
                              aria-label={L.openNewTab}
                            >
                              <ExternalLink size={16} />
                            </a>
                            <button
                              type="button"
                              onClick={() => navigator.clipboard.writeText(managerLink)}
                              className="w-9 h-9 flex items-center justify-center bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-full transition-colors shrink-0 cursor-pointer"
                              title={L.copyLink}
                              aria-label={L.copyLink}
                            >
                              <Copy size={16} />
                            </button>
                          </div>
                        </div>
                        <div className="pt-2">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{L.scanAppLink}</p>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              readOnly
                              value={scanLink}
                              className="flex-1 min-w-0 px-3 h-9 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white outline-none text-slate-600 dark:text-slate-300 font-medium"
                            />
                            <a
                              href={scanLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-9 h-9 flex items-center justify-center bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-full transition-colors shrink-0"
                              title={L.openNewTab}
                              aria-label={L.openNewTab}
                            >
                              <ExternalLink size={16} />
                            </a>
                            <button
                              type="button"
                              onClick={() => navigator.clipboard.writeText(scanLink)}
                              className="w-9 h-9 flex items-center justify-center bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-full transition-colors shrink-0 cursor-pointer"
                              title={L.copyLink}
                              aria-label={L.copyLink}
                            >
                              <Copy size={16} />
                            </button>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex flex-col-reverse sm:flex-row justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-center whitespace-nowrap shrink-0 cursor-pointer"
          >
            {L.cancel}
          </button>
          <button
            type="submit"
            form="create-tenant-form"
            disabled={loading}
            className="ui-btn-primary w-full sm:w-auto px-6 py-2.5 text-sm font-bold disabled:opacity-50 text-center whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? L.saving : (editTenant ? L.saveChanges : L.saveAndCreate)}
          </button>
        </div>
      </div>
    </div>
  );
}
