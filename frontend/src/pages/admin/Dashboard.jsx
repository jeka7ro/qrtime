import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  Building2, 
  Users, 
  Settings, 
  LogOut, 
  Menu,
  QrCode,
  MapPin,
  Pencil,
  Trash2,
  Sun,
  Moon,
  History,
  Calculator,
  Activity,
  Phone,
  Mail,
  MessageSquare,
  Eye,
  ExternalLink,
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock,
  X,
  FileText,
  RefreshCw,
  AlertCircle,
  Megaphone,
  TrendingUp,
  ShieldCheck,
  Power,
  PowerOff
} from 'lucide-react';
import DataTable from '../../components/DataTable';
import ProfileModal from '../../components/ProfileModal';
import CreateTenantModal from '../../components/CreateTenantModal';
import TenantAdminsModal from '../../components/TenantAdminsModal';
import LoginLogs from './LoginLogs';
import LanguageToggle from '../../components/LanguageToggle';
import { resolveFaviconUrl } from '../../utils/favicon';
import { applyTenantTheme } from '../../utils/theme';
import HarveySdrView from '../../components/admin/HarveySdrView';
import GoogleMapsRadarView from '../../components/admin/GoogleMapsRadarView';
import TrafficAnalyticsView from '../../components/admin/TrafficAnalyticsView';
import { BUILD_INFO } from '../../buildInfo';
import { useTranslation } from '../../utils/i18n';

