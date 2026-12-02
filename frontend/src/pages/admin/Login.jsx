import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Mail, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle, X, Send, Clock, ShieldCheck, Lock, QrCode } from 'lucide-react';
import { updatePageFavicon } from '../../utils/favicon';
import { applyTenantTheme } from '../../utils/theme';
import LanguageToggle from '../../components/LanguageToggle';
import { useTranslation } from '../../utils/i18n.jsx';

const LOGIN_COPY = {
  fr: {
    errGeneric: 'Une erreur est survenue.',
    errConn: 'Erreur de connexion.',
    errAuth: 'Erreur d’authentification',
    errNet: 'Erreur réseau. Vérifiez la connexion au serveur.',
    platformSubtitle: 'Authentification Plateforme',
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'email@entreprise.be',
    passwordLabel: 'Mot de passe',
    hidePass: 'Masquer le mot de passe',
    showPass: 'Afficher le mot de passe',
    rememberMe: 'Se souvenir de moi',
    forgotPass: 'Mot de passe oublié ?',
    loggingIn: 'Connexion…',
    loginBtn: 'Se connecter',
    gdprBtn: 'Politique de confidentialité & RGPD',
    checkEmailTitle: 'Vérifiez votre boîte e-mail !',
    checkEmailPre: 'Si l’adresse ',
    checkEmailPost: ' est enregistrée, vous venez de recevoir un e-mail contenant votre lien de réinitialisation.',
    linkValid30: 'Ce lien est valable pendant 30 minutes.',
    understoodClose: 'Compris, fermer',
    forgotModalTitle: 'Mot de passe oublié ?',
    forgotModalDesc: 'Saisissez l’adresse e-mail de votre compte administrateur pour recevoir un lien sécurisé de réinitialisation.',
    sending: 'Envoi…',
    sendResetBtn: 'Envoyer le lien de réinitialisation',
    cancel: 'Annuler',
    gdprTitle: 'Politique de confidentialité (RGPD)',
    gdprSub: 'Règlement (UE) 2016/679 • Accès Administrateur',
    gdprSecTitle: 'Sécurité & Chiffrement des données',
    gdprSecText: 'La plateforme QR Time applique des protocoles chiffrés TLS/HTTPS, le hachage bcrypt et une isolation stricte des données multi-tenant.',
    gdprH1: '1. Données du compte administrateur',
    gdprP1: 'Adresse e-mail, identifiants d’authentification, rôle attribué, adresse IP de connexion et journaux d’audit administratifs.',
    gdprH2: '2. Finalité et base juridique',
    gdprP2: 'Exécution des services contractuels (Art. 6.1.b), sécurité du système (Art. 6.1.f — intérêt légitime) et obligations légales de suivi du temps de travail (CJUE C-55/18 & SPF Emploi).',
    gdprH3: '3. Confidentialité des données des travailleurs',
    gdprP3: 'En tant qu’administrateur, vous êtes tenu de préserver la confidentialité des relevés de pointage et registres de présence, utilisés exclusivement à des fins légitimes RH et de contrôle social.',
    gdprH4: '4. Vos droits selon le RGPD',
    gdprP4a: 'Vous disposez d’un droit d’accès, de rectification, de limitation et du droit de contacter l’',
    gdprP4b: 'APD / GBA',
    gdprP4c: ' (www.autoriteprotectiondonnees.be).',
    gdprFooter: 'QR Time • Système sécurisé',
    understood: 'Compris',
    close: 'Fermer'
  },
  nl: {
    errGeneric: 'Er is een fout opgetreden.',
    errConn: 'Verbindingsfout.',
    errAuth: 'Aanmeldfout',
    errNet: 'Netwerkfout. Controleer de verbinding met de server.',
    platformSubtitle: 'Platformauthenticatie',
    emailLabel: 'E-mailadres',
    emailPlaceholder: 'email@bedrijf.be',
    passwordLabel: 'Wachtwoord',
    hidePass: 'Wachtwoord verbergen',
    showPass: 'Wachtwoord tonen',
    rememberMe: 'Onthoud mij',
    forgotPass: 'Wachtwoord vergeten?',
    loggingIn: 'Aanmelden…',
    loginBtn: 'Aanmelden',
    gdprBtn: 'Privacybeleid & AVG (GDPR)',
    checkEmailTitle: 'Controleer uw e-mail!',
    checkEmailPre: 'Als het adres ',
    checkEmailPost: ' geregistreerd is, hebt u een e-mail ontvangen met een herstellink.',
    linkValid30: 'Deze link is 30 minuten geldig.',
    understoodClose: 'Begrepen, sluiten',
    forgotModalTitle: 'Wachtwoord vergeten?',
    forgotModalDesc: 'Voer het e-mailadres van uw beheerdersaccount in en wij sturen u een veilige herstellink.',
    sending: 'Verzenden…',
    sendResetBtn: 'Herstellink verzenden',
    cancel: 'Annuleren',
    gdprTitle: 'Privacybeleid (AVG / GDPR)',
    gdprSub: 'Verordening (EU) 2016/679 • Beheerderstoegang',
    gdprSecTitle: 'Beveiliging & Gegevensversleuteling',
    gdprSecText: 'Het QR Time-platform past versleutelde TLS/HTTPS-protocollen, bcrypt-hashing en strikte multi-tenant gegevensisolatie toe.',
    gdprH1: '1. Gegevens van het beheerdersaccount',
    gdprP1: 'E-mailadres, inloggegevens, toegewezen rol, IP-adres van aanmelding en administratieve auditlogboeken.',
    gdprH2: '2. Doel en rechtsgrondslag',
    gdprP2: 'Uitvoering van contractuele diensten (Art. 6(1)(b)), systeembeveiliging (Art. 6(1)(f) — gerechtvaardigd belang) en wettelijke tijdregistratieverplichtingen (HvJ C-55/18 & FOD WASO).',
    gdprH3: '3. Vertrouwelijkheid van werknemersgegevens',
    gdprP3: 'Als beheerder bent u verplicht de vertrouwelijkheid van tijdregistraties en aanwezigheidsregisters te waarborgen, uitsluitend voor legitieme HR- en inspectiedoeleinden.',
    gdprH4: '4. Uw rechten onder de AVG',
    gdprP4a: 'U hebt recht op inzage, rectificatie, beperking en het recht om een klacht in te dienen bij de ',
    gdprP4b: 'GBA / APD',
    gdprP4c: ' (www.gegevensbeschermingsautoriteit.be).',
    gdprFooter: 'QR Time • Beveiligd systeem',
    understood: 'Begrepen',
    close: 'Sluiten'
  },
  en: {
    errGeneric: 'An error occurred.',
    errConn: 'Connection error.',
    errAuth: 'Authentication error',
    errNet: 'Network error. Please check your server connection.',
    platformSubtitle: 'Platform Sign In',
    emailLabel: 'Email Address',
    emailPlaceholder: 'email@company.be',
    passwordLabel: 'Password',
    hidePass: 'Hide password',
    showPass: 'Show password',
    rememberMe: 'Remember me',
    forgotPass: 'Forgot password?',
    loggingIn: 'Signing in…',
    loginBtn: 'Sign In',
    gdprBtn: 'Privacy Policy & GDPR',
    checkEmailTitle: 'Check Your Email!',
    checkEmailPre: 'If the address ',
    checkEmailPost: ' is registered, you will receive an email with your password reset link.',
    linkValid30: 'This link is valid for 30 minutes.',
    understoodClose: 'Got it, close',
    forgotModalTitle: 'Forgot Password?',
    forgotModalDesc: 'Enter the email address of your administrator account and we will send you a secure reset link.',
    sending: 'Sending…',
    sendResetBtn: 'Send Reset Link',
    cancel: 'Cancel',
    gdprTitle: 'Privacy Policy (GDPR)',
    gdprSub: 'Regulation (EU) 2016/679 • Administrator Access',
    gdprSecTitle: 'Data Security & Encryption',
    gdprSecText: 'QR Time uses encrypted TLS/HTTPS protocols, bcrypt password hashing, and strict multi-tenant data isolation.',
    gdprH1: '1. Administrator Account Data',
    gdprP1: 'Email address, authentication credentials, assigned role, login IP address, and administrative audit logs.',
    gdprH2: '2. Purpose & Legal Basis',
    gdprP2: 'Performance of contractual services (Art. 6(1)(b)), system security (Art. 6(1)(f) — legitimate interest), and statutory working-time recording obligations (CJEU C-55/18 & Belgian Labor Law).',
    gdprH3: '3. Confidentiality of Employee Data',
    gdprP3: 'As an administrator, you must protect the confidentiality of employee time records and attendance registers, using them strictly for legitimate HR and social audit purposes.',
    gdprH4: '4. Your Rights Under GDPR',
    gdprP4a: 'You have the right of access, rectification, restriction, and the right to lodge a complaint with ',
    gdprP4b: 'APD / GBA',
    gdprP4c: ' (www.dataprotectionauthority.be).',
    gdprFooter: 'QR Time • Secured System',
    understood: 'Got it',
    close: 'Close'
  }
};

