import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, KeyRound, User, Loader2, AlertCircle, Eye, EyeOff, Zap, ShieldCheck, Trash2, X, Lock } from 'lucide-react';
import { updatePageFavicon } from '../../utils/favicon';
import { applyTenantTheme } from '../../utils/theme';
import { useTranslation } from '../../utils/i18n.jsx';
import LanguageToggle from '../../components/LanguageToggle';

const EMP_LOGIN_COPY = {
  fr: {
    pageTitleSuffix: 'Connexion Employé',
    portalFallback: 'Portail Employés',
    subtitle: 'Portail Employés • Pointage Code & PIN',
    fillBothErr: 'Veuillez saisir votre Code Employé ainsi que votre Code PIN.',
    invalidCredsErr: 'Code employé ou PIN incorrect.',
    savedAccount: 'Compte mémorisé',
    codePrefix: 'Code',
    quickLoginTitle: 'Connexion rapide en un clic sans ressaisir votre code ni PIN',
    quickLoginBtn: 'Connexion rapide',
    empCodeLabel: 'Code Employé',
    empCodePlaceholder: 'ex: EMP001',
    emailDetectedTitle: 'Vous avez saisi une adresse e-mail.',
    emailDetectedDesc: 'Si vous êtes administrateur de l’entreprise, veuillez utiliser la page de connexion dédiée avec e-mail et mot de passe :',
    goAdminLogin: 'Aller à la connexion Administrateur',
    pinLabel: 'Code PIN',
    clearSaved: 'Effacer les identifiants enregistrés',
    rememberTitle: 'Se souvenir de moi sur cet appareil',
    rememberDesc: 'Vous n’aurez plus besoin de ressaisir votre code ni votre PIN',
    verifying: 'Vérification...',
    signIn: 'Se connecter',
    adminSwitch: 'Administrateur ? Connectez-vous avec e-mail et mot de passe',
    gdprTrigger: 'Notice RGPD & Droit Social UE',
    gdprTitle: 'Notice d’information — Traitement des données (RGPD)',
    gdprSub: 'Règlement (UE) 2016/679 • CJUE C-55/18',
    gdprLegalBadge: 'Base légale obligatoire',
    gdprLegalText: 'Conformément à la jurisprudence européenne CJUE C-55/18 et à la législation sociale belge (SPF Emploi), l’employeur est tenu d’enregistrer quotidiennement le temps de travail de chaque salarié.',
    gdprSec1Title: '1. Responsable du traitement',
    gdprSec1Body: 'Vos données sont traitées par votre employeur',
    gdprEmployerFallback: 'Entreprise employeuse',
    gdprSec1End: ', en qualité de responsable du traitement via la plateforme QR Time.',
    gdprSec2Title: '2. Finalité et base juridique',
    gdprSec2P1Label: 'Obligation légale (Art. 6 par. 1 pt c du RGPD) :',
    gdprSec2P1Text: 'Enregistrement du temps de travail et conformité lors des contrôles sociaux (SPF Emploi / FOD WASO).',
    gdprSec2P2Label: 'Intérêt légitime (Art. 6 par. 1 pt f du RGPD) :',
    gdprSec2P2Text: 'Fiabilité du pointage électronique et sécurité du lieu de travail.',
    gdprSec3Title: '3. Données collectées',
    gdprSec3Text: 'Nom, prénom, code employé, horodatage des scans (entrée/sortie), site de travail et données techniques de sécurité de session (adresse IP, jeton sécurisé).',
    gdprSec4Title: '4. Durée de conservation',
    gdprSec4Text: 'Les données de pointage sont conservées pendant la durée imposée par le droit social belge pour les documents sociaux.',
    gdprSec5Title: '5. Vos droits conformément au RGPD',
    gdprSec5Text: 'Vous disposez d’un droit d’accès à vos données de pointage (Art. 15), de rectification (Art. 16), de limitation (Art. 18) et de réclamation auprès de l’APD / GBA (www.autoriteprotectiondonnees.be).',
    gdprFooterNote: 'Conformité droit social belge (SPF Emploi)',
    understood: 'J’ai compris'
  },
  nl: {
    pageTitleSuffix: 'Werknemersportaal',
    portalFallback: 'Werknemersportaal',
    subtitle: 'Werknemersportaal • Inklokken met Code & Pincode',
    fillBothErr: 'Vul zowel uw Werknemerscode als uw Pincode in.',
    invalidCredsErr: 'Onjuiste werknemerscode of pincode.',
    savedAccount: 'Opgeslagen account',
    codePrefix: 'Code',
    quickLoginTitle: 'Direct inloggen met één klik zonder opnieuw code of pincode in te voeren',
    quickLoginBtn: 'Snel inloggen',
    empCodeLabel: 'Werknemerscode',
    empCodePlaceholder: 'bv: EMP001',
    emailDetectedTitle: 'U heeft een e-mailadres ingevoerd.',
    emailDetectedDesc: 'Bent u bedrijfsbeheerder? Gebruik dan de speciale aanmeldingspagina met e-mail en wachtwoord:',
    goAdminLogin: 'Ga naar Beheerder Login',
    pinLabel: 'Pincode',
    clearSaved: 'Opgeslagen gegevens wissen',
    rememberTitle: 'Onthoud mij op dit apparaat',
    rememberDesc: 'U hoeft uw code of pincode niet opnieuw in te voeren',
    verifying: 'Controleren...',
    signIn: 'Inloggen',
    adminSwitch: 'Beheerder? Log in met e-mail en wachtwoord',
    gdprTrigger: 'AVG / GDPR & EU Sociaal Recht',
    gdprTitle: 'Informatiebericht — Gegevensverwerking (AVG)',
    gdprSub: 'Verordening (EU) 2016/679 • HvJ EU C-55/18',
    gdprLegalBadge: 'Verplichte rechtsgrondslag',
    gdprLegalText: 'Volgens de Europese rechtspraak HvJ EU C-55/18 en de Belgische sociale wetgeving (FOD WASO) is de werkgever wettelijk verplicht de dagelijkse arbeidstijd van elke werknemer te registreren.',
    gdprSec1Title: '1. Verwerkingsverantwoordelijke',
    gdprSec1Body: 'Uw gegevens worden verwerkt door uw werkgever',
    gdprEmployerFallback: 'Werkgever',
    gdprSec1End: ', als verwerkingsverantwoordelijke via het QR Time-platform.',
    gdprSec2Title: '2. Doel en rechtsgrond',
    gdprSec2P1Label: 'Wettelijke verplichting (Art. 6 lid 1 sub c AVG) :',
    gdprSec2P1Text: 'Arbeidstijdregistratie en naleving van sociale inspecties (FOD WASO / SPF Emploi).',
    gdprSec2P2Label: 'Gerechtvaardigd belang (Art. 6 lid 1 sub f AVG) :',
    gdprSec2P2Text: 'Nauwkeurigheid van elektronische tijdsregistratie en veiligheid op de werkplek.',
    gdprSec3Title: '3. Verzamelde gegevens',
    gdprSec3Text: 'Naam, voornaam, werknemerscode, tijdstippen van scans (in/uit), werkplek en technische sessiebeveiligingsgegevens (IP-adres, beveiligd token).',
    gdprSec4Title: '4. Bewaartermijn',
    gdprSec4Text: 'De prikklokgegevens worden bewaard gedurende de wettelijk verplichte termijn volgens het Belgisch arbeidsrecht.',
    gdprSec5Title: '5. Uw rechten onder de AVG',
    gdprSec5Text: 'U heeft recht op inzage in uw prikklokgegevens (Art. 15), rectificatie (Art. 16), beperking (Art. 18) en klacht bij de GBA (www.gegevensbeschermingsautoriteit.be).',
    gdprFooterNote: 'Conform Belgisch sociaal recht (FOD WASO)',
    understood: 'Begrepen'
  },
  en: {
    pageTitleSuffix: 'Employee Login',
    portalFallback: 'Employee Portal',
    subtitle: 'Employee Portal • Code & PIN Clock-In',
    fillBothErr: 'Please enter both your Employee Code and PIN.',
    invalidCredsErr: 'Invalid employee code or PIN.',
    savedAccount: 'Saved Account',
    codePrefix: 'Code',
    quickLoginTitle: 'One-click login without re-entering your code or PIN',
    quickLoginBtn: 'Quick Login',
    empCodeLabel: 'Employee Code',
    empCodePlaceholder: 'e.g. EMP001',
    emailDetectedTitle: 'You entered an email address.',
    emailDetectedDesc: 'If you are the company administrator, please use the dedicated email & password login page:',
    goAdminLogin: 'Go to Administrator Login',
    pinLabel: 'PIN Code',
    clearSaved: 'Clear saved credentials',
    rememberTitle: 'Remember me on this device',
    rememberDesc: 'You will not need to re-enter your code or PIN',
    verifying: 'Verifying...',
    signIn: 'Sign in',
    adminSwitch: 'Administrator? Sign in with email and password',
    gdprTrigger: 'GDPR & EU Labor Notice',
    gdprTitle: 'Privacy Notice — Data Processing (GDPR)',
    gdprSub: 'Regulation (EU) 2016/679 • CJEU C-55/18',
    gdprLegalBadge: 'Mandatory Legal Basis',
    gdprLegalText: 'Under EU case law CJEU C-55/18 and Belgian labor regulations (FPS Employment / SPF Emploi), employers are legally required to record each employee’s daily working hours.',
    gdprSec1Title: '1. Data Controller',
    gdprSec1Body: 'Your data is processed by your employer',
    gdprEmployerFallback: 'Employing company',
    gdprSec1End: ', acting as Data Controller through the QR Time platform.',
    gdprSec2Title: '2. Purpose and Legal Basis',
    gdprSec2P1Label: 'Legal obligation (Art. 6(1)(c) GDPR):',
    gdprSec2P1Text: 'Working-time recording and compliance with Belgian social inspection (SPF Emploi / FOD WASO).',
    gdprSec2P2Label: 'Legitimate interest (Art. 6(1)(f) GDPR):',
    gdprSec2P2Text: 'Ensuring accurate electronic attendance records and workplace security.',
    gdprSec3Title: '3. Data Collected',
    gdprSec3Text: 'Last name, first name, employee code, scan timestamps (check-in/out), work location, and technical session security data (IP address, security token).',
    gdprSec4Title: '4. Retention Period',
    gdprSec4Text: 'Attendance records are retained for the statutory period required by Belgian employment law for social documents.',
    gdprSec5Title: '5. Your GDPR Rights',
    gdprSec5Text: 'You have the right to access your attendance data (Art. 15), rectify inaccuracies (Art. 16), restrict processing (Art. 18), and lodge a complaint with the Belgian Data Protection Authority (APD / GBA).',
    gdprFooterNote: 'Belgian labor law compliant (SPF Emploi)',
    understood: 'Got it'
  }
};

