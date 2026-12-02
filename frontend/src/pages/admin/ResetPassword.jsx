import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { useTranslation } from '../../utils/i18n.jsx';
import LanguageToggle from '../../components/LanguageToggle';
import { applyTenantTheme } from '../../utils/theme';

const RESET_COPY = {
  fr: {
    errInvalidLink: 'Le lien de réinitialisation est invalide ou manquant.',
    errExpiredLink: 'Le lien de réinitialisation a expiré ou n’est pas valide.',
    errVerifyConn: 'Erreur de connexion lors de la vérification du lien.',
    errMinLen: 'Le mot de passe doit contenir au moins 6 caractères.',
    errMismatch: 'Les mots de passe saisis ne correspondent pas.',
    errReset: 'Erreur lors de la réinitialisation du mot de passe.',
    errNetwork: 'Erreur réseau. Veuillez réessayer.',
    subtitle: 'Sécurité du compte & Réinitialisation du mot de passe',
    verifying: 'Vérification du lien de réinitialisation…',
    invalidTitle: 'Lien expiré ou invalide',
    backLogin: 'Retour à la connexion',
    successTitle: 'Mot de passe mis à jour !',
    successDesc: 'Votre nouveau mot de passe a été enregistré avec succès. Redirection automatique vers la page de connexion…',
    goLoginNow: 'Aller à la connexion maintenant',
    chooseNewTitle: 'Choisir un nouveau mot de passe',
    forAccount: 'Pour le compte :',
    newPasswordLabel: 'Nouveau mot de passe',
    minCharsPh: 'Minimum 6 caractères',
    confirmLabel: 'Confirmer le nouveau mot de passe',
    retypePh: 'Saisissez à nouveau le mot de passe',
    hidePass: 'Masquer le mot de passe',
    showPass: 'Afficher le mot de passe',
    updating: 'Mise à jour…',
    updateBtn: 'Mettre à jour le mot de passe',
    cancelBackLogin: 'Annuler et revenir à la connexion'
  },
  nl: {
    errInvalidLink: 'De resetlink is ongeldig of ontbreekt.',
    errExpiredLink: 'De resetlink is verlopen of ongeldig.',
    errVerifyConn: 'Verbindingsfout bij het controleren van de link.',
    errMinLen: 'Het wachtwoord moet minstens 6 tekens bevatten.',
    errMismatch: 'De ingevoerde wachtwoorden komen niet overeen.',
    errReset: 'Fout bij het resetten van het wachtwoord.',
    errNetwork: 'Netwerkfout. Probeer het opnieuw.',
    subtitle: 'Accountbeveiliging & Wachtwoord resetten',
    verifying: 'Resetlink controleren…',
    invalidTitle: 'Link verlopen of ongeldig',
    backLogin: 'Terug naar aanmelden',
    successTitle: 'Wachtwoord bijgewerkt!',
    successDesc: 'Uw nieuwe wachtwoord is succesvol opgeslagen. U wordt automatisch doorgestuurd naar de aanmeldpagina…',
    goLoginNow: 'Nu naar aanmelden gaan',
    chooseNewTitle: 'Kies een nieuw wachtwoord',
    forAccount: 'Voor account:',
    newPasswordLabel: 'Nieuw wachtwoord',
    minCharsPh: 'Minimaal 6 tekens',
    confirmLabel: 'Bevestig nieuw wachtwoord',
    retypePh: 'Voer het wachtwoord opnieuw in',
    hidePass: 'Wachtwoord verbergen',
    showPass: 'Wachtwoord tonen',
    updating: 'Bijwerken…',
    updateBtn: 'Wachtwoord bijwerken',
    cancelBackLogin: 'Annuleren en terug naar aanmelden'
  },
  en: {
    errInvalidLink: 'The password reset link is invalid or missing.',
    errExpiredLink: 'The password reset link has expired or is invalid.',
    errVerifyConn: 'Connection error while verifying the reset link.',
    errMinLen: 'Password must be at least 6 characters long.',
    errMismatch: 'Entered passwords do not match.',
    errReset: 'Error resetting password.',
    errNetwork: 'Network error. Please try again.',
    subtitle: 'Account Security & Password Reset',
    verifying: 'Verifying reset link…',
    invalidTitle: 'Expired or Invalid Link',
    backLogin: 'Back to Sign In',
    successTitle: 'Password Updated!',
    successDesc: 'Your new password has been saved successfully. Redirecting you automatically to the login page…',
    goLoginNow: 'Go to Login now',
    chooseNewTitle: 'Choose a New Password',
    forAccount: 'For account:',
    newPasswordLabel: 'New Password',
    minCharsPh: 'Minimum 6 characters',
    confirmLabel: 'Confirm New Password',
    retypePh: 'Re-enter password',
    hidePass: 'Hide password',
    showPass: 'Show password',
    updating: 'Updating…',
    updateBtn: 'Update Password',
    cancelBackLogin: 'Cancel and return to Login'
  }
};

