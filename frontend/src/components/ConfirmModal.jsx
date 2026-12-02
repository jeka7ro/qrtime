import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useTranslation } from '../utils/i18n.jsx';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmText, cancelText, isDanger = true }) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolvedConfirm = confirmText || t('confirm');
  const resolvedCancel = cancelText || t('cancel');

  return (
    <div
      className="ui-sheet-backdrop z-[110] flex items-center justify-center p-4 overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet rounded-2xl w-full max-w-md overflow-hidden overscroll-contain">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center gap-3">
          <h3 className="font-bold text-lg flex items-center gap-2 text-slate-800 dark:text-white min-w-0">
            {isDanger && <AlertTriangle className="text-red-500 shrink-0" size={20} />}
            <span className="truncate">{title}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors shrink-0 cursor-pointer touch-manipulation"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-slate-600 dark:text-slate-300 font-medium">
            {message}
          </p>
          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-5 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            >
              {resolvedCancel}
            </button>
            <button
              type="button"
              onClick={() => { onConfirm(); onClose(); }}
              className={`flex-1 px-5 h-10 rounded-full text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${isDanger ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm' : 'ui-btn-primary'}`}
            >
              {resolvedConfirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
