import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route, Link, Navigate } from 'react-router-dom';
import { 
  QrCode, Users, LogOut, Menu, X, Info, MapPin, Sun, Moon, CreditCard, 
  CalendarDays, FileSpreadsheet, Globe, Map, BookOpenCheck, BookOpen, Calculator, 
  CalendarClock, ScanFace, MessageSquare, Wrench, Table, ChevronDown,
  Bell, LogIn, Briefcase, Clock, User, PanelLeftClose, PanelLeftOpen, ChevronRight, Settings,
  Activity, AlertCircle, RefreshCw, ExternalLink, PowerOff
} from 'lucide-react';
import TenantSettingsModal from '../../components/TenantSettingsModal';

const getAvatarUrl = (avatarPath, firstName, lastName) => {
  if (avatarPath && !avatarPath.includes('default-avatar')) {
    if (avatarPath.startsWith('http')) return avatarPath;
    const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
    return `${baseUrl}${avatarPath}`;
  }
  return null;
};
import EmployeesList from '../../components/EmployeesList';
import TimesheetReport from '../../components/TimesheetReport';
import DashboardCharts from '../../components/DashboardCharts';
import EmployeeProfile from '../../components/EmployeeProfile';
import LocationsList from '../../components/LocationsList';
import UpsellLock from '../../components/UpsellLock';
import QrSelector from './QrSelector';
import RolesList from './RolesList';
import ShiftsModule from './shifts/ShiftsModule';
import LeavesModule from './leaves/LeavesModule';
import GeofenceModule from './geofence/GeofenceModule';
import OfflineModule from './offline/OfflineModule';
import BillingModule from './billing/BillingModule';
import ErpModule from './erp/ErpModule';
import FaceRecognitionModule from './face_recognition/FaceRecognitionModule';
import WhatsappModule from './whatsapp/WhatsappModule';
import AssetsModule from './assets/AssetsModule';
import TenantLogsModule from './logs/TenantLogsModule';
import { QRCodeSVG } from 'qrcode.react';
import { updatePageFavicon } from '../../utils/favicon';
import { applyTenantTheme } from '../../utils/theme';
import LanguageToggle from '../../components/LanguageToggle';
import { useTranslation } from '../../utils/i18n.jsx';
import AiHelpAssistant from '../../components/AiHelpAssistant';

