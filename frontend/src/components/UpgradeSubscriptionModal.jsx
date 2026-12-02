import React, { useState, useEffect } from 'react';
import { X, Users, Plus, ShieldCheck, ArrowRight, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { getApiUrl } from '../utils/apiUrl';
import { useTranslation } from '../utils/i18n.jsx';

const UPGRADE_LABELS = {
  fr: {
    errPositive: 'Veuillez choisir un nombre positif de places à ajouter.',
    errStripe: 'Erreur lors de la mise à jour de l’abonnement Stripe',
    eyebrow: 'Extension de capacité d’abonnement',
    title: 'Ajouter de nouvelles places (Prorata Stripe)',
    close: 'Fermer',
    successTitle: 'Abonnement mis à jour avec succès',
    successDesc: 'La nouvelle capacité est de {count} employés.',
    currentSeats: 'Capacité actuelle souscrite :',
    activeEmployees: 'Employés actifs enregistrés :',
    employeesCount: '{count} employés',
    howManyLabel: 'Combien de places souhaitez-vous ajouter ?',
    seatSingular: 'place',
    seatPlural: 'places',
    customPlaceholder: 'Ou saisissez un autre nombre…',
    newTotalSeats: 'Nouvelle capacité totale :',
    newMonthlyRate: 'Nouveau tarif mensuel de base ({price} € / employé) :',
    perMonth: '{amount} € / mois',
    prorataNote: 'Stripe débite automatiquement sur la carte enregistrée le montant calculé au prorata pour les {count} nouvelles places, uniquement pour les jours restants du mois en cours.',
    cancel: 'Annuler',
    processing: 'Traitement…',
    confirmAdd: 'Confirmer (+{count} places)'
  },
  nl: {
    errPositive: 'Kies een positief aantal plaatsen om toe te voegen.',
    errStripe: 'Fout bij het bijwerken van het Stripe-abonnement',
    eyebrow: 'Uitbreiding abonnementscapaciteit',
    title: 'Nieuwe plaatsen toevoegen (Stripe prorata)',
    close: 'Sluiten',
    successTitle: 'Abonnement succesvol bijgewerkt',
    successDesc: 'De nieuwe capaciteit bedraagt {count} medewerkers.',
    currentSeats: 'Huidige gecontracteerde capaciteit:',
    activeEmployees: 'Actieve geregistreerde medewerkers:',
    employeesCount: '{count} medewerkers',
    howManyLabel: 'Hoeveel plaatsen wilt u toevoegen?',
    seatSingular: 'plaats',
    seatPlural: 'plaatsen',
    customPlaceholder: 'Of voer een ander aantal in…',
    newTotalSeats: 'Nieuwe totale capaciteit:',
    newMonthlyRate: 'Nieuw maandelijks basistarief (€ {price} / medewerker):',
    perMonth: '€ {amount} / maand',
    prorataNote: 'Stripe brengt automatisch het proratabedrag voor de {count} nieuwe plaatsen in rekening op de opgeslagen kaart, enkel voor de resterende dagen van de huidige maand.',
    cancel: 'Annuleren',
    processing: 'Verwerken…',
    confirmAdd: 'Bevestigen (+{count} plaatsen)'
  },
  en: {
    errPositive: 'Please enter a positive number of seats to add.',
    errStripe: 'Error updating Stripe subscription',
    eyebrow: 'Subscription Capacity Upgrade',
    title: 'Add New Seats (Stripe Prorata)',
    close: 'Close',
    successTitle: 'Subscription updated successfully',
    successDesc: 'Your new capacity is {count} employees.',
    currentSeats: 'Current contracted capacity:',
    activeEmployees: 'Registered active employees:',
    employeesCount: '{count} employees',
    howManyLabel: 'How many seats would you like to add?',
    seatSingular: 'seat',
    seatPlural: 'seats',
    customPlaceholder: 'Or enter another number…',
    newTotalSeats: 'New total capacity:',
    newMonthlyRate: 'New monthly base rate (€{price} / employee):',
    perMonth: '€{amount} / month',
    prorataNote: 'Stripe automatically charges your saved card on a prorated basis for the {count} new seats, only for the remaining days of the current billing month.',
    cancel: 'Cancel',
    processing: 'Processing…',
    confirmAdd: 'Confirm (+{count} seats)'
  }
};

export default function UpgradeSubscriptionModal({
  isOpen,
  onClose,
  tenant,
  currentSeats = 10,
  activeEmployees = 0,
  onSuccess
}) {
  const { language } = useTranslation();
  const L = UPGRADE_LABELS[language] || UPGRADE_LABELS.fr;
  const [seatsToAdd, setSeatsToAdd] = useState(10);
  const [customSeats, setCustomSeats] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentCount = parseInt(currentSeats, 10) || 10;
  const addition = customSeats ? (parseInt(customSeats, 10) || 0) : seatsToAdd;
  const targetSeats = currentCount + addition;
  const pricePerSeat = tenant?.price_per_employee ? parseFloat(tenant.price_per_employee) : (tenant?.country_code === 'BE' ? 9.90 : 5.00);
  const newMonthlyTotal = parseFloat((targetSeats * pricePerSeat).toFixed(2));
  const additionalMonthlyTotal = parseFloat((addition * pricePerSeat).toFixed(2));

  const handleSelectPreset = (amount) => {
    setCustomSeats('');
    setSeatsToAdd(amount);
  };

  const handleConfirmUpgrade = async () => {
    if (addition <= 0) {
      setError(L.errPositive);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/stripe/update-seats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: tenant?.id,
          subscriptionId: tenant?.stripe_subscription_id,
          newSeats: targetSeats
        })
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || L.errStripe);
      }

      setSuccess(true);
      if (onSuccess) {
        onSuccess(targetSeats);
      }
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="ui-sheet relative w-full max-w-lg rounded-2xl overflow-hidden flex flex-col overscroll-contain">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider ui-accent-text">
              {L.eyebrow}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {L.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={L.close}
            className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0 touch-manipulation"
          >
            <X size={18} />
          </button>
        </div>

        {/* Corp Modal */}
        <div className="p-6 space-y-5 overflow-y-auto overscroll-contain">
          {error && (
            <div className="p-4 text-xs font-semibold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-2xl border border-red-200 dark:border-red-900 flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle size={32} />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {L.successTitle}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {L.successDesc.replace('{count}', String(targetSeats))}
              </p>
            </div>
          ) : (
            <>
              {/* Status curent */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80">
                <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span>{L.currentSeats}</span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">{L.employeesCount.replace('{count}', String(currentCount))}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>{L.activeEmployees}</span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">{L.employeesCount.replace('{count}', String(activeEmployees))}</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${activeEmployees >= currentCount ? 'bg-amber-500' : 'bg-[var(--tenant-accent)]'}`}
                    style={{ width: `${Math.min(100, (activeEmployees / (currentCount || 1)) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Selectie locuri noi */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {L.howManyLabel}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[1, 5, 10, 20].map((amt) => {
                    const isSelected = !customSeats && seatsToAdd === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleSelectPreset(amt)}
                        className={`h-11 px-3 rounded-full text-xs font-bold transition-colors border flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 touch-manipulation ${
                          isSelected
                            ? 'ui-accent-solid border-transparent shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                        }`}
                      >
                        <Plus size={13} className="shrink-0" />
                        <span>+{amt} {amt === 1 ? L.seatSingular : L.seatPlural}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative pt-1">
                  <input
                    type="number"
                    min="1"
                    max="500"
                    placeholder={L.customPlaceholder}
                    value={customSeats}
                    onChange={(e) => setCustomSeats(e.target.value)}
                    className="w-full h-10 px-4 text-base sm:text-xs font-semibold rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] transition-shadow placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Rezumat financiar si Prorata Stripe */}
              <div className="ui-inset-card p-4 rounded-2xl space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{L.newTotalSeats}</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm tabular-nums">{L.employeesCount.replace('{count}', String(targetSeats))}</span>
                </div>
                <div className="flex justify-between items-center text-xs gap-2">
                  <span className="text-slate-600 dark:text-slate-300">{L.newMonthlyRate.replace('{price}', pricePerSeat.toFixed(2))}</span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap shrink-0">{L.perMonth.replace('{amount}', newMonthlyTotal.toFixed(2))}</span>
                </div>
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {L.prorataNote.replace('{count}', String(addition))}
                </div>
              </div>

              {/* Butoane Actiune */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-11 px-4 rounded-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
                >
                  {L.cancel}
                </button>
                <button
                  type="button"
                  disabled={loading || addition <= 0}
                  onClick={handleConfirmUpgrade}
                  className="ui-btn-primary flex-1 h-11 px-4 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 touch-manipulation"
                >
                  <ShieldCheck size={16} className="shrink-0" />
                  <span>{loading ? L.processing : L.confirmAdd.replace('{count}', String(addition))}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