export default function ResetPassword() {
  const { language } = useTranslation();
  const R = RESET_COPY[language] || RESET_COPY.fr;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [tokenError, setTokenError] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');

  useEffect(() => {
    applyTenantTheme('#18181B');
  }, []);

  useEffect(() => {
    if (!token) {
      setTokenError(R.errInvalidLink);
      setVerifying(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/auth/verify-reset-token/${token}`);
        const data = await res.json();

        if (res.ok && data.valid) {
          setTokenValid(true);
          setUserEmail(data.email || '');
        } else {
          setTokenError(data.error || R.errExpiredLink);
        }
      } catch (err) {
        setTokenError(R.errVerifyConn);
      } finally {
        setVerifying(false);
      }
    };

    verifyToken();
  }, [token, apiUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError(R.errMinLen);
      return;
    }

    if (password !== confirmPassword) {
      setError(R.errMismatch);
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${apiUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || R.errReset);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/admin/login', { replace: true });
      }, 3500);

    } catch (err) {
      setError(R.errNetwork);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative" style={{ background: 'var(--ui-canvas-mesh)' }}>
      <div className="fixed top-4 right-4 z-20">
        <LanguageToggle />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          QR <span className="ui-accent-text">Time</span>
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 font-medium">
          {R.subtitle}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="ui-card py-8 px-6 sm:px-10">
          
          {verifying ? (
            <div className="text-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-primary-600 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-300 font-medium">{R.verifying}</p>
            </div>
          ) : tokenError ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{R.invalidTitle}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                {tokenError}
              </p>
              <Link
                to="/admin/login"
                className="ui-btn-primary inline-flex items-center justify-center gap-2 w-full px-5 h-11 text-sm font-bold whitespace-nowrap shrink-0"
              >
                <ArrowLeft size={16} className="shrink-0" /> <span>{R.backLogin}</span>
              </Link>
            </div>
          ) : success ? (
            <div className="text-center py-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-inner">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{R.successTitle}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                {R.successDesc}
              </p>
              <button
                type="button"
                onClick={() => navigate('/admin/login', { replace: true })}
                className="w-full flex items-center justify-center px-5 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {R.goLoginNow}
              </button>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="text-center mb-6">
                <div className="ui-accent-badge w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <KeyRound size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{R.chooseNewTitle}</h3>
                {userEmail && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {R.forAccount} <span className="font-semibold text-slate-700 dark:text-slate-300">{userEmail}</span>
                  </p>
                )}
              </div>

              {error && (
                <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 rounded-2xl text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  {R.newPasswordLabel}
                </label>
                <div className="relative rounded-full">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={R.minCharsPh}
                    className="block w-full pl-4 pr-11 h-11 border border-slate-200 dark:border-slate-700 rounded-full focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none text-base sm:text-sm transition-shadow shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? R.hidePass : R.showPass}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  {R.confirmLabel}
                </label>
                <div className="relative rounded-full">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={R.retypePh}
                    className="block w-full pl-4 pr-11 h-11 border border-slate-200 dark:border-slate-700 rounded-full focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none text-base sm:text-sm transition-shadow shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? R.hidePass : R.showPass}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="ui-btn-primary w-full flex items-center justify-center gap-2 px-5 h-11 active:scale-95 text-sm font-bold disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin shrink-0" />
                      <span>{R.updating}</span>
                    </>
                  ) : (
                    <span>{R.updateBtn}</span>
                  )}
                </button>
              </div>

              <div className="text-center pt-2">
                <Link
                  to="/admin/login"
                  className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ArrowLeft size={14} className="shrink-0" /> <span>{R.cancelBackLogin}</span>
                </Link>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
