import React, { useState, useRef, useEffect } from 'react';
import { X, Camera, Upload, Eye, EyeOff } from 'lucide-react';
import { useTranslation } from '../utils/i18n.jsx';

const PROFILE_LABELS = {
  fr: {
    title: 'Modifier le profil',
    close: 'Fermer',
    avatarAlt: 'Aperçu de l’avatar',
    changeAvatar: 'Changer l’avatar',
    lastName: 'Nom',
    firstName: 'Prénom',
    email: 'Adresse e-mail',
    newPassword: 'Nouveau mot de passe (optionnel)',
    passwordPlaceholder: 'Laissez vide pour conserver le mot de passe actuel',
    hidePassword: 'Masquer le mot de passe',
    showPassword: 'Afficher le mot de passe',
    cancel: 'Annuler',
    save: 'Enregistrer'
  },
  nl: {
    title: 'Profiel bewerken',
    close: 'Sluiten',
    avatarAlt: 'Voorbeeld van avatar',
    changeAvatar: 'Avatar wijzigen',
    lastName: 'Achternaam',
    firstName: 'Voornaam',
    email: 'E-mailadres',
    newPassword: 'Nieuw wachtwoord (optioneel)',
    passwordPlaceholder: 'Laat leeg om het huidige wachtwoord te behouden',
    hidePassword: 'Wachtwoord verbergen',
    showPassword: 'Wachtwoord tonen',
    cancel: 'Annuleren',
    save: 'Opslaan'
  },
  en: {
    title: 'Edit Profile',
    close: 'Close',
    avatarAlt: 'Avatar preview',
    changeAvatar: 'Change Avatar',
    lastName: 'Last Name',
    firstName: 'First Name',
    email: 'Email Address',
    newPassword: 'New Password (Optional)',
    passwordPlaceholder: 'Leave blank to keep current password',
    hidePassword: 'Hide password',
    showPassword: 'Show password',
    cancel: 'Cancel',
    save: 'Save'
  }
};

export default function ProfileModal({ isOpen, onClose, user, onSave }) {
  const { language } = useTranslation();
  const L = PROFILE_LABELS[language] || PROFILE_LABELS.fr;
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    nume: user?.nume || '',
    prenume: user?.prenume || '',
    email: user?.email || '',
    parola: ''
  });
  
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) {
      onSave({
        ...user,
        nume: formData.nume,
        prenume: formData.prenume,
        email: formData.email,
        avatar: avatarPreview
      });
    }
    onClose();
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className="ui-sheet-backdrop z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet rounded-2xl w-full max-w-md overflow-hidden mx-auto my-auto overscroll-contain">
        
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">{L.title}</h2>
          <button 
            type="button"
            onClick={onClose}
            aria-label={L.close}
            className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer touch-manipulation"
          >
            <X size={16} className="text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 sm:space-y-6 max-h-[85vh] overflow-y-auto overscroll-contain">
          
          {/* Avatar Upload */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <div 
              onClick={handleAvatarClick}
              className="relative w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors group overflow-hidden"
            >
              {avatarPreview ? (
                <img src={avatarPreview} alt={L.avatarAlt} className="w-full h-full object-cover" />
              ) : (
                <div className="text-center text-slate-400 group-hover:text-slate-500 dark:text-slate-400">
                  <Camera size={24} className="mx-auto" />
                </div>
              )}
              
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Upload size={20} className="text-white" />
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {L.changeAvatar}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L.lastName}</label>
              <input 
                type="text" 
                name="nume"
                value={formData.nume}
                onChange={handleChange}
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-shadow shadow-sm"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L.firstName}</label>
              <input 
                type="text" 
                name="prenume"
                value={formData.prenume}
                onChange={handleChange}
                className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-shadow shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L.email}</label>
            <input 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-shadow shadow-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L.newPassword}</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                name="parola"
                value={formData.parola}
                onChange={handleChange}
                placeholder={L.passwordPlaceholder}
                className="w-full pl-4 pr-10 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-shadow shadow-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? L.hidePassword : L.showPassword}
                title={showPassword ? L.hidePassword : L.showPassword}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer touch-manipulation"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex flex-col-reverse sm:flex-row items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button" 
              onClick={onClose}
              className="w-full sm:w-auto px-5 h-10 text-sm rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold transition-colors text-center whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            >
              {L.cancel}
            </button>
            <button 
              type="submit"
              className="ui-btn-primary w-full sm:w-auto px-5 h-10 text-sm font-bold text-center whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            >
              {L.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