export default function EmployeeLogin() {
  const { language, t } = useTranslation();
  const c = EMP_LOGIN_COPY[language] || EMP_LOGIN_COPY.fr;

  const [employeeCode, setEmployeeCode] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [savedCredentials, setSavedCredentials] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [showGdprModal, setShowGdprModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Check existing active employee session (Persistent Login)
    const existingToken = localStorage.getItem('employee_token');
    const existingData = localStorage.getItem('employee_data');
    if (existingToken && existingData) {
      navigate('/employee-dashboard', { replace: true });
      return;
    }

    // 2. Load saved credentials for quick 1-click login
    const saved = localStorage.getItem('emp_saved_credentials');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.code && parsed?.pin) {
          setEmployeeCode(parsed.code);
          setPinCode(parsed.pin);
          setSavedCredentials(parsed);
          setRememberMe(true);
        }
      } catch (e) { /* ignore */ }
    }

    // 3. Load tenant branding
    const fetchTenant = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        let subdomain = urlParams.get('tenant') || urlParams.get('t');
        if (!subdomain) {
          const hostname = window.location.hostname;
          const parts = hostname.split('.');
          if (parts[0] !== 'localhost' && !/^[0-9]+$/.test(parts[0])) {
            subdomain = parts[0];
          }
        }
        if (!subdomain) return;

        const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
        const res = await fetch(`${baseUrl}/api/tenants/public-branding?subdomain=${encodeURIComponent(subdomain)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.found) {
            setTenant(data);
            applyTenantTheme(data.theme_color || '#18181B');
            updatePageFavicon(data.favicon_url || '/favicon.png', `${data.name || 'QR Time'} - ${c.pageTitleSuffix}`);
          }
        }
      } catch (err) {
        console.error('Error fetching tenant for login:', err);
      }
    };
    fetchTenant();
  }, [navigate]);

  useEffect(() => {
    if (!showGdprModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowGdprModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGdprModal]);

  const executeLogin = async (codeToUse, pinToUse) => {
    if (!codeToUse || !pinToUse) {
      setError(c.fillBothErr);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const response = await fetch(`${baseUrl}/api/employee/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employee_code: codeToUse, pin_code: pinToUse })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || c.invalidCredsErr);
      }

      if (rememberMe) {
        const empName = `${data.employee?.first_name || ''} ${data.employee?.last_name || ''}`.trim();
        localStorage.setItem('emp_saved_credentials', JSON.stringify({
          code: codeToUse,
          pin: pinToUse,
          name: empName,
          job: data.employee?.job_title || ''
        }));
      } else {
        localStorage.removeItem('emp_saved_credentials');
      }

      localStorage.setItem('employee_token', data.token);
      localStorage.setItem('employee_data', JSON.stringify(data.employee));

      navigate('/employee-dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeLogin(employeeCode, pinCode);
  };

  const handleClearSaved = () => {
    localStorage.removeItem('emp_saved_credentials');
    setSavedCredentials(null);
    setEmployeeCode('');
    setPinCode('');
  };

  const tc = tenant?.theme_color || '#18181B';

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 transition-colors select-none overflow-hidden">
      {tenant?.portal_bg_image_url ? (
        <div
          className="fixed inset-0 bg-cover bg-center transition-all duration-1000 ease-out -z-10 scale-105"
          style={{ backgroundImage: `url(${tenant.portal_bg_image_url})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/80 backdrop-blur-[1px]" />
        </div>
      ) : tenant?.portal_bg_color ? (
        <div
          className="fixed inset-0 transition-all duration-700 -z-10"
          style={{
            backgroundColor: tenant.portal_bg_color,
            backgroundImage: 'radial-gradient(ellipse at top, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0.85) 100%)'
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-slate-50 dark:bg-slate-900 -z-10" />
      )}

      <div className="fixed top-4 right-4 z-30">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md ui-card rounded-2xl shadow-2xl overflow-hidden z-10">
        <div className="p-8 text-center" style={{ backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' }}>
          <div className="relative w-[84px] h-[84px] bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm overflow-hidden">
            {tenant?.logo_url ? (
              <img
                src={(tenant.logo_url?.startsWith('http') ? tenant.logo_url : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${tenant.logo_url}`)}
                alt={tenant?.name || 'Logo'}
                className="w-full h-full object-contain p-2"
              />
            ) : (
              <>
                <div className="animate-qr-breathe">
                  <User size={32} />
                </div>
                <div
                  className="absolute left-1.5 right-1.5 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_8px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                />
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold mb-1">{tenant?.name || c.portalFallback}</h1>
          <p className="text-white/85 text-sm">{c.subtitle}</p>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl flex items-start gap-3 text-sm border border-red-200 dark:border-red-900">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          {savedCredentials && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0 shadow-sm"
                  style={{ backgroundColor: tc }}
                >
                  {savedCredentials.name ? savedCredentials.name.slice(0, 2).toUpperCase() : <User size={18} />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300">{c.savedAccount}</span>
                    <ShieldCheck size={12} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="text-sm font-black text-slate-800 dark:text-white truncate">
                    {savedCredentials.name || `${c.codePrefix}: ${savedCredentials.code}`}
                  </p>
                  {savedCredentials.job && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{savedCredentials.job}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => executeLogin(savedCredentials.code, savedCredentials.pin)}
                disabled={loading}
                className="px-4 py-2.5 rounded-full text-white font-black text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 shrink-0 hover:opacity-90 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: tc }}
                title={c.quickLoginTitle}
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} className="fill-current" />}
                <span>{c.quickLoginBtn}</span>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">{c.empCodeLabel}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <User size={18} />
                  </div>
                  <input
                    id="employee_code"
                    name="username"
                    type="text"
                    value={employeeCode}
                    onChange={(e) => setEmployeeCode(e.target.value)}
                    autoComplete="username"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full focus:ring-2 focus:ring-primary-500 text-base sm:text-sm font-bold text-slate-800 dark:text-white outline-none transition-shadow"
                    placeholder={c.empCodePlaceholder}
                    required
                  />
                </div>
                {employeeCode.includes('@') && (
                  <div className="mt-2.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 animate-in fade-in duration-150 text-left">
                    <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold">{c.emailDetectedTitle}</p>
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">{c.emailDetectedDesc}</p>
                      <Link
                        to={`/admin/login?email=${encodeURIComponent(employeeCode.trim())}`}
                        className="inline-flex items-center gap-1 font-bold ui-accent-text hover:underline mt-1.5 whitespace-nowrap shrink-0"
                      >
                        <span>{c.goAdminLogin} &rarr;</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5 gap-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{c.pinLabel}</label>
                  {savedCredentials && (
                    <button
                      type="button"
                      onClick={handleClearSaved}
                      className="text-[11px] text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Trash2 size={11} /> {c.clearSaved}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <KeyRound size={18} />
                  </div>
                  <input
                    id="pin_code"
                    name="password"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength="4"
                    value={pinCode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setPinCode(val);
                      if (val.length === 4 && employeeCode) {
                        executeLogin(employeeCode, val);
                      }
                    }}
                    autoComplete="current-password"
                    className="w-full pl-11 pr-12 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full focus:ring-2 focus:ring-primary-500 text-base sm:text-sm font-black text-slate-800 dark:text-white tracking-widest outline-none transition-shadow"
                    placeholder="••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    aria-label={t('showHidePin') || 'PIN'}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700/60">
              <div className="relative shrink-0">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="sr-only peer"
                />
                <div
                  className="w-11 h-6 bg-slate-300 dark:bg-slate-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:transition-all after:shadow-xs"
                  style={rememberMe ? { backgroundColor: tc } : {}}
                ></div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs text-slate-800 dark:text-white font-bold block">{c.rememberTitle}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">{c.rememberDesc}</span>
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full font-black py-3.5 rounded-full transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-70 cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' }}
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <LogIn size={20} />}
              <span>{loading ? c.verifying : c.signIn}</span>
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
            <Link
              to="/admin/login"
              className="ui-btn-secondary inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0"
            >
              <Lock size={13} className="ui-accent-text shrink-0" />
              <span className="whitespace-nowrap truncate">{c.adminSwitch}</span>
            </Link>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <button
              type="button"
              onClick={() => setShowGdprModal(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors py-1 px-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
              <span>{c.gdprTrigger}</span>
            </button>
          </div>
        </div>
      </div>

      {showGdprModal && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-3 sm:p-4 select-none animate-in fade-in duration-200 text-left overscroll-contain"
          onClick={() => setShowGdprModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/60 dark:bg-slate-800/40 gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                  <ShieldCheck size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                    {c.gdprTitle}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {c.gdprSub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGdprModal(false)}
                aria-label={t('close')}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto text-xs text-slate-600 dark:text-slate-300 space-y-3.5 leading-relaxed">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl text-slate-800 dark:text-slate-200 text-xs">
                <div className="font-bold flex items-center gap-1.5 mb-1 text-slate-900 dark:text-white text-[11px] uppercase tracking-wider">
                  <Lock size={12} className="text-emerald-500" />
                  <span>{c.gdprLegalBadge}</span>
                </div>
                {c.gdprLegalText}
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {c.gdprSec1Title}
                </h4>
                <p>
                  {c.gdprSec1Body} <strong>{tenant?.name || c.gdprEmployerFallback}</strong>{c.gdprSec1End}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {c.gdprSec2Title}
                </h4>
                <p className="mb-1.5">
                  &bull; <strong>{c.gdprSec2P1Label}</strong> {c.gdprSec2P1Text}
                </p>
                <p>
                  &bull; <strong>{c.gdprSec2P2Label}</strong> {c.gdprSec2P2Text}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {c.gdprSec3Title}
                </h4>
                <p>{c.gdprSec3Text}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {c.gdprSec4Title}
                </h4>
                <p>{c.gdprSec4Text}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {c.gdprSec5Title}
                </h4>
                <p>{c.gdprSec5Text}</p>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                {c.gdprFooterNote}
              </span>
              <button
                type="button"
                onClick={() => setShowGdprModal(false)}
                className="px-5 h-9 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                {c.understood}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
