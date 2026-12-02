import React, { useState, useEffect } from 'react';
import { X, Users, UserPlus, User, Info, Mail, Lock, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { useTranslation } from '../utils/i18n.jsx';
import ConfirmModal from './ConfirmModal';

const ADMIN_MODAL_LABELS = {
  fr: {
    errFetch: 'Erreur lors du chargement des administrateurs locaux.',
    errGeneric: 'Une erreur est survenue.',
    errPasswordMismatch: 'Les mots de passe ne correspondent pas.',
    errReset: 'Une erreur est survenue lors de la réinitialisation du mot de passe.',
    errDelete: 'Erreur lors de la suppression de l’administrateur.',
    subtitle: 'Administrateurs locaux',
    close: 'Fermer',
    configuredTitle: 'Administrateurs configurés',
    addAdmin: 'Ajouter un administrateur',
    addNewTitle: 'Ajouter un nouvel administrateur',
    nameLabel: 'Nom de l’administrateur',
    namePlaceholder: 'Ex : Jean Dupont',
    emailLabel: 'Adresse e-mail *',
    emailPlaceholder: 'email@entreprise.be',
    passwordLabel: 'Mot de passe d’accès *',
    hidePassword: 'Masquer le mot de passe',
    showPassword: 'Afficher le mot de passe',
    cancel: 'Annuler',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    loading: 'Chargement…',
    emptyTitle: 'Aucun administrateur local',
    emptyDesc: 'Ajoutez le premier administrateur pour cette entreprise.',
    addedOn: 'Ajouté le {date}',
    resetPasswordTitle: 'Réinitialiser le mot de passe',
    deleteConfirmTitle: 'Supprimer l’administrateur',
    deleteConfirmMsg: 'Êtes-vous sûr de vouloir supprimer cet administrateur ? Cette action est irréversible.',
    deleteBtnTitle: 'Supprimer l’administrateur',
    newPasswordPlaceholder: 'Nouveau mot de passe…',
    confirmPasswordPlaceholder: 'Confirmer le mot de passe…',
    noteLabel: 'Note :',
    noteText1: 'Les administrateurs locaux peuvent gérer ',
    noteStrong: 'uniquement',
    noteText2: ' les données de leur entreprise (qrtime.be). Ils n’ont pas accès aux autres entreprises ni à ce panneau SaaS.'
  },
  nl: {
    errFetch: 'Fout bij het ophalen van lokale beheerders.',
    errGeneric: 'Er is een fout opgetreden.',
    errPasswordMismatch: 'Wachtwoorden komen niet overeen.',
    errReset: 'Er is een fout opgetreden bij het resetten van het wachtwoord.',
    errDelete: 'Fout bij het verwijderen van de beheerder.',
    subtitle: 'Lokale beheerders',
    close: 'Sluiten',
    configuredTitle: 'Geconfigureerde beheerders',
    addAdmin: 'Beheerder toevoegen',
    addNewTitle: 'Nieuwe beheerder toevoegen',
    nameLabel: 'Naam beheerder',
    namePlaceholder: 'Bijv.: Jan Peeters',
    emailLabel: 'E-mailadres *',
    emailPlaceholder: 'email@bedrijf.be',
    passwordLabel: 'Toegangswachtwoord *',
    hidePassword: 'Wachtwoord verbergen',
    showPassword: 'Wachtwoord tonen',
    cancel: 'Annuleren',
    save: 'Opslaan',
    saving: 'Opslaan…',
    loading: 'Laden…',
    emptyTitle: 'Geen lokale beheerders',
    emptyDesc: 'Voeg de eerste beheerder voor dit bedrijf toe.',
    addedOn: 'Toegevoegd op {date}',
    resetPasswordTitle: 'Wachtwoord resetten',
    deleteConfirmTitle: 'Beheerder verwijderen',
    deleteConfirmMsg: 'Weet u zeker dat u deze beheerder wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.',
    deleteBtnTitle: 'Beheerder verwijderen',
    newPasswordPlaceholder: 'Nieuw wachtwoord…',
    confirmPasswordPlaceholder: 'Bevestig wachtwoord…',
    noteLabel: 'Opmerking:',
    noteText1: 'Lokale beheerders kunnen ',
    noteStrong: 'enkel',
    noteText2: ' de gegevens van hun eigen bedrijf beheren (qrtime.be). Zij hebben geen toegang tot andere bedrijven of dit SaaS-paneel.'
  },
  en: {
    errFetch: 'Error loading local administrators.',
    errGeneric: 'An error occurred.',
    errPasswordMismatch: 'Passwords do not match.',
    errReset: 'An error occurred while resetting the password.',
    errDelete: 'Error deleting administrator.',
    subtitle: 'Local Administrators',
    close: 'Close',
    configuredTitle: 'Configured Administrators',
    addAdmin: 'Add Admin',
    addNewTitle: 'Add New Administrator',
    nameLabel: 'Administrator Name',
    namePlaceholder: 'e.g. John Smith',
    emailLabel: 'Email Address *',
    emailPlaceholder: 'email@company.be',
    passwordLabel: 'Access Password *',
    hidePassword: 'Hide password',
    showPassword: 'Show password',
    cancel: 'Cancel',
    save: 'Save',
    saving: 'Saving…',
    loading: 'Loading…',
    emptyTitle: 'No local administrators',
    emptyDesc: 'Add the first administrator for this company.',
    addedOn: 'Added on {date}',
    resetPasswordTitle: 'Reset Password',
    deleteConfirmTitle: 'Delete Administrator',
    deleteConfirmMsg: 'Are you sure you want to delete this administrator? This action cannot be undone.',
    deleteBtnTitle: 'Delete Admin',
    newPasswordPlaceholder: 'New password…',
    confirmPasswordPlaceholder: 'Confirm password…',
    noteLabel: 'Note:',
    noteText1: 'Local administrators can ',
    noteStrong: 'only',
    noteText2: ' manage their own company data (qrtime.be). They cannot access other companies or this SaaS panel.'
  }
};

export default function TenantAdminsModal({ isOpen, onClose, tenant }) {
  const { language, locale } = useTranslation();
  const L = ADMIN_MODAL_LABELS[language] || ADMIN_MODAL_LABELS.fr;
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' });
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [resettingAdminId, setResettingAdminId] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [confirmDeleteAdminId, setConfirmDeleteAdminId] = useState(null);

  useEffect(() => {
    if (isOpen && tenant?.id) {
      fetchAdmins();
    }
  }, [isOpen, tenant]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !confirmDeleteAdminId) onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, confirmDeleteAdminId, onClose]);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/admins`);
      if (!res.ok) throw new Error(L.errFetch);
      const data = await res.json();
      setAdmins(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/admins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newAdmin.name, email: newAdmin.email, password: newAdmin.password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || L.errGeneric);
      
      setAdmins([...admins, data]);
      setShowAddForm(false);
      setNewAdmin({ name: '', email: '', password: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (adminId) => {
    if (!newPassword || !confirmPassword) return;
    if (newPassword !== confirmPassword) {
      setError(L.errPasswordMismatch);
      return;
    }

    setIsResetting(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/admins/${adminId}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || L.errReset);
      
      setResettingAdminId(null);
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsResetting(false);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!confirmDeleteAdminId) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/admins/${confirmDeleteAdminId}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || L.errDelete);
      }
      setAdmins(admins.filter(a => a.id !== confirmDeleteAdminId));
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmDeleteAdminId(null);
    }
  };

  if (!isOpen || !tenant) return null;

  return (
    <div
      className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet rounded-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] overscroll-contain">
        
        {/* Header */}
        <div className="px-6 py-5 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700/50 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-4 min-w-0">
            {tenant.logo_url ? (
              <img src={tenant.logo_url} alt={tenant.nume} className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0" />
            ) : (
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm shrink-0"
                style={{ backgroundColor: tenant.culoare || '#18181B' }}
              >
                {tenant.nume.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight truncate">{tenant.nume}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-tight">{L.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={L.close}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer touch-manipulation"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-6 bg-slate-50 dark:bg-slate-800/50">
          
          <div className="flex items-center justify-between gap-3 mb-6">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 min-w-0">
              <Users size={14} className="shrink-0" /> <span className="truncate">{L.configuredTitle}</span>
            </h3>
            {!showAddForm && (
              <button 
                type="button"
                onClick={() => setShowAddForm(true)}
                className="ui-btn-primary flex items-center gap-1.5 text-sm font-bold h-10 px-4 whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
              >
                <UserPlus size={16} className="shrink-0" /> <span>{L.addAdmin}</span>
              </button>
            )}
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-sm font-bold text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Add Admin Sub-form */}
          {showAddForm && (
            <form onSubmit={handleAddSubmit} className="mb-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-primary-100 dark:border-slate-700 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4">{L.addNewTitle}</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.nameLabel}</label>
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      value={newAdmin.name}
                      onChange={e => setNewAdmin({...newAdmin, name: e.target.value})}
                      className="w-full pl-10 pr-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-shadow shadow-sm"
                      placeholder={L.namePlaceholder}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.emailLabel}</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="email" 
                      value={newAdmin.email}
                      onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                      required
                      className="w-full pl-10 pr-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-shadow shadow-sm"
                      placeholder={L.emailPlaceholder}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{L.passwordLabel}</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type={showAddPassword ? "text" : "password"} 
                      value={newAdmin.password}
                      onChange={e => setNewAdmin({...newAdmin, password: e.target.value})}
                      required
                      className="w-full pl-10 pr-10 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 dark:text-white outline-none transition-shadow shadow-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAddPassword(!showAddPassword)}
                      aria-label={showAddPassword ? L.hidePassword : L.showPassword}
                      title={showAddPassword ? L.hidePassword : L.showPassword}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      {showAddPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => { setShowAddForm(false); setError(null); }}
                    className="px-4 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {L.cancel}
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="ui-btn-primary flex items-center gap-1.5 px-4 h-9 text-sm font-bold disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus size={14} className="shrink-0" /> <span>{L.save}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* List or Empty State */}
          {loading ? (
            <div className="text-center py-10 text-slate-400 font-medium">{L.loading}</div>
          ) : admins.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <Users size={28} className="text-slate-300" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">{L.emptyTitle}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">{L.emptyDesc}</p>
            </div>
          ) : (
            <div className="space-y-3 mb-8">
              {admins.map(admin => (
                <div key={admin.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 font-bold shrink-0">
                        {(admin.name || admin.email).substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        {admin.name && <div className="text-sm font-bold text-slate-800 dark:text-white truncate">{admin.name}</div>}
                        <div className={`text-xs truncate ${admin.name ? 'text-slate-500 dark:text-slate-400 font-medium' : 'text-sm font-bold text-slate-800 dark:text-white'}`}>{admin.email}</div>
                        <div className="text-[11px] text-slate-400 tabular-nums">{L.addedOn.replace('{date}', new Date(admin.created_at).toLocaleDateString(locale))}</div>
                      </div>
                    </div>
                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button 
                        type="button"
                        onClick={() => {
                          setResettingAdminId(admin.id);
                          setNewPassword('');
                          setConfirmPassword('');
                          setShowNewPassword(false);
                          setShowConfirmPassword(false);
                          setError(null);
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 hover:bg-orange-50 hover:text-orange-600 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                        title={L.resetPasswordTitle}
                        aria-label={L.resetPasswordTitle}
                      >
                        <Lock size={14} />
                      </button>
                      <button 
                        type="button"
                        onClick={() => setConfirmDeleteAdminId(admin.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 hover:bg-red-50 hover:text-red-600 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                        title={L.deleteBtnTitle}
                        aria-label={L.deleteBtnTitle}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Inline Reset Password Form */}
                  {resettingAdminId === admin.id && (
                    <div className="mt-2 p-3 bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/50 rounded-2xl flex flex-col gap-2">
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="relative flex-1">
                          <input 
                            type={showNewPassword ? "text" : "password"} 
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            placeholder={L.newPasswordPlaceholder}
                            className="w-full h-9 pl-3 pr-8 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-orange-300 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            aria-label={showNewPassword ? L.hidePassword : L.showPassword}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title={showNewPassword ? L.hidePassword : L.showPassword}
                          >
                            {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                        <div className="relative flex-1">
                          <input 
                            type={showConfirmPassword ? "text" : "password"} 
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            placeholder={L.confirmPasswordPlaceholder}
                            className="w-full h-9 pl-3 pr-8 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-orange-300 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            aria-label={showConfirmPassword ? L.hidePassword : L.showPassword}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title={showConfirmPassword ? L.hidePassword : L.showPassword}
                          >
                            {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button 
                          type="button"
                          onClick={() => {
                            setResettingAdminId(null);
                            setShowNewPassword(false);
                            setShowConfirmPassword(false);
                            setError(null);
                          }}
                          className="px-3 h-8 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {L.cancel}
                        </button>
                        <button 
                          type="button"
                          onClick={() => handleResetPassword(admin.id)}
                          disabled={!newPassword || !confirmPassword || isResetting}
                          className="px-3 h-8 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-full disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {isResetting ? L.saving : L.save}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Info Box */}
          <div className="ui-inset-card p-4 rounded-2xl flex gap-3 mt-4">
            <div className="ui-accent-text mt-0.5 shrink-0">
              <Info size={16} />
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong>{L.noteLabel}</strong> {L.noteText1}<strong>{L.noteStrong}</strong>{L.noteText2}
            </p>
          </div>

        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(confirmDeleteAdminId)}
        onClose={() => setConfirmDeleteAdminId(null)}
        onConfirm={handleDeleteAdmin}
        title={L.deleteConfirmTitle}
        message={L.deleteConfirmMsg}
        confirmText={L.deleteBtnTitle}
        cancelText={L.cancel}
        isDanger
      />
    </div>
  );
}