const AD = {
  fr: {
    navTenants: 'Clients',
    navHarvey: 'Harvey AI (SDR)',
    navRadar: 'Google Maps Radar',
    navTraffic: 'Trafic & Leads',
    navUsers: 'Utilisateurs Admin',
    navLogs: 'Journal & Interventions',
    navSettings: 'Paramètres Plateforme',
    collapseMenu: 'Réduire le menu',
    logout: 'Déconnexion',
    buildDatePrefix: 'Date',
    toggleSidebar: 'Basculer le menu latéral',
    toggleTheme: 'Changer le thème',
    badgeSuspended: 'SUSPENDU',
    badgeDemoOnline: 'DÉMO EN LIGNE (15 JOURS)',
    badgeSubOnline: 'ABONNEMENT EN LIGNE',
    badgeManualContract: 'CONTRAT DIRECT (MANUEL)',
    vatPrefix: 'TVA',
    subdomainPrefix: 'sous-domaine',
    close: 'Fermer',
    call: 'Appeler',
    noPhone: 'Aucun numéro de téléphone',
    whatsappTitle: 'Envoyer le lien de connexion via WhatsApp',
    adminsAndUsers: 'Admins & Utilisateurs',
    secContact: 'Personne de contact & Communications',
    unspecified: 'Non précisé',
    emailLabel: 'Adresse e-mail',
    secCompanyVat: 'Entreprise & TVA / BCE',
    companyNameLabel: 'Dénomination sociale',
    vatNumLabel: 'Numéro TVA / BCE',
    vatValidated: 'TVA Validée',
    vatRegistered: 'Enregistré',
    billingAddrLabel: 'Adresse siège social / facturation',
    missingBillingAddr: 'Adresse manquante',
    missingBillingAddrDesc: 'L’adresse de facturation n’a pas encore été renseignée.',
    secSubTerms: 'Abonnement & Conditions',
    accountTypeLabel: 'Type de compte',
    accOnlineDemo: 'Compte en ligne (Essai 15 jours)',
    accOnlineActive: 'Abonnement en ligne actif',
    accManual: 'Client créé manuellement (Sans facturation en ligne)',
    totalEmployeesLabel: 'Total salariés',
    employeesWord: 'employés',
    activeWordPlural: 'actifs',
    monthlyPricingLabel: 'Tarification mensuelle',
    perEmployeeSuffix: '€ / employé',
    validityLabel: 'Validité',
    untilPrefix: 'jusqu’au',
    unlimited: 'Illimité',
    unlimitedPerm: 'Illimité (Permanent)',
    createdDateLabel: 'Date de création / inscription',
    clientNotesTitle: 'Remarques envoyées par le client :',
    openAdminPanel: (sub) => `Ouvrir le panneau d’administration (${sub}.qrtime.be)`,
    errUpdateStatus: 'Erreur lors de la mise à jour du statut',
    errModifyStatus: 'Erreur lors de la modification du statut',
    msgSuspended: (name) => `L’entreprise « ${name} » a été suspendue. L’accès utilisateurs et le pointage sont arrêtés.`,
    msgReactivated: (name) => `L’accès de l’entreprise « ${name} » a été réactivé avec succès.`,
    errFetchTenants: 'Erreur lors du chargement des entreprises',
    colCompanyVat: 'Entreprise & TVA',
    stSuspendedShort: 'SUSPENDU',
    stExpiredShort: 'EXPIRÉ',
    stDemoShort: 'DÉMO',
    stActiveShort: 'ACTIF',
    stManualShort: 'MANUEL',
    expPrefix: 'exp.',
    expiredSincePrefix: 'expiré le',
    sincePrefix: 'depuis',
    viewDetailsTitle: 'Voir tous les détails de l’entreprise',
    dupBadge: 'DOUBLON',
    dupTitle: 'Même IP, TVA ou téléphone détecté sur plusieurs comptes',
    colEmployees: 'Employés',
    noEmployees: 'Aucun salarié',
    empSingular: 'salarié actif',
    empPlural: 'salariés actifs',
    archivedSuffix: (n) => `+${n} archivé(s)`,
    colContactPhone: 'Contact & Téléphone',
    callPhoneTitle: 'Appeler par téléphone',
    sendWaLinkTitle: 'Envoyer lien de connexion sur WhatsApp',
    colBranding: 'Branding',
    defaultLogoTitle: 'Logo par défaut',
    activeFaviconTitle: 'Favicon actif',
    colQrMode: 'Mode QR',
    qrDynamic: 'Dynamique',
    qrStatic: 'Statique',
    colActions: 'Actions',
    actionViewDetails: 'Voir les détails de l’entreprise',
    actionAdmins: 'Admins & Mots de passe',
    actionActivate: 'Activer l’accès de l’entreprise',
    actionSuspend: 'Suspendre manuellement l’accès (bloque connexion & pointage)',
    actionEdit: 'Modifier',
    actionDelete: 'Supprimer',
    loadingTenants: 'Chargement des clients...',
    errorPrefix: 'Erreur :',
    tableTitle: 'Clients Actifs & Essais',
    searchPh: 'Rechercher par entreprise, contact, téléphone, TVA...',
    accountsCount: (n) => `${n} comptes`,
    addTenantBtn: 'Ajouter un client manuellement',
    modalSuspendTitle: 'Suspendre l’accès entreprise',
    modalActivateTitle: 'Activer l’accès entreprise',
    confirmSuspendAsk: 'Voulez-vous vraiment suspendre l’accès de l’entreprise',
    suspendB1: 'Les administrateurs de l’entreprise ne pourront plus se connecter.',
    suspendB2: 'Les pointages des employés sur Kiosk seront temporairement arrêtés.',
    suspendB3: 'Vous pouvez réactiver l’accès à tout moment en un seul clic.',
    confirmActivateAsk: 'Voulez-vous réactiver l’accès pour l’entreprise',
    activateB1: 'Les administrateurs pourront de nouveau se connecter à leur espace.',
    activateB2: 'Les pointages des employés fonctionneront normalement.',
    cancel: 'Annuler',
    suspending: 'Suspension...',
    confirmSuspendBtn: 'Confirmer la suspension',
    activating: 'Activation...',
    confirmActivateBtn: 'Activer l’accès'
  },
  nl: {
    navTenants: 'Klanten',
    navHarvey: 'Harvey AI (SDR)',
    navRadar: 'Google Maps Radar',
    navTraffic: 'Verkeer & Leads',
    navUsers: 'Admin-gebruikers',
    navLogs: 'Logboek & Interventies',
    navSettings: 'Platforminstellingen',
    collapseMenu: 'Menu samenvouwen',
    logout: 'Uitloggen',
    buildDatePrefix: 'Datum',
    toggleSidebar: 'Zijmenu wisselen',
    toggleTheme: 'Thema wisselen',
    badgeSuspended: 'OPGESCHORT',
    badgeDemoOnline: 'ONLINE DEMO (15 DAGEN)',
    badgeSubOnline: 'ONLINE ABONNEMENT',
    badgeManualContract: 'DIRECT CONTRACT (HANDMATIG)',
    vatPrefix: 'BTW',
    subdomainPrefix: 'subdomein',
    close: 'Sluiten',
    call: 'Bellen',
    noPhone: 'Geen telefoonnummer',
    whatsappTitle: 'Aanmeldlink via WhatsApp versturen',
    adminsAndUsers: 'Beheerders & Gebruikers',
    secContact: 'Contactpersoon & Communicatie',
    unspecified: 'Niet gespecificeerd',
    emailLabel: 'E-mailadres',
    secCompanyVat: 'Bedrijf & BTW / KBO',
    companyNameLabel: 'Bedrijfsnaam',
    vatNumLabel: 'BTW- / KBO-nummer',
    vatValidated: 'BTW Gevalideerd',
    vatRegistered: 'Geregistreerd',
    billingAddrLabel: 'Maatschappelijke zetel / facturatieadres',
    missingBillingAddr: 'Adres ontbreekt',
    missingBillingAddrDesc: 'Het facturatieadres is nog niet ingevuld.',
    secSubTerms: 'Abonnement & Voorwaarden',
    accountTypeLabel: 'Accounttype',
    accOnlineDemo: 'Online account (Proef 15 dagen)',
    accOnlineActive: 'Online abonnement actief',
    accManual: 'Handmatig aangemaakte klant (Zonder online facturatie)',
    totalEmployeesLabel: 'Totaal werknemers',
    employeesWord: 'werknemers',
    activeWordPlural: 'actief',
    monthlyPricingLabel: 'Maandelijks tarief',
    perEmployeeSuffix: '€ / werknemer',
    validityLabel: 'Geldigheid',
    untilPrefix: 'tot',
    unlimited: 'Onbeperkt',
    unlimitedPerm: 'Onbeperkt (Permanent)',
    createdDateLabel: 'Aanmaak- / registratiedatum',
    clientNotesTitle: 'Opmerkingen verzonden door klant:',
    openAdminPanel: (sub) => `Beheerderspaneel openen (${sub}.qrtime.be)`,
    errUpdateStatus: 'Fout bij het bijwerken van de status',
    errModifyStatus: 'Fout bij het wijzigen van de status',
    msgSuspended: (name) => `Bedrijf "${name}" is opgeschort. Gebruikerstoegang en inklokken zijn gestopt.`,
    msgReactivated: (name) => `Toegang voor bedrijf "${name}" succesvol opnieuw geactiveerd.`,
    errFetchTenants: 'Fout bij het ophalen van de gegevens',
    colCompanyVat: 'Bedrijf & BTW',
    stSuspendedShort: 'OPGESCHORT',
    stExpiredShort: 'VERLOPEN',
    stDemoShort: 'DEMO',
    stActiveShort: 'ACTIEF',
    stManualShort: 'HANDMATIG',
    expPrefix: 'verl.',
    expiredSincePrefix: 'verlopen op',
    sincePrefix: 'sinds',
    viewDetailsTitle: 'Alle bedrijfsgegevens bekijken',
    dupBadge: 'DUPLICAAT',
    dupTitle: 'Zelfde IP, BTW of telefoonnummer gedetecteerd op meerdere accounts',
    colEmployees: 'Werknemers',
    noEmployees: 'Geen werknemers',
    empSingular: 'actieve werknemer',
    empPlural: 'actieve werknemers',
    archivedSuffix: (n) => `+${n} gearchiveerd`,
    colContactPhone: 'Contact & Telefoon',
    callPhoneTitle: 'Telefonisch bellen',
    sendWaLinkTitle: 'Stuur aanmeldlink via WhatsApp',
    colBranding: 'Branding',
    defaultLogoTitle: 'Standaardlogo',
    activeFaviconTitle: 'Actief favicon',
    colQrMode: 'QR-modus',
    qrDynamic: 'Dynamisch',
    qrStatic: 'Statisch',
    colActions: 'Acties',
    actionViewDetails: 'Alle bedrijfsgegevens bekijken',
    actionAdmins: 'Admins & Wachtwoorden',
    actionActivate: 'Bedrijfstoegang activeren',
    actionSuspend: 'Toegang handmatig opschorten (blokkeert login & inklokken)',
    actionEdit: 'Bewerken',
    actionDelete: 'Verwijderen',
    loadingTenants: 'Klanten laden...',
    errorPrefix: 'Fout:',
    tableTitle: 'Actieve Klanten & Proefaccounts',
    searchPh: 'Zoeken op bedrijf, contact, telefoon, BTW...',
    accountsCount: (n) => `${n} accounts`,
    addTenantBtn: 'Klant handmatig toevoegen',
    modalSuspendTitle: 'Bedrijfstoegang opschorten',
    modalActivateTitle: 'Bedrijfstoegang activeren',
    confirmSuspendAsk: 'Weet u zeker dat u de toegang wilt opschorten voor bedrijf',
    suspendB1: 'Bedrijfsbeheerders kunnen niet langer inloggen op het platform.',
    suspendB2: 'Inklokregistraties van werknemers via Kiosk worden tijdelijk gestopt.',
    suspendB3: 'U kunt de toegang op elk moment met één klik opnieuw activeren.',
    confirmActivateAsk: 'Wilt u de toegang opnieuw activeren voor bedrijf',
    activateB1: 'Beheerders kunnen weer inloggen in het controlepaneel.',
    activateB2: 'Inklokregistraties van werknemers functioneren weer normaal.',
    cancel: 'Annuleren',
    suspending: 'Opschorten...',
    confirmSuspendBtn: 'Opschorting bevestigen',
    activating: 'Activeren...',
    confirmActivateBtn: 'Toegang activeren'
  },
  en: {
    navTenants: 'Clients',
    navHarvey: 'Harvey AI (SDR)',
    navRadar: 'Google Maps Radar',
    navTraffic: 'Traffic & Leads',
    navUsers: 'Admin Users',
    navLogs: 'Logs & Interventions',
    navSettings: 'Platform Settings',
    collapseMenu: 'Collapse menu',
    logout: 'Sign Out',
    buildDatePrefix: 'Date',
    toggleSidebar: 'Toggle sidebar menu',
    toggleTheme: 'Toggle theme',
    badgeSuspended: 'SUSPENDED',
    badgeDemoOnline: 'ONLINE DEMO (15 DAYS)',
    badgeSubOnline: 'ONLINE SUBSCRIPTION',
    badgeManualContract: 'DIRECT CONTRACT (MANUAL)',
    vatPrefix: 'VAT',
    subdomainPrefix: 'subdomain',
    close: 'Close',
    call: 'Call',
    noPhone: 'No phone number',
    whatsappTitle: 'Send login link via WhatsApp',
    adminsAndUsers: 'Admins & Users',
    secContact: 'Contact Person & Communications',
    unspecified: 'Unspecified',
    emailLabel: 'Email Address',
    secCompanyVat: 'Company & VAT / CBE',
    companyNameLabel: 'Company Name',
    vatNumLabel: 'VAT / CBE Number',
    vatValidated: 'VAT Validated',
    vatRegistered: 'Registered',
    billingAddrLabel: 'Registered / Billing Address',
    missingBillingAddr: 'Address missing',
    missingBillingAddrDesc: 'Billing address has not been provided yet.',
    secSubTerms: 'Subscription & Terms',
    accountTypeLabel: 'Account Type',
    accOnlineDemo: 'Online Account (15-day Trial)',
    accOnlineActive: 'Active Online Subscription',
    accManual: 'Manually Created Client (No online billing)',
    totalEmployeesLabel: 'Total Employees',
    employeesWord: 'employees',
    activeWordPlural: 'active',
    monthlyPricingLabel: 'Monthly Rate',
    perEmployeeSuffix: '€ / employee',
    validityLabel: 'Validity',
    untilPrefix: 'until',
    unlimited: 'Unlimited',
    unlimitedPerm: 'Unlimited (Permanent)',
    createdDateLabel: 'Created / Registered At',
    clientNotesTitle: 'Notes submitted by client:',
    openAdminPanel: (sub) => `Open Admin Panel (${sub}.qrtime.be)`,
    errUpdateStatus: 'Error updating status',
    errModifyStatus: 'Error modifying status',
    msgSuspended: (name) => `Company "${name}" has been suspended. User access and clock-ins are paused.`,
    msgReactivated: (name) => `Access for company "${name}" has been reactivated.`,
    errFetchTenants: 'Error fetching clients data',
    colCompanyVat: 'Company & VAT',
    stSuspendedShort: 'SUSPENDED',
    stExpiredShort: 'EXPIRED',
    stDemoShort: 'DEMO',
    stActiveShort: 'ACTIVE',
    stManualShort: 'MANUAL',
    expPrefix: 'exp.',
    expiredSincePrefix: 'expired',
    sincePrefix: 'since',
    viewDetailsTitle: 'View all company details',
    dupBadge: 'DUPLICATE',
    dupTitle: 'Same IP, VAT, or phone detected across multiple accounts',
    colEmployees: 'Employees',
    noEmployees: 'No employees',
    empSingular: 'active employee',
    empPlural: 'active employees',
    archivedSuffix: (n) => `+${n} archived`,
    colContactPhone: 'Contact & Phone',
    callPhoneTitle: 'Call phone',
    sendWaLinkTitle: 'Send login link on WhatsApp',
    colBranding: 'Branding',
    defaultLogoTitle: 'Default Logo',
    activeFaviconTitle: 'Active Favicon',
    colQrMode: 'QR Mode',
    qrDynamic: 'Dynamic',
    qrStatic: 'Static',
    colActions: 'Actions',
    actionViewDetails: 'View Full Company Details',
    actionAdmins: 'Admins & Passwords',
    actionActivate: 'Activate company access',
    actionSuspend: 'Manually suspend access (blocks login & clock-ins)',
    actionEdit: 'Edit',
    actionDelete: 'Delete',
    loadingTenants: 'Loading clients...',
    errorPrefix: 'Error:',
    tableTitle: 'Active Clients & Trials',
    searchPh: 'Search by company, contact, phone, VAT...',
    accountsCount: (n) => `${n} accounts`,
    addTenantBtn: 'Add Client Manually',
    modalSuspendTitle: 'Suspend Company Access',
    modalActivateTitle: 'Activate Company Access',
    confirmSuspendAsk: 'Are you sure you want to suspend access for',
    suspendB1: 'Company administrators will no longer be able to sign in.',
    suspendB2: 'Employee Kiosk clock-ins will be temporarily paused.',
    suspendB3: 'You can reactivate access anytime with a single click.',
    confirmActivateAsk: 'Do you want to reactivate access for',
    activateB1: 'Administrators will be able to sign in to their dashboard again.',
    activateB2: 'Employee clock-ins will resume normally.',
    cancel: 'Cancel',
    suspending: 'Suspending...',
    confirmSuspendBtn: 'Confirm Suspension',
    activating: 'Activating...',
    confirmActivateBtn: 'Activate Access'
  }
};