export default function TenantDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language, setLanguage } = useTranslation();
  const [tenantInfo, setTenantInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('tenant_sidebar_collapsed') === 'true';
  });

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('tenant_sidebar_collapsed', String(next));
      return next;
    });
  };
  const [pendingNotifs, setPendingNotifs] = useState([]);
  const [dismissedNotifs, setDismissedNotifs] = useState(new Set());
  const [shiftsExpanded, setShiftsExpanded] = useState(() => location.pathname.startsWith('/admin/shifts'));
  const [liveScans, setLiveScans] = useState([]);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  useEffect(() => {
    if (location.pathname.startsWith('/admin/shifts')) {
      setShiftsExpanded(true);
    }
  }, [location.pathname]);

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

  // Implicitly keep FR as default language unless user picked another supported language
  useEffect(() => {
    if (tenantInfo?.tenant) {
      const explicit = localStorage.getItem('app_language_explicit');
      if (explicit !== 'true' && language !== 'fr') {
        setLanguage('fr', false);
      }
    }
  }, [tenantInfo, language, setLanguage]);

  const fetchInfo = async (retryCount = 0) => {
    try {
      let token = localStorage.getItem('token');
      if (!token && typeof window !== 'undefined') {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          const qToken = urlParams.get('token');
          if (qToken) {
            token = qToken;
            localStorage.setItem('token', qToken);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        } catch {}
      }
      if (!token) {
        navigate('/admin/login');
        return;
      }

      let apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenant/dashboard/info`;
      
      let res;
      try {
        res = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (netErr) {
        // Fallback la proxy relativ /api dacă apelul direct a eșuat
        res = await fetch('/api/tenant/dashboard/info', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      }
      
      if (res.status === 401 || res.status === 403) {
        localStorage.clear();
        navigate('/admin/login');
        return;
      }
      
      if (!res.ok) throw new Error(language === 'nl' ? 'Fout bij het ophalen van bedrijfsgegevens' : language === 'en' ? 'Error fetching company data' : 'Erreur lors de la récupération des données de l’entreprise');
      
      const data = await res.json();
      setTenantInfo(data);
      setError(null);
      setLoading(false);
      
      // Dacă e setată culoarea, aplicăm paleta dinamică Tahoe + contrast WCAG
      applyTenantTheme(data.tenant?.theme_color || '#18181B');

      // Aplicăm Favicon-ul specific tenantului și titlul paginii
      const adminTitleSuffix = language === 'nl' ? 'Beheerderspaneel' : language === 'en' ? 'Admin Panel' : 'Panneau d’administration';
      updatePageFavicon(data.tenant?.favicon_url || '/favicon.png', `${data.tenant?.name || 'QR Time'} - ${adminTitleSuffix}`);
    } catch (err) {
      if (retryCount < 3) {
        setTimeout(() => fetchInfo(retryCount + 1), 1000);
        return;
      }
      setError(err.message || (language === 'nl' ? 'Verbindingsfout met de server' : language === 'en' ? 'Server connection error' : 'Erreur de connexion au serveur'));
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, [navigate]);

  useEffect(() => {
    if (tenantInfo?.tenant) {
      applyTenantTheme(tenantInfo.tenant.theme_color || '#18181B');
    }
  }, [tenantInfo?.tenant?.theme_color]);


  useEffect(() => {
    if (!tenantInfo?.tenant?.id) return;
    const fetchNotifs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenant/dashboard/pending-notifications`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setPendingNotifs(data);
        }
      } catch (err) {
        console.error('Error fetching notifications', err);
      }
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [tenantInfo?.tenant?.id]);

  
  useEffect(() => {
    if (!tenantInfo?.tenant?.id) return;
    const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
    let evtSource = null;
    const scanTimeouts = new Set();

    const closeStream = () => {
      if (evtSource) {
        evtSource.close();
        evtSource = null;
      }
    };

    const connectStream = () => {
      closeStream();
      evtSource = new EventSource(`${baseUrl}/api/scan/admin-stream/${tenantInfo.tenant.id}`);
      evtSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.status === 'connected') return;

          // Add new scan to state
          const newScan = { ...data, id: Date.now() };
          setLiveScans(prev => [newScan, ...prev].slice(0, 5)); // pastram max 5 popups

          // Auto-remove after 8 seconds
          const timerId = setTimeout(() => {
            scanTimeouts.delete(timerId);
            setLiveScans(prev => prev.filter(s => s.id !== newScan.id));
          }, 8000);
          scanTimeouts.add(timerId);
        } catch(e) {}
      };
    };

    connectStream();

    const handlePageShow = (e) => {
      if (e.persisted && !evtSource) {
        connectStream();
      }
    };

    window.addEventListener('pagehide', closeStream);
    window.addEventListener('beforeunload', closeStream);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      window.removeEventListener('pagehide', closeStream);
      window.removeEventListener('beforeunload', closeStream);
      window.removeEventListener('pageshow', handlePageShow);
      closeStream();
      scanTimeouts.forEach(clearTimeout);
      scanTimeouts.clear();
    };
  }, [tenantInfo?.tenant?.id]);

  const dismissNotif = (id) => {
    setDismissedNotifs(prev => new Set(prev).add(id));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-300 dark:border-slate-600 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 dark:text-slate-400 font-medium">{t('loadingControlPanel')}</p>
      </div>
    );
  }

  if (error || !tenantInfo?.tenant) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={24} />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{t('accessError')}</h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm mb-6">
            {error || (language === 'nl' ? 'Kan bedrijfsgegevens niet laden.' : language === 'en' ? 'Unable to load company data.' : 'Impossible de charger les données de l\'entreprise.')}
          </p>
          <div className="space-y-2">
            <button 
              type="button"
              onClick={() => {
                setError(null);
                setLoading(true);
                fetchInfo();
              }}
              className="ui-btn-primary w-full font-bold h-11 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw size={15} />
              <span>{language === 'nl' ? 'Opnieuw verbinden' : language === 'en' ? 'Retry Connection' : 'Réessayer la connexion'}</span>
            </button>
            <button 
              onClick={handleLogout}
              className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold h-10 rounded-full transition-colors text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('backToLogin')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tenantInfo?.is_suspended) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="w-14 h-14 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <PowerOff size={28} />
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            {language === 'nl' ? 'Bedrijfstoegang opgeschort' : language === 'en' ? 'Company Access Suspended' : 'Accès Entreprise Suspendu'}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            {language === 'nl' ? (
              <>Het bedrijfsaccount <strong className="text-slate-900 dark:text-white">{tenantInfo.tenant.name}</strong> is tijdelijk opgeschort door de platformbeheerder.</>
            ) : language === 'en' ? (
              <>The company account <strong className="text-slate-900 dark:text-white">{tenantInfo.tenant.name}</strong> has been temporarily suspended by the platform administrator.</>
            ) : (
              <>Le compte de l'entreprise <strong className="text-slate-900 dark:text-white">{tenantInfo.tenant.name}</strong> a été temporairement suspendu par l'administrateur de la plateforme.</>
            )}
          </p>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-700/40 rounded-xl text-xs text-slate-500 dark:text-slate-400 space-y-1 text-left">
            <div>&bull; {language === 'nl' ? 'Kiosk-prikklok voor werknemers en toegang tot rapporten zijn gepauzeerd.' : language === 'en' ? 'Employee Kiosk clock-ins and report access are paused.' : 'Le pointage Kiosk des employés et l\'accès aux rapports sont suspendus.'}</div>
            <div>&bull; {language === 'nl' ? 'Neem voor hulp of heractivering contact op met support:' : language === 'en' ? 'For assistance or reactivation, contact the support team:' : 'Pour obtenir de l\'aide ou réactiver le compte, contactez l\'équipe support :'}</div>
            <div className="font-bold text-slate-800 dark:text-slate-200 pt-1">contact@qrtime.be</div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold h-11 rounded-full transition-colors text-xs whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            {t('backToLogin')}
          </button>
        </div>
      </div>
    );
  }

  const { tenant, site } = tenantInfo;
  const isOnlineTenant = Boolean(tenant?.is_online_registration || tenant?.terms_accepted_at);
  
  // Utilizăm culoarea temei dacă este definită, altfel folosim grafit Apple neutru
  const themeColor = tenant.theme_color || '#18181B';
  const qrUrl = site ? `https://scan.qrtime.be/s/${site.id}` : window.location.origin;

  const isColorDark = (hex) => {
    if (!hex || typeof hex !== 'string') return true;
    const clean = hex.replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const r = parseInt(full.substring(0, 2), 16) || 0;
    const g = parseInt(full.substring(2, 4), 16) || 0;
    const b = parseInt(full.substring(4, 6), 16) || 0;
    return (r * 299 + g * 587 + b * 114) / 1000 < 130;
  };

  const getNavStyle = (isActive) => {
    if (!isActive) return {};
    return {
      backgroundColor: 'var(--tenant-accent-soft)',
      color: 'var(--tenant-accent-text)',
      borderColor: 'var(--tenant-accent-border)'
    };
  };

  const getTenantLogoSrc = (t) => {
    if (!t) return null;
    return t.logo_url || null;
  };

  const tenantLogoSrc = getTenantLogoSrc(tenant);

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--ui-canvas-mesh)' }}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 ui-sheet-backdrop z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className={`fixed inset-y-0 left-0 ${sidebarCollapsed ? 'md:w-20' : 'md:w-64'} w-64 ui-glass-sidebar border-r border-[var(--ui-separator)] flex flex-col z-50 transform transition-all duration-300 ease-in-out md:translate-x-0 md:sticky md:top-0 md:h-screen md:self-start ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <div className={`h-16 shrink-0 flex items-center border-b border-[var(--ui-separator)] transition-all duration-300 relative ${sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
          {sidebarCollapsed ? (
            /* Collapsed State: Logo 100% centrat, fără nicio tăiere */
            <div className="flex items-center justify-center w-full relative">
              {tenantLogoSrc && !tenantLogoSrc.includes('default') ? (
                <div 
                  onClick={toggleSidebarCollapsed}
                  className="relative h-10 w-10 shrink-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center p-1 shadow-xs border cursor-pointer hover:ring-2 hover:ring-primary-500 transition-all overflow-hidden" 
                  title={`${tenant.name} — ${language === 'nl' ? 'Klik om het menu uit te vouwen' : language === 'en' ? 'Click to expand menu' : 'Cliquez pour déplier le menu'}`}
                >
                  <img 
                    src={tenantLogoSrc} 
                    alt={tenant.name} 
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div 
                  onClick={toggleSidebarCollapsed}
                  className="relative w-10 h-10 rounded-xl ui-accent-solid flex items-center justify-center shrink-0 cursor-pointer hover:ring-2 hover:ring-[var(--tenant-focus-ring)] transition-all overflow-hidden"
                  title={`${tenant.name} — ${language === 'nl' ? 'Klik om het menu uit te vouwen' : language === 'en' ? 'Click to expand menu' : 'Cliquez pour déplier le menu'}`}
                >
                  <div className="animate-qr-breathe">
                    <QrCode size={22} />
                  </div>
                  <div 
                    className="absolute left-1 right-1 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_8px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                  />
                </div>
              )}
              {/* Buton discret plutitor pe marginea sidebar-ului */}
              <button 
                type="button"
                onClick={toggleSidebarCollapsed}
                aria-label={language === 'nl' ? 'Menu uitvouwen' : language === 'en' ? 'Expand menu' : 'Déplier le menu'}
                className="hidden md:flex absolute -right-5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all z-50 cursor-pointer hover:scale-110"
                title={language === 'nl' ? 'Menu uitvouwen' : language === 'en' ? 'Expand menu' : 'Déplier le menu'}
              >
                <ChevronRight size={13} />
              </button>
            </div>
          ) : (
            /* Expanded State: Logo complet + Nume stânga, Butoane acțiuni dreapta */
            <>
              <div className="flex items-center gap-3 overflow-hidden min-w-0">
                {tenantLogoSrc && !tenantLogoSrc.includes('default') ? (
                  <div className="relative h-10 w-10 shrink-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center p-1 shadow-xs border overflow-hidden" title={tenant.name}>
                    <img 
                      src={tenantLogoSrc} 
                      alt={tenant.name} 
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <div 
                    className="relative w-10 h-10 rounded-xl ui-accent-solid flex items-center justify-center shrink-0 overflow-hidden"
                    title={tenant.name}
                  >
                    <div className="animate-qr-breathe">
                      <QrCode size={22} />
                    </div>
                    <div 
                      className="absolute left-1 right-1 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_8px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                    />
                  </div>
                )}
                <div className="flex flex-col min-w-0 overflow-hidden">
                  <span className="font-bold text-slate-800 dark:text-white truncate text-sm" title={tenant.name}>{tenant.name}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button 
                  type="button"
                  onClick={toggleSidebarCollapsed}
                  aria-label={language === 'nl' ? 'Menu inklappen' : language === 'en' ? 'Collapse menu' : 'Réduire le menu'}
                  className="hidden md:flex p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none cursor-pointer"
                  title={language === 'nl' ? 'Menu inklappen' : language === 'en' ? 'Collapse menu' : 'Réduire le menu'}
                >
                  <PanelLeftClose size={18} />
                </button>
                <button type="button" aria-label={t('close')} className="md:hidden text-slate-400 hover:text-slate-600 dark:text-slate-300 p-1 cursor-pointer" onClick={() => setSidebarOpen(false)}>
                  <X size={20} />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Navigation */}
        <nav className={`flex-1 ${sidebarCollapsed ? 'md:px-2 px-4' : 'px-4'} py-6 space-y-2 overflow-y-auto overflow-x-hidden`}>
          <Link 
            to="/admin/dashboard"
            onClick={() => setSidebarOpen(false)}
            title={t('dashboard')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
              ${location.pathname === '/admin/dashboard' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
            style={getNavStyle(location.pathname === '/admin/dashboard')}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('dashboard')}</span>
          </Link>
          
          <Link 
            to="/admin/timesheets"
            onClick={() => setSidebarOpen(false)}
            title={t('timesheets')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
              ${location.pathname === '/admin/timesheets' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
            style={getNavStyle(location.pathname === '/admin/timesheets')}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('timesheets')}</span>
          </Link>

          <Link 
            to="/admin/logs"
            onClick={() => setSidebarOpen(false)}
            title={t('activityLogs')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
              ${location.pathname === '/admin/logs' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
            style={getNavStyle(location.pathname === '/admin/logs')}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <Activity size={18} />
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('activityLogs')}</span>
          </Link>
          
          <Link 
            to="/admin/employees"
            onClick={() => setSidebarOpen(false)}
            title={t('employees')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
              ${location.pathname.startsWith('/admin/employees') ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
            style={getNavStyle(location.pathname.startsWith('/admin/employees'))}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <Users size={18} />
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('employees')}</span>
          </Link>

          <Link 
            to="/admin/locations"
            onClick={() => setSidebarOpen(false)}
            title={t('locations')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
              ${location.pathname === '/admin/locations' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
            style={getNavStyle(location.pathname === '/admin/locations')}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <MapPin size={18} />
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('locations')}</span>
          </Link>

          <Link 
            to="/admin/qr"
            onClick={() => setSidebarOpen(false)}
            title={t('kiosks')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
              ${location.pathname === '/admin/qr' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
            style={getNavStyle(location.pathname === '/admin/qr')}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <QrCode size={18} />
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('kiosks')}</span>
          </Link>

          {tenant.modules?.shifts && (
            <div className="space-y-1">
              <button
                type="button"
                title={t('shifts')}
                onClick={() => {
                  if (sidebarCollapsed) {
                    navigate('/admin/shifts');
                    setSidebarOpen(false);
                  } else {
                    if (!location.pathname.startsWith('/admin/shifts')) {
                      navigate('/admin/shifts');
                    }
                    setShiftsExpanded(!shiftsExpanded);
                  }
                }}
                className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4 justify-between' : 'justify-between px-4'} py-3 rounded-full transition-all font-medium text-sm text-left
                  ${location.pathname.startsWith('/admin/shifts') ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
                style={location.pathname.startsWith('/admin/shifts') ? getNavStyle(true) : {}}
              >
                <div className={`flex items-center ${sidebarCollapsed ? 'md:justify-center gap-3' : 'gap-3'}`}>
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <CalendarClock size={18} />
                  </div>
                  <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('shifts')}</span>
                </div>
                <ChevronDown 
                  size={16} 
                  className={`${sidebarCollapsed ? 'md:hidden' : ''} transition-transform duration-200 ${shiftsExpanded ? 'rotate-180' : ''}`}
                />
              </button>

              {shiftsExpanded && !sidebarCollapsed && (
                <div className="pl-4 pr-1 py-1 space-y-1">
                  <Link 
                    to="/admin/shifts/planner"
                    onClick={() => setSidebarOpen(false)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-full transition-colors text-xs font-semibold
                      ${(location.pathname === '/admin/shifts' || location.pathname === '/admin/shifts/planner') ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-800 dark:hover:text-white'}`}
                    style={getNavStyle(location.pathname === '/admin/shifts' || location.pathname === '/admin/shifts/planner')}
                  >
                    <CalendarClock size={14} />
                    <span>{t('dailyPlanner')}</span>
                  </Link>

                  <Link 
                    to="/admin/shifts/table"
                    onClick={() => setSidebarOpen(false)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-full transition-colors text-xs font-semibold
                      ${location.pathname === '/admin/shifts/table' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-800 dark:hover:text-white'}`}
                    style={getNavStyle(location.pathname === '/admin/shifts/table')}
                  >
                    <Table size={14} />
                    <span>{t('shiftsTable')}</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          {tenant.modules?.leaves && (
            <Link 
              to="/admin/leaves"
              onClick={() => setSidebarOpen(false)}
              title={t('leaveRequests')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/leaves' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/leaves')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <CalendarDays size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('leaveRequests')}</span>
            </Link>
          )}

          {tenant.modules?.geofence && (
            <Link 
              to="/admin/geofence"
              onClick={() => setSidebarOpen(false)}
              title={t('geofence')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/geofence' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/geofence')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <Map size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('geofence')}</span>
            </Link>
          )}
          
          {tenant.modules?.offline && (
            <Link 
              to="/admin/offline"
              onClick={() => setSidebarOpen(false)}
              title={t('offlineMode')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/offline' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/offline')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <Globe size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('offlineMode')}</span>
            </Link>
          )}

          {isOnlineTenant && tenant.modules?.billing && (
            <Link 
              to="/admin/billing"
              onClick={() => setSidebarOpen(false)}
              title={t('billing')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/billing' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/billing')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <CreditCard size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('billing')}</span>
            </Link>
          )}

          {tenant.modules?.erp && (
            <Link 
              to="/admin/erp"
              onClick={() => setSidebarOpen(false)}
              title={t('erp')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/erp' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/erp')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <Calculator size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('erp')}</span>
            </Link>
          )}

          {tenant.modules?.face_recognition && (
            <Link 
              to="/admin/face"
              onClick={() => setSidebarOpen(false)}
              title={t('faceRecognition')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/face' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/face')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <ScanFace size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('faceRecognition')}</span>
            </Link>
          )}

          {tenant.modules?.whatsapp && (
            <Link 
              to="/admin/whatsapp"
              onClick={() => setSidebarOpen(false)}
              title={t('whatsappAlerts')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/whatsapp' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/whatsapp')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <MessageSquare size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('whatsappAlerts')}</span>
            </Link>
          )}

          {tenant.modules?.assets && (
            <Link 
              to="/admin/assets"
              onClick={() => setSidebarOpen(false)}
              title={t('assets')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm
                ${location.pathname === '/admin/assets' ? 'font-bold shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white'}`}
              style={getNavStyle(location.pathname === '/admin/assets')}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                <Wrench size={18} />
              </div>
              <span className={`${sidebarCollapsed ? 'md:hidden' : ''} truncate`}>{t('assets')}</span>
            </Link>
          )}

          <button 
            type="button"
            onClick={() => { setSidebarOpen(false); setSettingsModalOpen(true); }}
            title={t('companySettings')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-all font-medium text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-white cursor-pointer`}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <Settings size={18} />
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} flex-1 text-left truncate`}>{t('companySettings')}</span>
          </button>

          <button 
            type="button"
            onClick={() => { 
              setSidebarOpen(false); 
              window.dispatchEvent(new CustomEvent('open-visual-guide'));
            }}
            title={t('visualGuide') || (language === 'nl' ? 'Visuele Gids (4 Stappen)' : language === 'en' ? 'Visual Guide (4 Steps)' : 'Guide Visuel (4 Étapes)')}
            className={`w-full flex items-center ${sidebarCollapsed ? 'md:justify-center md:px-0 gap-3 px-4' : 'gap-3 px-4'} py-3 rounded-full transition-opacity font-semibold text-sm ui-accent-badge hover:opacity-90 cursor-pointer shadow-2xs whitespace-nowrap shrink-0`}
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <BookOpen size={18} className="ui-accent-text shrink-0" />
            </div>
            <span className={`${sidebarCollapsed ? 'md:hidden' : ''} flex-1 text-left truncate whitespace-nowrap`}>
              {t('visualGuide') || (language === 'nl' ? 'Visuele Gids (4 Stappen)' : language === 'en' ? 'Visual Guide (4 Steps)' : 'Guide Visuel (4 Étapes)')}
            </span>
          </button>
        </nav>

        {/* Sidebar Footer Toggle Controls */}
        <div className="border-t border-[var(--ui-separator)] hidden md:block">
          {sidebarCollapsed ? (
            <div className="p-2 flex flex-col items-center">
              <button
                type="button"
                onClick={toggleSidebarCollapsed}
                aria-label={t('expandMenu')}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none cursor-pointer"
                title={t('expandMenu')}
              >
                <PanelLeftOpen size={18} />
              </button>
            </div>
          ) : (
            <div className="p-3">
              <button
                type="button"
                onClick={toggleSidebarCollapsed}
                aria-label={t('collapseMenu')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-800 dark:hover:text-white transition-colors"
                title={t('collapseMenu')}
              >
                <span className="flex items-center gap-2">
                  <PanelLeftClose size={16} />
                  <span>{t('collapseMenu')}</span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Desktop Header Bar with Language Selector */}
        <header className="hidden md:flex h-16 sticky top-0 ui-glass-toolbar border-b border-[var(--ui-separator)] items-center justify-end px-6 shrink-0 z-20 transition-colors">
          <div className="flex items-center gap-3">
            <LanguageToggle countryCode={tenant?.country_code} />
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />
            <button 
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              aria-label={t('companySettings')}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none cursor-pointer"
              title={t('companySettings')}
            >
              <Settings size={18} />
            </button>
            <button 
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              aria-label={t('themeToggle')}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none cursor-pointer"
              title={t('themeToggle')}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button 
              type="button"
              onClick={handleLogout}
              aria-label={t('logout')}
              className="p-2 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors focus:outline-none cursor-pointer"
              title={t('logout')}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Mobile Header */}
        <header className="h-16 sticky top-0 ui-glass-toolbar border-b border-[var(--ui-separator)] flex items-center justify-between px-4 shrink-0 md:hidden z-20 transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            <button type="button" aria-label={t('expandMenu') || 'Menu'} className="min-w-[44px] min-h-[44px] flex items-center justify-center -ml-2 text-slate-500 dark:text-slate-400 shrink-0 cursor-pointer" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <span className="font-bold text-slate-800 dark:text-white truncate max-w-[200px] text-sm">{tenant.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <LanguageToggle countryCode={tenant?.country_code} variant="compact" />
            <button 
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              aria-label={t('companySettings')}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none cursor-pointer"
              title={t('companySettings')}
            >
              <Settings size={18} />
            </button>
            <button 
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              aria-label={t('themeToggle')}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none cursor-pointer"
              title={t('themeToggle')}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button 
              type="button"
              onClick={handleLogout}
              aria-label={t('logout')}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors focus:outline-none cursor-pointer"
              title={t('logout')}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 transition-colors">
          {isOnlineTenant && tenantInfo?.is_demo_expired && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <div className="font-bold text-sm">
                    {language === 'nl'
                      ? 'De gratis proefperiode (15 dagen) is verlopen'
                      : language === 'en'
                      ? 'The free 15-day trial period has expired'
                      : 'La période d’essai gratuite (15 jours) a expiré'}
                  </div>
                  <div className="text-xs text-amber-700 dark:text-amber-300">
                    {language === 'nl'
                      ? 'Werknemersregistraties zijn tijdelijk gepauzeerd. Activeer een abonnement om het platform volledig te blijven gebruiken.'
                      : language === 'en'
                      ? 'Employee clock-ins are temporarily paused. Activate a subscription to continue full platform access.'
                      : 'Les pointages des employés sont temporairement suspendus. Activez un abonnement pour continuer à utiliser la plateforme.'}
                  </div>
                </div>
              </div>
              <Link
                to="/admin/billing"
                className="px-5 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-all whitespace-nowrap shrink-0 text-center"
              >
                {language === 'nl'
                  ? 'Activeer abonnement nu'
                  : language === 'en'
                  ? 'Activate Subscription Now'
                  : 'Activer l’abonnement'} &rarr;
              </Link>
            </div>
          )}
          <Routes>
            <Route path="/" element={<Navigate to="dashboard" replace />} />
            
            <Route path="dashboard" element={
              <DashboardCharts tenant={tenant} themeColor={themeColor} />
            } />
            
            <Route path="timesheets" element={
              <div className="w-full">
                <TimesheetReport tenant={tenant} themeColor={themeColor} />
              </div>
            } />

            <Route path="logs" element={
              <div className="w-full">
                <TenantLogsModule tenant={tenant} themeColor={themeColor} />
              </div>
            } />

            <Route path="employees" element={
              <div className="w-full">
                <div className="mb-6 flex gap-2 sm:gap-4 border-b border-slate-200 dark:border-slate-700 overflow-x-auto whitespace-nowrap pb-0.5">
                  <Link 
                    to="/admin/employees"
                    className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${location.pathname === '/admin/employees' ? 'text-slate-800 dark:text-white border-slate-800 dark:border-white' : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:text-slate-300'}`}
                  >
                    {t('employeesTab')}
                  </Link>
                  <Link 
                    to="/admin/employees/roles"
                    className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${location.pathname === '/admin/employees/roles' ? 'text-slate-800 dark:text-white border-slate-800 dark:border-white' : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:text-slate-300'}`}
                  >
                    {t('rolesTab')}
                  </Link>
                </div>
                <EmployeesList tenant={tenant} themeColor={themeColor} />
              </div>
            } />

            <Route path="employees/roles" element={
              <div className="w-full">
                <div className="mb-6 flex gap-2 sm:gap-4 border-b border-slate-200 dark:border-slate-700 overflow-x-auto whitespace-nowrap pb-0.5">
                  <Link 
                    to="/admin/employees"
                    className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${location.pathname === '/admin/employees' ? 'text-slate-800 dark:text-white border-slate-800 dark:border-white' : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:text-slate-300'}`}
                  >
                    {t('employeesTab')}
                  </Link>
                  <Link 
                    to="/admin/employees/roles"
                    className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${location.pathname === '/admin/employees/roles' ? 'text-slate-800 dark:text-white border-slate-800 dark:border-white' : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:text-slate-300'}`}
                  >
                    {t('rolesTab')}
                  </Link>
                </div>
                <RolesList tenant={tenant} themeColor={themeColor} />
              </div>
            } />

            <Route path="employees/:id" element={
              <EmployeeProfile tenant={tenant} themeColor={themeColor} />
            } />

            <Route path="locations" element={
              <LocationsList tenant={tenant} themeColor={themeColor} />
            } />

            <Route path="qr" element={
              <div className="w-full">
                <QrSelector tenant={tenant} themeColor={themeColor} />
              </div>
            } />
            
            <Route path="leaves" element={
              tenant.modules?.leaves ? (
                <div className="w-full">
                  <LeavesModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'Verlof (CO/CM)' : language === 'en' ? 'Leaves (CO/CM)' : 'Congés (CO/CM)'} description={language === 'nl' ? 'Beheer vakantie- en ziekteverlof van werknemers rechtstreeks vanaf het platform.' : language === 'en' ? 'Manage employee annual and medical leaves directly from the platform.' : 'Gérez les congés annuels et médicaux des employés directement depuis la plateforme.'} themeColor={themeColor} />
              )
            } />

            <Route path="geofence" element={
              tenant.modules?.geofence ? (
                <div className="w-full">
                  <GeofenceModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'Geofence-kaart' : language === 'en' ? 'Geofence Map' : 'Carte Geofence'} description={language === 'nl' ? 'Teken de grenzen van de prikklokzone nauwkeurig rechtstreeks op de kaart.' : language === 'en' ? 'Define exact clock-in perimeter zones directly on the map.' : 'Définissez précisément les périmètres de pointage autorisés sur la carte.'} themeColor={themeColor} />
              )
            } />

            <Route path="offline" element={
              tenant.modules?.offline ? (
                <div className="w-full">
                  <OfflineModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'Offline modus (Veerkracht)' : language === 'en' ? 'Offline Mode (Resilience)' : 'Mode Hors-ligne (Résilience)'} description={language === 'nl' ? 'Stelt de tablet in staat scans te bewaren zelfs wanneer de internetverbinding uitvalt.' : language === 'en' ? 'Allows tablets to queue clock-ins safely whenever internet access drops.' : 'Permet à la tablette de mémoriser les scans même en cas de coupure internet.'} themeColor={themeColor} />
              )
            } />

            <Route path="billing" element={
              isOnlineTenant ? (
                tenant.modules?.billing ? (
                  <div className="w-full">
                    <BillingModule tenant={tenant} themeColor={themeColor} />
                  </div>
                ) : (
                  <UpsellLock title={language === 'nl' ? 'Abonnement & Facturen' : language === 'en' ? 'Subscription & Invoices' : 'Abonnement & Factures'} description={language === 'nl' ? 'Download facturen en beheer het bedrijfsabonnement.' : language === 'en' ? 'Download invoices and manage your company subscription.' : 'Téléchargez les factures et gérez l’abonnement de l’entreprise.'} themeColor={themeColor} />
                )
              ) : (
                <Navigate to="/admin/dashboard" replace />
              )
            } />

            <Route path="erp" element={
              tenant.modules?.erp ? (
                <div className="w-full">
                  <ErpModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'ERP-module & Commerciële Contracten' : language === 'en' ? 'ERP Module & Commercial Contracts' : 'Module ERP & Contrats Commerciaux'} description={language === 'nl' ? 'Wijs kostenplaatsen toe per project en registreer klantcontracten.' : language === 'en' ? 'Allocate cost centers per project and manage client contracts.' : 'Allouez des centres de coûts par projet et enregistrez les contrats clients.'} themeColor={themeColor} />
              )
            } />

            <Route path="shifts/*" element={
              tenant.modules?.shifts ? (
                <div className="w-full">
                  <ShiftsModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'Dienstenplanner' : language === 'en' ? 'Shift Planner' : 'Planificateur d’équipes'} description={language === 'nl' ? 'Wijs werknemers toe aan dag- of nachtdiensten. Ontvang meldingen wanneer een ingeplande werknemer niet op tijd inklokt.' : language === 'en' ? 'Assign employees to day/night shifts and receive alerts if a scheduled worker fails to clock in on time.' : 'Assignez vos employés par équipes (jour/nuit) et recevez des alertes si un membre planifié ne pointe pas à l’heure.'} themeColor={themeColor} />
              )
            } />

            <Route path="face" element={
              tenant.modules?.face_recognition ? (
                <div className="w-full">
                  <FaceRecognitionModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'Gezichtsherkenning' : language === 'en' ? 'Face Recognition' : 'Reconnaissance Faciale'} description={language === 'nl' ? 'Gebruik AI om het gezicht bij het inklokken te scannen en voorkom buddy punching volledig.' : language === 'en' ? 'Use AI to verify the employee face at clock-in and eliminate buddy punching fraud.' : 'Utilisez l’IA pour vérifier le visage lors du pointage et éliminer toute fraude entre collègues.'} themeColor={themeColor} />
              )
            } />

            <Route path="whatsapp" element={
              tenant.modules?.whatsapp ? (
                <div className="w-full">
                  <WhatsappModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'WhatsApp & SMS-meldingen' : language === 'en' ? 'WhatsApp & SMS Alerts' : 'Alertes WhatsApp & SMS'} description={language === 'nl' ? 'Ontvang direct meldingen op uw telefoon wanneer een werknemer te laat komt of de locatie vroegtijdig verlaat.' : language === 'en' ? 'Get instant mobile notifications whenever an employee is late or leaves the site early.' : 'Soyez notifié instantanément sur votre téléphone si un employé est en retard ou quitte le chantier plus tôt.'} themeColor={themeColor} />
              )
            } />

            <Route path="assets" element={
              tenant.modules?.assets ? (
                <div className="w-full">
                  <AssetsModule tenant={tenant} themeColor={themeColor} />
                </div>
              ) : (
                <UpsellLock title={language === 'nl' ? 'Materiaal- & Sleutelbeheer' : language === 'en' ? 'Equipment & Key Tracking' : 'Gestion d’équipements & Clés'} description={language === 'nl' ? 'Koppel gereedschap en voertuigsleutels rechtstreeks aan de werknemer door eenvoudig een QR-code te scannen.' : language === 'en' ? 'Assign tools and vehicle keys to workers simply by scanning a QR code.' : 'Associez les outils et clés de véhicules à l’employé en scannant simplement un code QR.'} themeColor={themeColor} />
              )
            } />

          </Routes>
        </main>
      </div>

      {/* Notificari Popup Live Activitate (Pontaj / Autentificare / Deconectare) */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full sm:w-[360px]">
        {liveScans.map((scan) => {
          const emp = scan.employee || {};
          const isEntry = scan.type === 'IN' || scan.type === 'LOGIN';
          const isExit = scan.type === 'OUT' || scan.type === 'LOGOUT';
          
          let actionLabel = t('scanRecorded');
          let actionColor = 'text-slate-600 dark:text-slate-300';
          let badgeBg = 'bg-slate-600';
          if (scan.type === 'IN') {
            actionLabel = t('clockInRecorded');
            actionColor = 'text-emerald-600 dark:text-emerald-400';
            badgeBg = 'bg-emerald-500';
          } else if (scan.type === 'OUT') {
            actionLabel = t('clockOutRecorded');
            actionColor = 'text-amber-600 dark:text-amber-400';
            badgeBg = 'bg-amber-500';
          } else if (scan.type === 'LOGIN') {
            actionLabel = t('userLoggedInApp');
            actionColor = 'ui-accent-text';
            badgeBg = 'bg-[var(--tenant-accent)]';
          } else if (scan.type === 'LOGOUT') {
            actionLabel = t('userLoggedOutApp');
            actionColor = 'text-slate-500 dark:text-slate-400';
            badgeBg = 'bg-slate-500';
          }

          const avatarSrc = getAvatarUrl(emp.avatar_path, emp.first_name, emp.last_name);
          const scanLocale = language === 'nl' ? 'nl-BE' : language === 'en' ? 'en-GB' : 'fr-BE';
          const timeStr = new Date(scan.timestamp || Date.now()).toLocaleTimeString(scanLocale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });

          return (
            <div 
              key={scan.id} 
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-3.5 pointer-events-auto flex items-center gap-3.5 animate-in slide-in-from-top-4 fade-in duration-200 transition-all hover:scale-[1.01]"
            >
              {/* Avatar cu badge de acțiune */}
              <div className="relative shrink-0">
                {avatarSrc ? (
                  <img 
                    src={avatarSrc} 
                    alt="" 
                    className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-xs"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-sm shadow-xs"
                  style={avatarSrc ? { display: 'none' } : {}}
                >
                  {emp.first_name?.[0] || '?'}{emp.last_name?.[0] || ''}
                </div>
                <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full text-white flex items-center justify-center shadow-xs border-2 border-white dark:border-slate-900 ${badgeBg}`}>
                  {isEntry ? <LogIn size={10} /> : <LogOut size={10} />}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {emp.first_name || (language === 'nl' ? 'Werknemer' : language === 'en' ? 'Employee' : 'Employé')} {emp.last_name || ''}
                  </h4>
                  <button 
                    onClick={() => setLiveScans(prev => prev.filter(s => s.id !== scan.id))} 
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 -mr-1 transition-colors"
                    title={t('close')}
                    aria-label={t('close')}
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <Briefcase size={12} className="shrink-0 text-slate-400" />
                  <span className="truncate font-medium">{emp.job_title || t('noRole')}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] mt-1 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                  <span className={`font-bold flex items-center gap-1 ${actionColor}`}>
                    {actionLabel}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <Clock size={10} />
                    {timeStr}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notificari Popup */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {pendingNotifs && pendingNotifs.filter(n => !dismissedNotifs.has(n.id)).map(notif => (
          <div key={notif.id} className="ui-card rounded-2xl p-4 max-w-sm w-[350px] pointer-events-auto flex gap-3 animate-in slide-in-from-right-8 fade-in">
            <div className="ui-accent-badge w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
              <Bell size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start gap-2">
                <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                  {notif.leave_type === 'SHIFT_CHANGE' ? t('shiftChangeRequest') : t('leaveRequestNotif')}
                </h4>
                <button type="button" aria-label={t('close') || 'Close'} onClick={() => dismissNotif(notif.id)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                  <X size={14} />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                <span className="font-bold">{notif.first_name} {notif.last_name}</span>: {notif.reason || t('noReasonSpecified')}
              </p>
              <button 
                type="button"
                onClick={() => { dismissNotif(notif.id); navigate('/admin/leaves'); }}
                className="ui-btn-secondary mt-3 text-xs font-bold px-3 py-1.5 w-full cursor-pointer"
              >
                {t('viewRequest')}
              </button>
            </div>
          </div>
        ))}
      </div>

      <TenantSettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        tenant={tenant}
        onUpdateTenant={(updated) => {
          setTenantInfo(prev => ({ 
            ...prev, 
            tenant: { ...(prev?.tenant || {}), ...updated } 
          }));
        }}
      />

      {/* Asistent Inteligent AI Pontaj */}
      <AiHelpAssistant
        tenant={tenant}
        themeColor={themeColor}
        pageContext={location.pathname}
      />

    </div>
  );
}