// Helper pentru extragerea tenantului fixat din URL (query param ?tenant=... sau subdomeniu hostname)
const getUrlTenant = () => {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const param = urlParams.get('tenant') || urlParams.get('t');
    if (param) return param.toLowerCase().trim();

    const hostname = window.location.hostname;
    const isRailwayHost = hostname.endsWith('.up.railway.app') || hostname.endsWith('.railway.app');
    const hostParts = hostname.split('.');
    if (!isRailwayHost && hostParts.length >= 2 && !['localhost', 'qr', 'scan', 'pontaj', 'www'].includes(hostParts[0])) {
      return hostParts[0].toLowerCase().trim();
    }
  } catch {
    return null;
  }
  return null;
};

export default function AdminLogin() {
  const { language } = useTranslation();
  const L = LOGIN_COPY[language] || LOGIN_COPY.fr;
  const navigate = useNavigate();
  const lockedTenant = getUrlTenant();

  // Inițializare email: DOAR dacă utilizatorul a bifat anterior "Ține-mă minte"
  const isRemembered = localStorage.getItem('admin_remember_me') === 'true';
  const [rememberMe, setRememberMe] = useState(isRemembered);

  const [email, setEmail] = useState(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlEmail = urlParams.get('email');
      if (urlEmail && urlEmail.includes('@')) return urlEmail.trim();
    } catch {}
    if (!isRemembered) return '';
    if (lockedTenant) {
      return localStorage.getItem(`saved_admin_email_${lockedTenant}`) || '';
    }
    return localStorage.getItem('saved_admin_email') || '';
  });

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tenant dynamic branding state
  const [tenantBranding, setTenantBranding] = useState(null);
  const [logoError, setLogoError] = useState(false);
  const [isFetchingBranding, setIsFetchingBranding] = useState(false);
  const lastFetchedEmailRef = useRef('');

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // GDPR Policy Modal State
  const [showGdprModal, setShowGdprModal] = useState(false);

  // Helper pentru interogarea branding-ului public
  const fetchBranding = async (queryObj) => {
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      const params = new URLSearchParams(queryObj);
      setIsFetchingBranding(true);
      const res = await fetch(`${apiUrl}/api/tenants/public-branding?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.found) {
          setTenantBranding(data);
          setLogoError(false);
          applyTenantTheme(data.theme_color || '#18181B');
          updatePageFavicon(data.favicon_url || '/favicon.png', `${data.name || 'QR Time'} - ${L.loginBtn}`);
          return true;
        } else {
          setTenantBranding(null);
          applyTenantTheme('#18181B');
        }
      }
    } catch (err) {
      console.warn('Eroare la preluarea branding-ului public:', err);
    } finally {
      setIsFetchingBranding(false);
    }
    return false;
  };

  useEffect(() => {
    if (!showForgotModal && !showGdprModal) return;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (showForgotModal) setShowForgotModal(false);
      else if (showGdprModal) setShowGdprModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showForgotModal, showGdprModal]);

  // 1. Verificare sesiune activă (Persistent Login): dacă există deja un token valid, intrăm direct în Dashboard
  // Astfel Chrome nu mai încearcă să completeze parola și nu mai declanșează promptul de Touch ID / macOS
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp && payload.exp * 1000 > Date.now()) {
          navigate('/admin/dashboard', { replace: true });
          return;
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    if (lockedTenant) {
      fetchBranding({ subdomain: lockedTenant });
      return;
    }

    // Dacă este furnizat email în URL (ex: link WhatsApp / Email notificare)
    const urlParams = new URLSearchParams(window.location.search);
    const urlEmail = urlParams.get('email');
    if (urlEmail && urlEmail.includes('@')) {
      lastFetchedEmailRef.current = urlEmail.toLowerCase().trim();
      fetchBranding({ email: urlEmail });
      return;
    }

    // Dacă nu avem tenant în URL și utilizatorul a salvat anterior emailul cu "Ține-mă minte"
    if (isRemembered) {
      const savedEmail = localStorage.getItem('saved_admin_email');
      if (savedEmail && savedEmail.includes('@')) {
        lastFetchedEmailRef.current = savedEmail.toLowerCase().trim();
        fetchBranding({ email: savedEmail });
      }
    }
  }, [lockedTenant, isRemembered, navigate]);

  // 2. Schimbare dinamică a temei pe măsură ce utilizatorul tastează emailul (DOAR dacă pagina nu e fixată pe un tenant din URL)
  useEffect(() => {
    if (lockedTenant) return; // NICIODATĂ nu suprascrie tenantul fixat din URL

    if (!email || !email.includes('@')) {
      if (!email || email.trim() === '') {
        setTenantBranding(null);
        lastFetchedEmailRef.current = '';
      }
      return;
    }

    const cleanEmail = email.toLowerCase().trim();
    const domainPart = cleanEmail.split('@')[1];
    if (!domainPart || domainPart.length < 3) return;
    if (cleanEmail === lastFetchedEmailRef.current) return;

    const timer = setTimeout(() => {
      lastFetchedEmailRef.current = cleanEmail;
      fetchBranding({ email: cleanEmail });
    }, 400);

    return () => clearTimeout(timer);
  }, [email, lockedTenant]);

  const handleEmailBlur = () => {
    if (lockedTenant) return;
    if (email && email.includes('@')) {
      const cleanEmail = email.toLowerCase().trim();
      if (cleanEmail !== lastFetchedEmailRef.current) {
        lastFetchedEmailRef.current = cleanEmail;
        fetchBranding({ email: cleanEmail });
      }
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (!forgotEmail || !forgotEmail.trim()) {
      setForgotError('Introdu adresa de email.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || L.errGeneric);
      }
      setForgotSuccess(true);
    } catch (err) {
      setForgotError(err.message || L.errConn);
    } finally {
      setForgotLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      const currentSubdomain = tenantBranding?.subdomain || lockedTenant;
      if (rememberMe) {
        localStorage.setItem('admin_remember_me', 'true');
        localStorage.setItem('saved_admin_email', email);
        if (currentSubdomain) {
          localStorage.setItem(`saved_admin_email_${currentSubdomain}`, email);
        }
      } else {
        localStorage.removeItem('admin_remember_me');
        localStorage.removeItem('saved_admin_email');
        if (currentSubdomain) {
          localStorage.removeItem(`saved_admin_email_${currentSubdomain}`);
        }
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || L.errAuth);
        return;
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      if (data.user.role === 'SUPERADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(L.errNet);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fundal personalizat activ pentru orice tenant configurat cu portal_bg_image_url
  const isRestaurantTheme = !!tenantBranding?.portal_bg_image_url;
  const brandColor = tenantBranding?.theme_color || '#18181B';
  const isDarkBrand = brandColor === '#000000' || brandColor === '#111827' || brandColor === '#0f172a';

  return (
    <div 
      className={`min-h-screen relative flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 select-none overflow-hidden transition-colors duration-500`}
      style={
        !isRestaurantTheme && tenantBranding?.portal_bg_color
          ? { backgroundColor: tenantBranding.portal_bg_color }
          : !isRestaurantTheme
          ? { background: 'var(--ui-canvas-mesh)' }
          : {}
      }
    >
      {/* Language Switcher top-right */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageToggle countryCode={tenantBranding?.country_code || 'BE'} />
      </div>

      {/* 1. Fundal Personalizat pentru companie */}
      {isRestaurantTheme && (
        <div 
          className="fixed inset-0 bg-cover bg-center transition-all duration-1000 ease-out -z-10 scale-105 transform"
          style={{ backgroundImage: `url(${tenantBranding.portal_bg_image_url})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/80 backdrop-blur-[1px]" />
        </div>
      )}

      {/* 2. Header & Logo Branding */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 text-center mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
        {tenantBranding?.logo_url && !logoError ? (
          <div className="flex flex-col items-center">
            {isRestaurantTheme ? (
              <div className="relative inline-flex items-center justify-center p-3 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/15 shadow-2xl mb-4 transition-all hover:scale-105">
                <img 
                  src={tenantBranding.logo_url} 
                  alt={tenantBranding.name || 'Logo'} 
                  className="h-16 max-w-[220px] object-contain drop-shadow-md"
                  onError={() => setLogoError(true)}
                />
              </div>
            ) : (
              <div className="relative inline-flex items-center justify-center p-3 bg-white dark:bg-slate-800 rounded-3xl shadow-md shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700/80 mb-3.5 transition-transform hover:scale-105">
                <img 
                  src={tenantBranding.logo_url} 
                  alt={tenantBranding.name || 'Logo'} 
                  className="h-20 max-w-[200px] object-contain"
                  onError={() => setLogoError(true)}
                />
              </div>
            )}
            
            <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${
              isRestaurantTheme ? 'text-white drop-shadow-sm' : 'text-slate-900 dark:text-white'
            }`}>
              {tenantBranding.name}
            </h1>
            <p className={`mt-1 text-xs font-bold uppercase tracking-widest ${
              isRestaurantTheme ? 'text-slate-300/80' : 'text-slate-500 dark:text-slate-400'
            }`}>
              {L.platformSubtitle}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="relative w-16 h-16 rounded-2xl ui-accent-solid flex items-center justify-center shadow-xl mb-4 border border-white/20 overflow-hidden">
              <div className="animate-qr-breathe">
                <QrCode size={32} />
              </div>
              <div 
                className="absolute left-1 right-1 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_10px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
              />
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              QR <span className="ui-accent-text">Time</span>
            </h1>
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {L.platformSubtitle}
            </p>
          </div>
        )}
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 w-full animate-in fade-in zoom-in-95 duration-300">
        <div className={`py-8 px-6 sm:px-10 rounded-2xl transition-shadow ${
          isRestaurantTheme 
            ? 'backdrop-blur-2xl bg-white/95 dark:bg-slate-900/90 shadow-2xl shadow-black/50 border border-white/40 dark:border-slate-800' 
            : 'ui-card'
        }`}>
          
          {error && (
            <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-2xl text-xs font-bold flex items-center gap-3">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                {L.emailLabel}
              </label>
              <div className="relative rounded-full shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={handleEmailBlur}
                  autoComplete="username email"
                  className="block w-full pl-10 pr-4 h-11 border border-slate-200 dark:border-slate-700 rounded-full focus:ring-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none text-base sm:text-sm transition-shadow shadow-xs"
                  style={{
                    '--tw-ring-color': brandColor
                  }}
                  placeholder={L.emailPlaceholder}
                />
                {isFetchingBranding && (
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                    <Loader2 size={16} className="animate-spin text-slate-400" />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                {L.passwordLabel}
              </label>
              <div className="relative rounded-full shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <KeyRound size={18} />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="block w-full pl-10 pr-10 h-11 border border-slate-200 dark:border-slate-700 rounded-full focus:ring-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none text-base sm:text-sm transition-shadow shadow-xs"
                  style={{
                    '--tw-ring-color': brandColor
                  }}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? L.hidePass : L.showPass}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-primary-600 focus:ring-primary-500 cursor-pointer"
                />
                <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-400">{L.rememberMe}</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setShowForgotModal(true);
                  setForgotError('');
                  setForgotSuccess(false);
                  setForgotEmail(email || '');
                }}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {L.forgotPass}
              </button>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 h-11 rounded-full text-sm font-bold shadow-md transition-transform active:scale-98 cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                style={{
                  background: isRestaurantTheme && isDarkBrand ? '#1C1C1E' : 'var(--tenant-accent-gradient)',
                  color: isRestaurantTheme && isDarkBrand ? '#FFFFFF' : 'var(--tenant-accent-fg)',
                  border: isRestaurantTheme && isDarkBrand ? '1px solid rgba(255, 255, 255, 0.25)' : '0.5px solid rgba(0, 0, 0, 0.08)',
                  boxShadow: isRestaurantTheme && isDarkBrand ? '0 10px 25px -5px rgba(0, 0, 0, 0.5)' : '0 4px 14px -2px var(--tenant-accent-shadow)'
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin shrink-0" />
                    <span>{L.loggingIn}</span>
                  </>
                ) : (
                  <span>{L.loginBtn}</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <button
              type="button"
              onClick={() => setShowGdprModal(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300 transition-colors py-1 px-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
              <span>{L.gdprBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {showForgotModal && (
        <div 
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-200 overscroll-contain"
          onClick={() => setShowForgotModal(false)}
        >
          <div 
            className="ui-sheet text-slate-900 dark:text-white w-full max-w-md rounded-2xl p-6 sm:p-8 relative overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              type="button"
              onClick={() => setShowForgotModal(false)}
              aria-label={L.close}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {forgotSuccess ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <CheckCircle2 size={36} />
                </div>
                <h3 className="text-2xl font-black mb-2">{L.checkEmailTitle}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  {L.checkEmailPre}<strong className="text-slate-900 dark:text-white">{forgotEmail}</strong>{L.checkEmailPost}
                  <br /><br />
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Clock size={13} className="shrink-0" />
                    <span>{L.linkValid30}</span>
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full h-11 rounded-full text-white text-sm font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: isRestaurantTheme && isDarkBrand ? '#0f172a' : brandColor,
                    border: isRestaurantTheme && isDarkBrand ? '1px solid rgba(255, 255, 255, 0.25)' : 'none'
                  }}
                >
                  {L.understoodClose}
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword}>
                <div className="text-center mb-6">
                  <div className="ui-accent-badge w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <KeyRound size={22} />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight">{L.forgotModalTitle}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {L.forgotModalDesc}
                  </p>
                </div>

                {forgotError && (
                  <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 rounded-2xl text-xs font-semibold flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{forgotError}</span>
                  </div>
                )}

                <div className="mb-6">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    {L.emailLabel}
                  </label>
                  <div className="relative rounded-full shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail size={18} />
                    </div>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder={L.emailPlaceholder}
                      className="block w-full pl-10 pr-4 h-11 border border-slate-200 dark:border-slate-700 rounded-full focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none text-base sm:text-sm transition-shadow"
                      style={{
                        '--tw-ring-color': brandColor
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full flex items-center justify-center gap-2 h-11 rounded-full text-white text-sm font-bold shadow-md transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: isRestaurantTheme && isDarkBrand ? '#0f172a' : brandColor,
                      border: isRestaurantTheme && isDarkBrand ? '1px solid rgba(255, 255, 255, 0.25)' : 'none'
                    }}
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin shrink-0" />
                        <span>{L.sending}</span>
                      </>
                    ) : (
                      <>
                        <Send size={16} className="shrink-0" />
                        <span>{L.sendResetBtn}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="w-full h-10 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {L.cancel}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {showGdprModal && (
        <div 
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-3 sm:p-4 select-none animate-in fade-in duration-200 text-left overscroll-contain"
          onClick={() => setShowGdprModal(false)}
        >
          <div 
            className="ui-sheet rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200 overscroll-contain"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/60 dark:bg-slate-800/40">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                  <ShieldCheck size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                    {L.gdprTitle}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {L.gdprSub}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowGdprModal(false)}
                aria-label={L.close}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto overscroll-contain text-xs text-slate-600 dark:text-slate-300 space-y-3.5 leading-relaxed">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl text-slate-800 dark:text-slate-200 text-xs">
                <div className="font-bold flex items-center gap-1.5 mb-1 text-slate-900 dark:text-white text-[11px] uppercase tracking-wider">
                  <Lock size={12} className="ui-accent-text shrink-0" />
                  <span>{L.gdprSecTitle}</span>
                </div>
                {L.gdprSecText}
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {L.gdprH1}
                </h4>
                <p>{L.gdprP1}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {L.gdprH2}
                </h4>
                <p>{L.gdprP2}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {L.gdprH3}
                </h4>
                <p>{L.gdprP3}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                  {L.gdprH4}
                </h4>
                <p>
                  {L.gdprP4a}<strong>{L.gdprP4b}</strong>{L.gdprP4c}
                </p>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                {L.gdprFooter}
              </span>
              <button
                type="button"
                onClick={() => setShowGdprModal(false)}
                className="px-5 h-8 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs transition-colors shadow-xs cursor-pointer shrink-0 whitespace-nowrap"
              >
                {L.understood}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