export default function AdminDashboard() {
  const { language } = useTranslation();
  const L = AD[language] || AD.fr;

  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : { nume: 'Admin', prenume: 'QR Time', email: 'admin@qrtime.be', role: 'Super Admin', avatar: null };
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    applyTenantTheme('#18181B');
  }, []);

  useEffect(() => {
    if (!selectedTenantForStatus) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedTenantForStatus(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedTenantForStatus]);

  useEffect(() => {
    const syncSession = async () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const isSuper = user && (user.role === 'SUPERADMIN' || user.role === 'Super Admin');

      if (!token || token === 'null' || token === 'undefined' || !isSuper) {
        try {
          const apiUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
          const res = await fetch(`${apiUrl}/api/auth/superadmin-session`);
          if (res.ok) {
            const data = await res.json();
            if (data.token) {
              localStorage.setItem('token', data.token);
              if (data.user) {
                localStorage.setItem('user', JSON.stringify(data.user));
                setCurrentUser(data.user);
              }
            }
          }
        } catch (e) {
          console.warn('Superadmin session auto-sync skipped:', e.message);
        }
      }
    };
    syncSession();
  }, []);

  const handleProfileUpdate = (updatedUser) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const navItems = [
    { name: L.navTenants, path: '/admin/dashboard', icon: Building2 },
    { name: L.navHarvey, path: '/admin/harvey', icon: Sparkles },
    { name: L.navRadar, path: '/admin/maps-radar', icon: MapPin },
    { name: L.navTraffic, path: '/admin/traffic', icon: TrendingUp },
    { name: L.navUsers, path: '/admin/users', icon: Users },
    { name: L.navLogs, path: '/admin/logs', icon: Activity },
    { name: L.navSettings, path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/admin/login';
  };

  return (
    <div className="min-h-screen flex transition-colors" style={{ background: 'var(--ui-canvas-mesh)' }}>
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 ui-sheet-backdrop z-40 md:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${sidebarOpen ? 'translate-x-0 w-60 shadow-2xl' : '-translate-x-full w-60'} md:translate-x-0 md:sticky md:top-0 md:h-screen md:self-start ${sidebarOpen ? 'md:w-56' : 'md:w-20'} ui-glass-sidebar border-r border-[var(--ui-separator)] transition-all duration-300 flex flex-col shrink-0 overflow-hidden`}>
        <div className={`h-16 shrink-0 flex items-center ${sidebarOpen ? 'justify-between px-5' : 'justify-center px-2'} border-b border-[var(--ui-separator)]`}>
          {sidebarOpen ? (
            <>
              <Link to="/admin/dashboard" className="flex items-center gap-2.5 overflow-hidden group">
                <div className="relative w-8 h-8 rounded-xl ui-accent-solid flex items-center justify-center shrink-0 overflow-hidden">
                  <div className="animate-qr-breathe">
                    <QrCode size={18} />
                  </div>
                  <div
                    className="absolute left-1 right-1 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_8px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-black text-base text-slate-900 dark:text-white tracking-tight leading-none">
                    QR <span className="ui-accent-text">Time</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-0.5">
                    Admin
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                title={L.collapseMenu}
                aria-label={L.collapseMenu}
              >
                <Menu size={18} />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center">
              <Link to="/admin/dashboard" className="relative w-9 h-9 rounded-xl ui-accent-solid flex items-center justify-center shrink-0 overflow-hidden" title="QR Time">
                <div className="animate-qr-breathe">
                  <QrCode size={20} />
                </div>
                <div
                  className="absolute left-1 right-1 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_8px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                />
              </Link>
            </div>
          )}
        </div>

        <nav className="flex-1 min-h-0 p-3 space-y-1 overflow-y-auto overflow-x-hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                target={item.targetBlank ? '_blank' : undefined}
                rel={item.targetBlank ? 'noreferrer' : undefined}
                onClick={() => {
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                title={!sidebarOpen ? item.name : undefined}
                className={`flex items-center ${sidebarOpen ? 'space-x-3 px-3.5' : 'justify-center px-0'} h-10 rounded-xl transition-all ${
                  isActive
                    ? 'ui-accent-badge font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white font-medium'
                }`}
              >
                <Icon size={19} className={isActive ? 'ui-accent-text shrink-0' : 'text-slate-400 shrink-0'} />
                {sidebarOpen && <span className="truncate text-sm">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-700 shrink-0 space-y-2">
          <Link
            to="/admin/login"
            onClick={handleLogout}
            title={!sidebarOpen ? L.logout : undefined}
            className={`flex items-center ${sidebarOpen ? 'space-x-3 px-3.5' : 'justify-center px-0'} h-10 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors font-medium text-sm`}
          >
            <LogOut size={19} className="shrink-0" />
            {sidebarOpen && <span className="truncate">{L.logout}</span>}
          </Link>

          {sidebarOpen ? (
            <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 select-none">
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                <span className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 shadow-xs" />
                  <span className="font-bold text-slate-800 dark:text-slate-200 tabular-nums">Build #{BUILD_INFO.buildNumber}</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] text-slate-600 dark:text-slate-300 font-bold shrink-0 whitespace-nowrap">
                  {BUILD_INFO.commitHash || 'main'}
                </span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate whitespace-nowrap font-medium tabular-nums" title={BUILD_INFO.buildDate}>
                {L.buildDatePrefix}: {BUILD_INFO.buildDate}
              </div>
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center py-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-default select-none tabular-nums"
              title={`Build #${BUILD_INFO.buildNumber} (${BUILD_INFO.commitHash}) • ${L.buildDatePrefix}: ${BUILD_INFO.buildDate}`}
            >
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                #{BUILD_INFO.buildNumber}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sticky top-0 ui-glass-toolbar border-b border-[var(--ui-separator)] flex items-center justify-between px-2.5 sm:px-4 md:px-8 gap-2 shrink-0 z-20 transition-colors">
          <div className="flex items-center gap-1.5 sm:gap-3 md:hidden min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center -ml-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer touch-manipulation shrink-0"
              title={L.toggleSidebar}
              aria-label={L.toggleSidebar}
            >
              <Menu size={22} />
            </button>
            <Link to="/admin/dashboard" className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <div className="relative w-7 h-7 rounded-lg ui-accent-solid flex items-center justify-center shrink-0 overflow-hidden">
                <div className="animate-qr-breathe">
                  <QrCode size={16} />
                </div>
                <div
                  className="absolute left-0.5 right-0.5 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_6px_1.5px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                />
              </div>
              <span className="font-black text-sm sm:text-base text-slate-900 dark:text-white tracking-tight whitespace-nowrap truncate">
                QR <span className="ui-accent-text">Time</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-1 sm:gap-3 md:gap-5 ml-auto shrink-0">
            {/* Language Switcher */}
            <div className="sm:hidden shrink-0">
              <LanguageToggle variant="compact" />
            </div>
            <div className="hidden sm:block shrink-0">
              <LanguageToggle />
            </div>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none cursor-pointer touch-manipulation shrink-0"
              title={L.toggleTheme}
              aria-label={L.toggleTheme}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div 
              className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 p-1 sm:p-1.5 rounded-full md:rounded-lg md:pr-4 transition-colors shrink-0"
              onClick={() => setIsProfileModalOpen(true)}
            >
              <div className="text-right hidden md:block">
                <div className="text-sm font-bold text-slate-800 dark:text-white">
                  {currentUser.nume} {currentUser.prenume}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {currentUser.role || 'Super Admin'}
                </div>
              </div>
              {currentUser.avatar ? (
                <img 
                  src={currentUser.avatar} 
                  alt="Profile" 
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-slate-200 dark:border-slate-700 object-cover bg-white" 
                />
              ) : (
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-800 dark:bg-slate-600 flex items-center justify-center text-white text-xs sm:text-sm font-bold shadow-sm">
                  {(currentUser.nume?.[0] || '')}{(currentUser.prenume?.[0] || '')}
                </div>
              )}
            </div>
          </div>
        </header>
        
        <main className="flex-1 p-3 sm:p-4 md:p-5 overflow-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/dashboard" element={<TenantsList defaultTab="tenants" />} />
            <Route path="/harvey" element={<TenantsList defaultTab="harvey" />} />
            <Route path="/maps-radar" element={<TenantsList defaultTab="radar" />} />
            <Route path="/traffic" element={<TrafficAnalyticsView />} />
            <Route path="/analytics" element={<TrafficAnalyticsView />} />
            <Route path="/logs" element={<LoginLogs />} />
            <Route path="/login-logs" element={<LoginLogs />} />
          </Routes>
        </main>
        <ProfileModal 
          isOpen={isProfileModalOpen} 
          onClose={() => setIsProfileModalOpen(false)} 
          user={currentUser} 
          onSave={handleProfileUpdate}
        />
      </div>
    </div>
  );
}

