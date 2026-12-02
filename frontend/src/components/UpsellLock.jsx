import React from 'react';
import { Lock, Sparkles, ChevronRight } from 'lucide-react';
import { useTranslation } from '../utils/i18n.jsx';

const UPSELL_LABELS = {
  fr: {
    badge: 'Module Premium',
    defaultDesc: "Cette fonctionnalité n'est pas incluse dans votre abonnement actuel. Contactez l'administrateur de la plateforme pour débloquer ce module.",
    requestUnlock: 'Demander le déblocage',
    mailtoSubject: 'Demande de déblocage du module Premium'
  },
  nl: {
    badge: 'Premium Module',
    defaultDesc: 'Deze functie is niet inbegrepen in uw huidige abonnement. Neem contact op met de platformbeheerder om deze module te ontgrendelen.',
    requestUnlock: 'Ontgrendeling aanvragen',
    mailtoSubject: 'Aanvraag ontgrendeling Premium-module'
  },
  en: {
    badge: 'Premium Module',
    defaultDesc: 'This feature is not included in your current plan. Contact the platform administrator to unlock this module.',
    requestUnlock: 'Request Unlock',
    mailtoSubject: 'Request to Unlock Premium Module'
  }
};

export default function UpsellLock({ title, description, themeColor }) {
  const { language } = useTranslation();
  const L = UPSELL_LABELS[language] || UPSELL_LABELS.fr;

  return (
    <div className="flex-1 flex items-center justify-center p-6 h-full min-h-[70vh]">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 p-8 text-center relative overflow-hidden">
        {/* Background Decoration */}
        <div 
          className="absolute top-0 left-0 right-0 h-32 opacity-10"
          style={{ background: `linear-gradient(to bottom, var(--tenant-accent), transparent)` }}
        ></div>
        
        <div className="relative z-10 min-w-0">
          <div 
            className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 shadow-inner ui-accent-badge"
          >
            <Lock size={32} />
          </div>
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-wider mb-4 whitespace-nowrap shrink-0">
            <Sparkles size={14} className="text-amber-500 shrink-0" />
            <span>{L.badge}</span>
          </div>
          
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-3">{title}</h2>
          
          <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
            {description || L.defaultDesc}
          </p>
          
          <button 
            type="button"
            onClick={() => window.location.href = `mailto:contact@qrtime.be?subject=${encodeURIComponent(L.mailtoSubject)}`}
            className="ui-btn-primary w-full flex items-center justify-center gap-2 px-5 h-11 text-sm font-bold transition-transform hover:scale-[1.01] active:scale-95 whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
          >
            <span>{L.requestUnlock}</span>
            <ChevronRight size={18} className="shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