const formatCuiDisplay = (rawCui, isVatPayer) => {
  if (!rawCui) return '';
  const trimmed = String(rawCui).trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 13) {
    return digits; // Persoană Fizică (CNP)
  }
  const upper = trimmed.toUpperCase();
  return upper;
};

const isCuiVatPayer = (rawCui, isVatPayer) => {
  if (!rawCui) return false;
  return Boolean(isVatPayer);
};

function TenantDetailsModal({ tenant, onClose, onTenantUpdated, onManageAdmins }) {
  const { language, locale } = useTranslation();
  const L = AD[language] || AD.fr;

  const [activeTenant, setActiveTenant] = useState(tenant);

  useEffect(() => {
    setActiveTenant(tenant);
  }, [tenant]);

  if (!tenant || !activeTenant) return null;

  const dateLocale = locale || 'fr-BE';
  const cleanPhone = activeTenant.contact_phone ? String(activeTenant.contact_phone).replace(/[^0-9+]/g, '') : '';
  const waPhone = cleanPhone.startsWith('0') ? '32' + cleanPhone.slice(1) : cleanPhone.replace('+', '');
  const isOnline = Boolean(activeTenant.is_online_registration || activeTenant.terms_accepted_at);
  const isSuspended = activeTenant.subscription_status === 'SUSPENDED';
  const isDemo = isOnline && (activeTenant.subscription_status === 'DEMO' || !activeTenant.subscription_status);
  const createdDate = activeTenant.created_at ? new Date(activeTenant.created_at).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
  const expiresDate = activeTenant.demo_expires_at ? new Date(activeTenant.demo_expires_at).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short', year: 'numeric' }) : null;

  let hostname = window.location.hostname;
  if (hostname.startsWith('admin.')) hostname = hostname.replace('admin.', '');
  if (hostname.startsWith('www.')) hostname = hostname.replace('www.', '');
  const isLocal = hostname === 'localhost' || hostname.endsWith('.localhost') || hostname === '127.0.0.1';
  const port = window.location.port ? `:${window.location.port}` : '';
  const tenantBase = isLocal ? `${activeTenant.subdomain}.localhost${port}` : `${activeTenant.subdomain}.qrtime.be`;
  const adminUrl = isLocal ? `http://${tenantBase}/admin/login` : `https://${tenantBase}/admin/login`;
  const universalLoginUrl = isLocal
    ? `http://localhost${port}/login?tenant=${activeTenant.subdomain}${activeTenant.contact_email ? `&email=${encodeURIComponent(activeTenant.contact_email)}` : ''}`
    : `https://qrtime.be/login?tenant=${activeTenant.subdomain}${activeTenant.contact_email ? `&email=${encodeURIComponent(activeTenant.contact_email)}` : ''}`;

  const waLoginMessage = encodeURIComponent(
    `Bonjour ${activeTenant.contact_name || activeTenant.nume},\n\n` +
    `Voici le lien de connexion à votre espace QR Time :\n` +
    `Lien : ${universalLoginUrl}\n` +
    (activeTenant.contact_email ? `Email : ${activeTenant.contact_email}\n` : '') +
    `\nVotre espace est prêt.`
  );
  const waUrlWithLogin = `https://wa.me/${waPhone}?text=${waLoginMessage}`;

  return (
    <div className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="ui-sheet rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto relative p-6 sm:p-7 text-left overscroll-contain">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase whitespace-nowrap shrink-0 ${
                isSuspended
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                  : isDemo
                    ? 'ui-accent-badge'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
              }`}>
                {isSuspended ? L.badgeSuspended : isOnline ? (isDemo ? L.badgeDemoOnline : L.badgeSubOnline) : L.badgeManualContract}
              </span>
              {activeTenant.cui && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 ${
                  isCuiVatPayer(activeTenant.cui, activeTenant.is_vat_payer)
                    ? 'ui-accent-badge'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                  {L.vatPrefix}: {formatCuiDisplay(activeTenant.cui, activeTenant.is_vat_payer)}
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {activeTenant.nume}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {L.subdomainPrefix}: {activeTenant.subdomain}.qrtime.be
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={L.close}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-5">
          {activeTenant.contact_phone ? (
            <>
              <a
                href={`tel:${cleanPhone}`}
                className="ui-btn-primary flex items-center justify-center gap-1.5 py-2.5 px-3 font-bold text-xs whitespace-nowrap shrink-0"
              >
                <Phone size={14} className="shrink-0" />
                <span>{L.call}</span>
              </a>
              <a
                href={waUrlWithLogin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors whitespace-nowrap shrink-0"
                title={L.whatsappTitle}
              >
                <MessageSquare size={14} className="shrink-0" />
                <span>WhatsApp</span>
              </a>
            </>
          ) : (
            <div className="col-span-2 py-2.5 px-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs text-center font-medium whitespace-nowrap shrink-0">
              {L.noPhone}
            </div>
          )}
          {activeTenant.contact_email && (
            <a
              href={`mailto:${activeTenant.contact_email}`}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <Mail size={14} className="shrink-0" />
              <span>Email</span>
            </a>
          )}
          {onManageAdmins && (
            <button
              type="button"
              onClick={() => onManageAdmins(activeTenant)}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 border border-slate-200 dark:border-slate-700 shadow-xs"
            >
              <ShieldCheck size={14} className="shrink-0 ui-accent-text" />
              <span>{L.adminsAndUsers}</span>
            </button>
          )}
        </div>

        {/* Info Grid */}
        <div className="space-y-4 text-xs">
          {/* Contact Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
            <div className="font-bold uppercase tracking-wider text-[11px] text-slate-500 dark:text-slate-400">
              {L.secContact}
            </div>
            <div className="grid grid-cols-2 gap-3 text-slate-700 dark:text-slate-200">
              <div className="min-w-0">
                <span className="text-slate-400 block text-[10px]">{L.adminsAndUsers}</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {activeTenant.contact_name || L.unspecified}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-slate-400 block text-[10px]">{L.colContactPhone}</span>
                <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                  {activeTenant.contact_phone || '—'}
                </span>
              </div>
              <div className="col-span-2 min-w-0">
                <span className="text-slate-400 block text-[10px]">{L.emailLabel}</span>
                <span className="font-semibold text-slate-900 dark:text-white break-all">
                  {activeTenant.contact_email || '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Fiscal & Address Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold uppercase tracking-wider text-[11px] text-slate-500 dark:text-slate-400">
                {L.secCompanyVat}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-slate-700 dark:text-slate-200">
              <div className="min-w-0">
                <span className="text-slate-400 block text-[10px]">{L.companyNameLabel}</span>
                <span className="font-bold text-slate-900 dark:text-white">{activeTenant.nume}</span>
              </div>
              <div className="min-w-0">
                <span className="text-slate-400 block text-[10px]">{L.vatNumLabel}</span>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                    {activeTenant.cui ? formatCuiDisplay(activeTenant.cui, activeTenant.is_vat_payer) : L.unspecified}
                  </span>
                  {activeTenant.cui && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${
                      isCuiVatPayer(activeTenant.cui, activeTenant.is_vat_payer)
                        ? 'ui-accent-badge'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                      {isCuiVatPayer(activeTenant.cui, activeTenant.is_vat_payer) ? L.vatValidated : L.vatRegistered}
                    </span>
                  )}
                </div>
              </div>
              <div className="col-span-2 min-w-0">
                <div className="flex items-center justify-between mb-0.5 gap-2">
                  <span className="text-slate-400 block text-[10px]">{L.billingAddrLabel}</span>
                  {!activeTenant.billing_address && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[10px] font-bold whitespace-nowrap shrink-0">
                      {L.missingBillingAddr}
                    </span>
                  )}
                </div>
                <div className="font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeTenant.billing_address || (
                    <span className="text-slate-400 italic">
                      {L.missingBillingAddrDesc}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card Abonament & Status */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
            <div className="font-bold uppercase tracking-wider text-[11px] text-slate-500 dark:text-slate-400">
              {L.secSubTerms}
            </div>
            <div className="grid grid-cols-2 gap-3 text-slate-700 dark:text-slate-200 tabular-nums">
              <div>
                <span className="text-slate-400 block text-[10px]">{L.accountTypeLabel}</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {isOnline ? (isDemo ? L.accOnlineDemo : L.accOnlineActive) : L.accManual}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{L.totalEmployeesLabel}</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {activeTenant.total_employees_count != null ? activeTenant.total_employees_count : (activeTenant.active_employees_count || 0)} {L.employeesWord} ({activeTenant.active_employees_count || 0} {L.activeWordPlural})
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{L.monthlyPricingLabel}</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {parseFloat(activeTenant.price_per_employee || 0).toFixed(2)} {L.perEmployeeSuffix}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{L.validityLabel}</span>
                <span className="font-semibold ui-accent-text">
                  {isOnline ? (expiresDate ? `${L.untilPrefix} ${expiresDate}` : L.unlimited) : L.unlimitedPerm}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block text-[10px]">{L.createdDateLabel}</span>
                <span className="font-medium text-slate-600 dark:text-slate-300">{createdDate}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {activeTenant.registration_notes && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-300">
              <span className="font-bold block text-[11px] uppercase tracking-wider mb-1">{L.clientNotesTitle}</span>
              <p className="italic">{activeTenant.registration_notes}</p>
            </div>
          )}

          {/* Admin Panel Direct Link */}
          <div className="pt-2">
            <a
              href={adminUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn-secondary w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full font-bold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ExternalLink size={14} className="ui-accent-text shrink-0" />
              <span className="ui-accent-text">{L.openAdminPanel(activeTenant.subdomain)}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function TenantsList({ defaultTab = 'tenants' }) {
  const { language, locale } = useTranslation();
  const L = AD[language] || AD.fr;
  const dateLocale = locale || 'fr-BE';

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [initialLeadForCreate, setInitialLeadForCreate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTenantForAdmins, setSelectedTenantForAdmins] = useState(null);
  const [selectedTenantForEdit, setSelectedTenantForEdit] = useState(null);
  const [selectedTenantForDetails, setSelectedTenantForDetails] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [harveyCount, setHarveyCount] = useState(0);
  const [selectedTenantForStatus, setSelectedTenantForStatus] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const handleToggleTenantStatus = async (tenant, targetStatus) => {
    setStatusUpdating(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const res = await fetch(`${baseUrl}/api/tenants/${tenant.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus })
      });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || L.errUpdateStatus);
      }
      setData(prev => prev.map(t => t.id === tenant.id ? { ...t, subscription_status: targetStatus } : t));
      setSelectedTenantForStatus(null);
      setToastMessage({
        type: 'success',
        text: targetStatus === 'SUSPENDED'
          ? L.msgSuspended(tenant.nume)
          : L.msgReactivated(tenant.nume)
      });
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err) {
      setToastMessage({
        type: 'error',
        text: err.message || L.errModifyStatus
      });
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setStatusUpdating(false);
    }
  };

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const fetchHarveyCount = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/admin/harvey/stats`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.stats) {
          setHarveyCount(json.stats.totalLeads || 0);
        }
      }
    } catch (e) {}
  };

  useEffect(() => {
    fetchHarveyCount();
  }, [activeTab]);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants`);
      if (!res.ok) throw new Error(L.errFetchTenants);
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const columns = [
    {
      key: 'nume',
      label: L.colCompanyVat,
      render: (row) => {
        let hostname = window.location.hostname;
        if (hostname.startsWith('admin.')) hostname = hostname.replace('admin.', '');
        if (hostname.startsWith('www.')) hostname = hostname.replace('www.', '');
        const isLocal = hostname === 'localhost' || hostname.endsWith('.localhost') || hostname === '127.0.0.1';
        const port = window.location.port ? `:${window.location.port}` : '';
        const tenantBase = isLocal ? `${row.subdomain}.localhost${port}` : `${row.subdomain}.qrtime.be`;
        const adminUrl = isLocal ? `http://${tenantBase}/admin/login` : `https://${tenantBase}/admin/login`;

        const isOnline = Boolean(row.is_online_registration || row.terms_accepted_at);
        const isSuspended = row.subscription_status === 'SUSPENDED';
        const isDemo = isOnline && (row.subscription_status === 'DEMO' || !row.subscription_status);
        const isDemoExpired = isDemo && row.demo_expires_at && new Date(row.demo_expires_at) < new Date();
        const dateStr = row.created_at ? new Date(row.created_at).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short' }) : '';
        const demoExpiresStr = row.demo_expires_at ? new Date(row.demo_expires_at).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short' }) : null;

        let statusLabel = isOnline ? L.stActiveShort : L.stManualShort;
        let statusDotColor = 'bg-emerald-500';
        let statusSubtext = dateStr ? `${L.sincePrefix} ${dateStr}` : '';

        if (isSuspended) {
          statusLabel = L.stSuspendedShort;
          statusDotColor = 'bg-rose-500';
          statusSubtext = L.badgeSuspended;
        } else if (isDemoExpired) {
          statusLabel = L.stExpiredShort;
          statusDotColor = 'bg-amber-500';
          statusSubtext = `${L.expiredSincePrefix} ${demoExpiresStr}`;
        } else if (isDemo) {
          statusLabel = L.stDemoShort;
          statusDotColor = 'bg-[var(--tenant-accent)]';
          statusSubtext = demoExpiresStr ? `${L.expPrefix} ${demoExpiresStr}` : (dateStr ? `${L.sincePrefix} ${dateStr}` : '');
        }

        return (
          <div className="flex flex-col gap-0.5 whitespace-nowrap">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <button
                type="button"
                onClick={() => setSelectedTenantForDetails(row)}
                className="font-bold text-slate-900 dark:text-white hover:text-[var(--tenant-accent-text)] text-left transition-colors cursor-pointer whitespace-nowrap text-xs sm:text-sm"
                title={L.viewDetailsTitle}
              >
                {row.nume}
              </button>

              {/* Status Pill */}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDotColor}`}></span>
                <span>{statusLabel}</span>
              </span>

              {/* VAT Pill */}
              {row.cui && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap shrink-0 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 tabular-nums">
                  {formatCuiDisplay(row.cui, row.is_vat_payer)}
                </span>
              )}

              {/* Duplicate Suspect */}
              {row.is_suspect_duplicate && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0"
                  title={L.dupTitle}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span>{L.dupBadge}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[11px] whitespace-nowrap">
              <a
                href={adminUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-accent-text hover:underline flex items-center gap-1 font-medium whitespace-nowrap"
              >
                <span>{row.subdomain}.qrtime.be</span>
                <ExternalLink size={10} />
              </a>
              {statusSubtext && (
                <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                  &bull; {statusSubtext}
                </span>
              )}
            </div>
          </div>
        );
      }
    },
    {
      key: 'employees',
      label: L.colEmployees,
      render: (row) => {
        const total = row.total_employees_count != null ? parseInt(row.total_employees_count, 10) : (row.active_employees_count || 0);
        const active = row.active_employees_count != null ? parseInt(row.active_employees_count, 10) : 0;
        const archived = Math.max(0, total - active);

        if (total === 0) {
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0">
              <Users size={12} className="opacity-40 shrink-0" />
              <span>{L.noEmployees}</span>
            </span>
          );
        }

        return (
          <div className="flex flex-col gap-0.5 whitespace-nowrap shrink-0 tabular-nums">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 w-fit bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <Users size={12} className="text-slate-400 shrink-0" />
              <span>{active} {active === 1 ? L.empSingular : L.empPlural}</span>
            </span>
            {archived > 0 && (
              <span className="text-[10px] text-slate-400 whitespace-nowrap pl-1">
                {L.archivedSuffix(archived)}
              </span>
            )}
          </div>
        );
      }
    },
    {
      key: 'contact',
      label: L.colContactPhone,
      render: (row) => {
        const cleanPhone = row.contact_phone ? String(row.contact_phone).replace(/[^0-9+]/g, '') : '';
        const waPhone = cleanPhone.startsWith('0') ? '32' + cleanPhone.slice(1) : cleanPhone.replace('+', '');
        const hasContact = row.contact_name || row.contact_phone || row.contact_email;

        if (!hasContact) {
          return <span className="text-slate-400 text-xs italic">{L.unspecified}</span>;
        }

        const loginUrl = `https://qrtime.be/login?tenant=${row.subdomain}${row.contact_email ? `&email=${encodeURIComponent(row.contact_email)}` : ''}`;
        const waRowMessage = encodeURIComponent(
          `Bonjour ${row.contact_name || row.nume},\n\n` +
          `Voici le lien de connexion à votre espace QR Time :\n` +
          `Lien : ${loginUrl}\n` +
          (row.contact_email ? `Email : ${row.contact_email}\n` : '') +
          `\nVotre espace est prêt.`
        );
        const waRowUrl = `https://wa.me/${waPhone}?text=${waRowMessage}`;

        return (
          <div className="flex flex-col gap-0.5 text-xs whitespace-nowrap">
            {row.contact_name && (
              <div className="font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                {row.contact_name}
              </div>
            )}
            {row.contact_phone && (
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <a
                  href={`tel:${cleanPhone}`}
                  className="font-medium ui-accent-text hover:underline flex items-center gap-1 whitespace-nowrap"
                  title={L.callPhoneTitle}
                >
                  <Phone size={11} />
                  <span>{row.contact_phone}</span>
                </a>
                <a
                  href={waRowUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-600 hover:text-emerald-700 transition-colors"
                  title={L.sendWaLinkTitle}
                >
                  <MessageSquare size={12} />
                </a>
              </div>
            )}
            {row.contact_email && (
              <a
                href={`mailto:${row.contact_email}`}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 truncate max-w-[150px] flex items-center gap-1 text-[11px]"
                title={row.contact_email}
              >
                <Mail size={10} className="shrink-0" />
                <span className="truncate">{row.contact_email}</span>
              </a>
            )}
          </div>
        );
      }
    },
    {
      key: 'branding',
      label: L.colBranding,
      sortable: false,
      render: (row) => {
        const resolvedFav = resolveFaviconUrl(row.favicon_url);
        return (
          <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
            {row.logo_url ? (
              <div
                className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 bg-white shadow-xs overflow-hidden flex items-center justify-center shrink-0"
                title={`Logo: ${row.nume}`}
              >
                <img
                  src={row.logo_url.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${row.logo_url}` : row.logo_url}
                  alt={row.nume}
                  className="w-full h-full object-contain p-0.5"
                  onError={(e) => {
                    if (!e.currentTarget.src.includes('/logo_default_tenant.png')) {
                      e.currentTarget.src = '/logo_default_tenant.png';
                    }
                  }}
                />
              </div>
            ) : (
              <div
                className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 bg-white shadow-xs overflow-hidden flex items-center justify-center shrink-0"
                title={L.defaultLogoTitle}
              >
                <img
                  src="/logo_default_tenant.png"
                  alt="QR Time"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
            )}

            {resolvedFav && (
              <div
                className="w-5 h-5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs flex items-center justify-center shrink-0"
                title={L.activeFaviconTitle}
              >
                <img
                  src={resolvedFav}
                  alt="Favicon"
                  className="w-3.5 h-3.5 object-contain"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}
          </div>
        );
      }
    },
    {
      key: 'mod_qr',
      label: L.colQrMode,
      render: (row) => {
        const isDynamic = String(row.mod_qr || '').toUpperCase() === 'DYNAMIC';
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 tabular-nums">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isDynamic ? 'bg-[var(--tenant-accent)]' : 'bg-slate-400'}`}></span>
            <span>{isDynamic ? L.qrDynamic : L.qrStatic}</span>
            <span className="text-[10px] text-slate-400">({row.raza_gps || 100}m)</span>
          </span>
        );
      }
    },
    {
      key: 'actions',
      label: L.colActions,
      sortable: false,
      render: (row) => (
        <div className="flex justify-end gap-1 whitespace-nowrap shrink-0">
          <button
            type="button"
            className="w-7 h-7 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[var(--tenant-accent-text)] transition-colors cursor-pointer shrink-0"
            onClick={() => setSelectedTenantForDetails(row)}
            title={L.actionViewDetails}
            aria-label={L.actionViewDetails}
          >
            <Eye size={13} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="w-7 h-7 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-colors cursor-pointer shrink-0"
            onClick={() => setSelectedTenantForAdmins(row)}
            title={L.actionAdmins}
            aria-label={L.actionAdmins}
          >
            <Users size={13} strokeWidth={2} />
          </button>
          {row.subscription_status === 'SUSPENDED' ? (
            <button
              type="button"
              className="w-7 h-7 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 transition-colors cursor-pointer shrink-0"
              onClick={() => setSelectedTenantForStatus({
                tenant: row,
                targetStatus: (row.demo_expires_at && new Date(row.demo_expires_at) > new Date()) ? 'DEMO' : 'ACTIVE'
              })}
              title={L.actionActivate}
              aria-label={L.actionActivate}
            >
              <Power size={13} strokeWidth={2.2} />
            </button>
          ) : (
            <button
              type="button"
              className="w-7 h-7 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
              onClick={() => setSelectedTenantForStatus({
                tenant: row,
                targetStatus: 'SUSPENDED'
              })}
              title={L.actionSuspend}
              aria-label={L.actionSuspend}
            >
              <PowerOff size={13} strokeWidth={2} />
            </button>
          )}
          <button
            type="button"
            className="w-7 h-7 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[var(--tenant-accent-text)] transition-colors cursor-pointer shrink-0"
            onClick={() => {
              setSelectedTenantForEdit(row);
              setIsModalOpen(true);
            }}
            title={L.actionEdit}
            aria-label={L.actionEdit}
          >
            <Pencil size={13} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="w-7 h-7 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
            onClick={() => console.log('Delete', row.id)}
            title={L.actionDelete}
            aria-label={L.actionDelete}
          >
            <Trash2 size={13} strokeWidth={2} />
          </button>
        </div>
      )
    }
  ];

  if (loading) return <div className="p-8 text-center text-slate-500">{L.loadingTenants}</div>;
  if (error) return <div className="p-8 text-center text-red-500">{L.errorPrefix} {error}</div>;

  return (
    <>
      {activeTab === 'harvey' ? (
        <HarveySdrView
          onConvertToTenant={(lead) => {
            setInitialLeadForCreate(lead);
            setSelectedTenantForEdit(null);
            setIsModalOpen(true);
          }}
        />
      ) : activeTab === 'radar' ? (
        <GoogleMapsRadarView
          onConvertToTenant={(lead) => {
            setInitialLeadForCreate(lead);
            setSelectedTenantForEdit(null);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <DataTable
          title={L.tableTitle}
          data={data}
          columns={columns}
          searchPlaceholder={L.searchPh}
          headerActions={
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 whitespace-nowrap shrink-0 tabular-nums">
                {L.accountsCount(data.length)}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('harvey')}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-full ui-btn-secondary font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              >
                <Sparkles size={14} className="ui-accent-text shrink-0" />
                <span>Harvey AI ({harveyCount})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedTenantForEdit(null);
                  setInitialLeadForCreate(null);
                  setIsModalOpen(true);
                }}
                className="ui-btn-primary text-xs font-bold"
              >
                {L.addTenantBtn}
              </button>
            </div>
          }
        />
      )}

      {isModalOpen && (
        <CreateTenantModal
          onClose={() => {
            setIsModalOpen(false);
            setInitialLeadForCreate(null);
          }}
          onTenantCreated={async () => {
            fetchTenants();
            if (initialLeadForCreate?.id) {
              try {
                const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
                await fetch(`${baseUrl}/api/admin/harvey/leads/${initialLeadForCreate.id}/convert`, { method: 'POST' });
              } catch (e) {}
            }
          }}
          editTenant={selectedTenantForEdit}
          initialLead={initialLeadForCreate}
        />
      )}

      <TenantAdminsModal
        isOpen={!!selectedTenantForAdmins}
        onClose={() => setSelectedTenantForAdmins(null)}
        tenant={selectedTenantForAdmins}
      />

      <TenantDetailsModal
        tenant={selectedTenantForDetails}
        onClose={() => setSelectedTenantForDetails(null)}
        onTenantUpdated={fetchTenants}
        onManageAdmins={(t) => {
          setSelectedTenantForDetails(null);
          setSelectedTenantForAdmins(t);
        }}
      />

      {/* Status Confirmation Modal */}
      {selectedTenantForStatus && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedTenantForStatus(null); }}
        >
          <div className="ui-sheet rounded-2xl max-w-md w-full p-6 space-y-4 overscroll-contain">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  selectedTenantForStatus.targetStatus === 'SUSPENDED'
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                    : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                }`}>
                  {selectedTenantForStatus.targetStatus === 'SUSPENDED' ? (
                    <PowerOff size={20} />
                  ) : (
                    <Power size={20} />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">
                    {selectedTenantForStatus.targetStatus === 'SUSPENDED'
                      ? L.modalSuspendTitle
                      : L.modalActivateTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {selectedTenantForStatus.tenant.nume}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTenantForStatus(null)}
                aria-label={L.close}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedTenantForStatus.targetStatus === 'SUSPENDED' ? (
                <>
                  {L.confirmSuspendAsk} <strong className="text-slate-900 dark:text-white">{selectedTenantForStatus.tenant.nume}</strong>?
                  <div className="mt-2 text-rose-600 dark:text-rose-400 font-semibold space-y-1">
                    <div>&bull; {L.suspendB1}</div>
                    <div>&bull; {L.suspendB2}</div>
                    <div>&bull; {L.suspendB3}</div>
                  </div>
                </>
              ) : (
                <>
                  {L.confirmActivateAsk} <strong className="text-slate-900 dark:text-white">{selectedTenantForStatus.tenant.nume}</strong>?
                  <div className="mt-2 text-emerald-600 dark:text-emerald-400 font-semibold space-y-1">
                    <div>&bull; {L.activateB1}</div>
                    <div>&bull; {L.activateB2}</div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={statusUpdating}
                onClick={() => setSelectedTenantForStatus(null)}
                className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {L.cancel}
              </button>
              <button
                type="button"
                disabled={statusUpdating}
                onClick={() => handleToggleTenantStatus(selectedTenantForStatus.tenant, selectedTenantForStatus.targetStatus)}
                className={`px-5 py-2 rounded-full text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  selectedTenantForStatus.targetStatus === 'SUSPENDED'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {statusUpdating && <RefreshCw size={13} className="animate-spin shrink-0" />}
                <span>
                  {selectedTenantForStatus.targetStatus === 'SUSPENDED'
                    ? (statusUpdating ? L.suspending : L.confirmSuspendBtn)
                    : (statusUpdating ? L.activating : L.confirmActivateBtn)}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Feedback Toast */}
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-300 ${
          toastMessage.type === 'success'
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-100 dark:border-emerald-800'
            : 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-100 dark:border-rose-800'
        }`}>
          {toastMessage.type === 'success' ? (
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label={L.close}
            className="ml-2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </>
  );
}
