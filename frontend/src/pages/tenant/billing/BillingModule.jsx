import React, { useState, useEffect } from 'react';
import { CreditCard, Download, CheckCircle, Clock, Search, ChevronLeft, ChevronRight, AlertCircle, ExternalLink, PlusCircle, ShieldCheck } from 'lucide-react';
import SelfServiceSubscribeModal from '../../../components/SelfServiceSubscribeModal';
import UpgradeSubscriptionModal from '../../../components/UpgradeSubscriptionModal';
import { getApiUrl, getAuthHeaders } from '../../../utils/apiUrl';
import { useTranslation } from '../../../utils/i18n.jsx';

const BILLING_COPY = {
  fr: {
    locale: 'fr-BE',
    demoPlanName: 'Essai gratuit (15 jours)',
    perEmpPlanName: 'Tarification par employé',
    portalErr: 'Erreur lors de l’ouverture du portail Stripe',
    seatsErr: 'Erreur lors de la mise à jour des licences',
    seatsOk: (n) => `Votre abonnement a été étendu avec succès à ${n} employés.`,
    title: 'Abonnement & Factures',
    subtitle: 'Gérez votre formule actuelle et téléchargez vos factures fiscales.',
    currentPlanHeading: 'Votre formule actuelle',
    demoTitle: 'Période d’essai gratuite',
    trialBadge: 'ESSAI 15 JOURS',
    perEmployeeBadge: 'Par employé',
    freeDuringTrial: '(Gratuit pendant la période d’essai)',
    accountStatusLbl: 'Statut du compte :',
    demoActiveTag: 'Démo active (15 jours)',
    activeEmpsLbl: 'Employés actifs :',
    postDemoRateLbl: 'Tarif convenu après essai :',
    rateUnit: '/ employé / mois',
    freeUntilLbl: 'Valable gratuitement jusqu’au :',
    demoFootnote: 'Pendant la période d’essai, accédez gratuitement à toutes les fonctionnalités sans coût caché ni engagement.',
    fullRateCountLbl: '• Taux plein (≥ 15 jours) :',
    halfRateCountLbl: '• Taux réduit (< 15 jours, 50 %) :',
    estimatedCostLbl: 'Coût estimé :',
    beVatNote: 'TVA belge 21 % applicable sur facture',
    euReverseNote: '0 % TVA • Autoliquidation B2B UE',
    nextInvoiceDateLbl: 'Prochaine date de facturation :',
    autoInvoiceFootnote: 'La facture est émise automatiquement selon le nombre d’employés actifs.',
    perMonth: '/ mois',
    nextPaymentLbl: 'Prochain paiement',
    stripeSubTitle: 'Abonnement Stripe',
    activeBadge: 'ACTIF',
    contractedSeatsLbl: 'Licences souscrites :',
    seatsSuffix: 'employés',
    occupiedSeatsLbl: 'Licences utilisées :',
    ofDivider: 'sur',
    addSeatsBtn: 'Augmenter les licences (Prorata)',
    openingPortal: 'Ouverture en cours...',
    openStripePortalBtn: 'Portail Stripe (Carte & Factures)',
    trialBoxTitle: 'Période d’essai active',
    trialBoxDesc: (d) => `Essai gratuit jusqu’au ${d}. Pack minimum : 10 employés (99,00 € / mois).`,
    activateNowBtn: 'Activer l’abonnement',
    stdRateNote: (r) => `Tarif standard : ${r} € / employé / mois.`,
    setupCardBtn: 'Configurer le paiement par carte',
    invoicesHistoryTitle: 'Historique des factures',
    searchPh: 'Rechercher une facture...',
    thNum: 'N°',
    thInvoice: 'Facture',
    thDue: 'Échéance',
    thAmount: 'Montant',
    thStatus: 'Statut',
    thActions: 'Actions',
    loadingInvoices: 'Chargement des factures...',
    noInvoices: 'Aucune facture émise pour le moment.',
    paidStatus: 'Payée',
    unpaidStatus: 'Impayée',
    showLbl: 'Afficher',
    allOpt: 'Tous',
    totalLbl: 'Total :',
    pageOf: (p, t) => `Page ${p} sur ${t}`
  },
  nl: {
    locale: 'nl-BE',
    demoPlanName: 'Gratis proefperiode (15 dagen)',
    perEmpPlanName: 'Tarief per werknemer',
    portalErr: 'Fout bij openen van het Stripe-portaal',
    seatsErr: 'Fout bij het bijwerken van het aantal medewerkers',
    seatsOk: (n) => `Uw abonnement is succesvol uitgebreid naar ${n} werknemers.`,
    title: 'Abonnement & Facturen',
    subtitle: 'Beheer uw huidige formule en download fiscale facturen.',
    currentPlanHeading: 'Uw huidige formule',
    demoTitle: 'Gratis proefperiode',
    trialBadge: 'PROEF 15 DAGEN',
    perEmployeeBadge: 'Per werknemer',
    freeDuringTrial: '(Gratis tijdens proefperiode)',
    accountStatusLbl: 'Accountstatus:',
    demoActiveTag: 'Demo actief (15 dagen)',
    activeEmpsLbl: 'Actieve werknemers:',
    postDemoRateLbl: 'Afgesproken tarief nadien:',
    rateUnit: '/ werknemer / maand',
    freeUntilLbl: 'Gratis geldig tot:',
    demoFootnote: 'Tijdens de proefperiode heeft u gratis toegang tot alle functies zonder verborgen kosten of verplichtingen.',
    fullRateCountLbl: '• Volledig tarief (≥ 15 dagen):',
    halfRateCountLbl: '• Verlaagd tarief (< 15 dagen, 50%):',
    estimatedCostLbl: 'Geschatte kosten:',
    beVatNote: 'Belgische 21% btw van toepassing op factuur',
    euReverseNote: '0% btw • EU B2B btw-verlegging',
    nextInvoiceDateLbl: 'Volgende factuurdatum:',
    autoInvoiceFootnote: 'Facturen worden automatisch opgesteld op basis van geregistreerde actieve medewerkers.',
    perMonth: '/ maand',
    nextPaymentLbl: 'Volgende betaling',
    stripeSubTitle: 'Stripe-abonnement',
    activeBadge: 'ACTIEF',
    contractedSeatsLbl: 'Gecontracteerde plaatsen:',
    seatsSuffix: 'medewerkers',
    occupiedSeatsLbl: 'Gebruikte plaatsen:',
    ofDivider: 'van',
    addSeatsBtn: 'Plaatsen uitbreiden (Prorata)',
    openingPortal: 'Openen...',
    openStripePortalBtn: 'Stripe-portaal (Kaart & Facturen)',
    trialBoxTitle: 'Actieve proefperiode',
    trialBoxDesc: (d) => `Gratis proefperiode tot ${d}. Minimumpakket: 10 werknemers (€ 99,00 / maand).`,
    activateNowBtn: 'Abonnement nu activeren',
    stdRateNote: (r) => `Standaardtarief: ${r} € / werknemer / maand.`,
    setupCardBtn: 'Kaartbetaling instellen',
    invoicesHistoryTitle: 'Factuurgeschiedenis',
    searchPh: 'Zoek facturen...',
    thNum: 'Nr.',
    thInvoice: 'Factuur',
    thDue: 'Vervaldatum',
    thAmount: 'Bedrag',
    thStatus: 'Status',
    thActions: 'Acties',
    loadingInvoices: 'Facturen laden...',
    noInvoices: 'Nog geen facturen uitgegeven.',
    paidStatus: 'Betaald',
    unpaidStatus: 'Onbetaald',
    showLbl: 'Toon',
    allOpt: 'Alle',
    totalLbl: 'Totaal:',
    pageOf: (p, t) => `Pagina ${p} van ${t}`
  },
  en: {
    locale: 'en-GB',
    demoPlanName: 'Free Trial Period (15 Days)',
    perEmpPlanName: 'Per-Employee Pricing',
    portalErr: 'Error opening Stripe Billing Portal',
    seatsErr: 'Error updating seat count',
    seatsOk: (n) => `Subscription successfully expanded to ${n} employees.`,
    title: 'Subscription & Invoices',
    subtitle: 'Manage your current plan and download tax invoices.',
    currentPlanHeading: 'Your Current Plan',
    demoTitle: 'Free Trial Period',
    trialBadge: '15-DAY TRIAL',
    perEmployeeBadge: 'Per Employee',
    freeDuringTrial: '(Free during trial)',
    accountStatusLbl: 'Account Status:',
    demoActiveTag: 'Active Demo (15 days)',
    activeEmpsLbl: 'Active Employees:',
    postDemoRateLbl: 'Post-trial Rate:',
    rateUnit: '/ employee / month',
    freeUntilLbl: 'Free access until:',
    demoFootnote: 'During your trial you have full complimentary access to all attendance features with zero hidden fees.',
    fullRateCountLbl: '• Full rate (≥ 15 days):',
    halfRateCountLbl: '• Prorated rate (< 15 days, 50%):',
    estimatedCostLbl: 'Estimated Cost:',
    beVatNote: 'Belgian 21% VAT applied on invoice',
    euReverseNote: '0% VAT • EU B2B Reverse Charge',
    nextInvoiceDateLbl: 'Next Invoice Date:',
    autoInvoiceFootnote: 'Invoices are issued automatically based on registered active employees.',
    perMonth: '/ month',
    nextPaymentLbl: 'Next payment',
    stripeSubTitle: 'Stripe Subscription',
    activeBadge: 'ACTIVE',
    contractedSeatsLbl: 'Contracted seats:',
    seatsSuffix: 'employees',
    occupiedSeatsLbl: 'Used seats:',
    ofDivider: 'of',
    addSeatsBtn: 'Increase Seats (Prorata)',
    openingPortal: 'Opening...',
    openStripePortalBtn: 'Stripe Portal (Card & Invoices)',
    trialBoxTitle: 'Active Trial Period',
    trialBoxDesc: (d) => `Complimentary trial until ${d}. Minimum plan: 10 employees (€99.00 / month).`,
    activateNowBtn: 'Activate Subscription Now',
    stdRateNote: (r) => `Standard rate: €${r} / employee / month.`,
    setupCardBtn: 'Set Up Card Payment',
    invoicesHistoryTitle: 'Invoice History',
    searchPh: 'Search invoices...',
    thNum: 'No.',
    thInvoice: 'Invoice',
    thDue: 'Due Date',
    thAmount: 'Amount',
    thStatus: 'Status',
    thActions: 'Actions',
    loadingInvoices: 'Loading invoices...',
    noInvoices: 'No invoices issued yet.',
    paidStatus: 'Paid',
    unpaidStatus: 'Unpaid',
    showLbl: 'Show',
    allOpt: 'All',
    totalLbl: 'Total:',
    pageOf: (p, t) => `Page ${p} of ${t}`
  }
};

export default function BillingModule({ tenant }) {
  const { language } = useTranslation();
  const c = BILLING_COPY[language] || BILLING_COPY.fr;

  const [invoices, setInvoices] = useState([]);
  const [plan, setPlan] = useState(null);
  const [stripeSub, setStripeSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const getBaseUrl = () => getApiUrl();
  const getHeaders = () => getAuthHeaders();

  const fetchStripeStatus = async () => {
    try {
      const baseUrl = getBaseUrl();
      const res = await fetch(`${baseUrl}/api/stripe/subscription/${tenant.id}`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setStripeSub(data);
      }
    } catch (err) {
      console.error('Stripe status error:', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const baseUrl = getBaseUrl();
      const [planRes, invRes] = await Promise.all([
        fetch(`${baseUrl}/api/tenants/${tenant.id}/billing/plan`, { headers: getHeaders() }),
        fetch(`${baseUrl}/api/tenants/${tenant.id}/billing/invoices`, { headers: getHeaders() })
      ]);
      if (planRes.ok) {
        setPlan(await planRes.json());
      } else {
        setPlan({
          plan_name: tenant?.subscription_status === 'DEMO' ? c.demoPlanName : c.perEmpPlanName,
          is_demo: tenant?.subscription_status === 'DEMO',
          demo_expires_at: tenant?.demo_expires_at,
          price_per_employee: parseFloat(tenant?.price_per_employee) || 9.90,
          billing_type: 'per_employee',
          active_employees: 1,
          full_rate_count: 1,
          half_rate_count: 0,
          estimated_eur: 0.00,
          renewal_date: tenant?.demo_expires_at || new Date().toISOString()
        });
      }
      if (invRes.ok) setInvoices(await invRes.json());
      await fetchStripeStatus();
    } catch (err) {
      console.warn('Billing fetch fallback:', err.message);
      setPlan({
        plan_name: tenant?.subscription_status === 'DEMO' ? c.demoPlanName : c.perEmpPlanName,
        is_demo: tenant?.subscription_status === 'DEMO',
        demo_expires_at: tenant?.demo_expires_at,
        price_per_employee: parseFloat(tenant?.price_per_employee) || 9.90,
        billing_type: 'per_employee',
        active_employees: 1,
        full_rate_count: 1,
        half_rate_count: 0,
        estimated_eur: 0.00,
        renewal_date: tenant?.demo_expires_at || new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenant.id]);

  const handleOpenStripePortal = async () => {
    try {
      setOpeningPortal(true);
      const baseUrl = getBaseUrl();
      const res = await fetch(`${baseUrl}/api/stripe/create-portal-session`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          tenantId: tenant.id,
          returnUrl: window.location.href
        })
      });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || c.portalErr);
      }
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setOpeningPortal(false);
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    if (!search) return true;
    const s = search.toLowerCase();
    const invId = inv.id.toString().padStart(4, '0');
    return invId.includes(s) || inv.status?.toLowerCase().includes(s) || inv.amount?.toString().includes(s);
  });

  const total = filteredInvoices.length;
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [total, rowsPerPage, page, safePage]);

  const currentRows = filteredInvoices.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  return (
    <div className="space-y-6 w-full">
      {errorMsg && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-4 rounded-2xl flex items-start gap-3">
          <AlertCircle className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" size={20} />
          <p className="text-sm font-semibold text-red-800 dark:text-red-300">{errorMsg}</p>
        </div>
      )}

      {actionSuccess && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4 rounded-2xl flex items-start gap-3">
          <CheckCircle className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={20} />
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">{actionSuccess}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden relative self-start">
          <div className="h-1.5 w-full bg-primary-600"></div>
          <div className="p-6">
            <h3 className="font-bold text-slate-500 dark:text-slate-400 text-xs mb-4 uppercase tracking-wider">{c.currentPlanHeading}</h3>
            {loading ? (
              <div className="animate-pulse h-32 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
            ) : plan ? (
              <>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                    {plan.is_demo ? c.demoTitle : plan.plan_name}
                  </div>
                  {plan.is_demo ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0">
                      {c.trialBadge}
                    </span>
                  ) : (
                    plan.billing_type === 'per_employee' && (
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        {c.perEmployeeBadge}
                      </span>
                    )
                  )}
                </div>

                {plan.is_demo ? (
                  <>
                    <div className="flex items-baseline gap-1.5 mb-4">
                      <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">0.00 €</span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.freeDuringTrial}</span>
                    </div>

                    <div className="space-y-3 mb-6 p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-xs">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-600 dark:text-slate-400 font-medium">{c.accountStatusLbl}</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-300">{c.demoActiveTag}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                        <span>{c.activeEmpsLbl}</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">{plan.active_employees || 1}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                        <span>{c.postDemoRateLbl}</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                          {(plan.price_per_employee || 9.90).toFixed(2)} € {c.rateUnit}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 flex justify-between items-center">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{c.freeUntilLbl}</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {plan.demo_expires_at ? new Date(plan.demo_expires_at).toLocaleDateString(c.locale) : '-'}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-2 leading-relaxed">
                      {c.demoFootnote}
                    </div>
                  </>
                ) : plan.billing_type === 'per_employee' ? (
                  <>
                    <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{(plan.price_per_employee || 9.90).toFixed(2)} €</span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">{c.rateUnit}</span>
                    </div>

                    <div className="space-y-3 mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">{c.activeEmpsLbl}</span>
                        <span className="font-bold text-slate-900 dark:text-white text-sm tabular-nums">{plan.active_employees}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                        <span>{c.fullRateCountLbl}</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">{plan.full_rate_count}</span>
                      </div>
                      {plan.half_rate_count > 0 && (
                        <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                          <span>{c.halfRateCountLbl}</span>
                          <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">{plan.half_rate_count}</span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{c.estimatedCostLbl}</span>
                        <div className="text-right">
                          <div className="font-bold text-slate-900 dark:text-white text-sm tabular-nums">{(plan.estimated_eur || 0).toFixed(2)} €</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {(tenant?.country_code || 'BE').toUpperCase() === 'BE' ? c.beVatNote : c.euReverseNote}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-6 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex justify-between">
                        <span>{c.nextInvoiceDateLbl}</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">{new Date(plan.renewal_date).toLocaleDateString(c.locale)}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-2">
                        {c.autoInvoiceFootnote}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-end gap-1 mb-6">
                      <span className="text-xl font-bold text-slate-800 dark:text-white tabular-nums">{plan.price}</span>
                      <span className="text-xs font-semibold text-slate-500 pb-1">{plan.currency || 'EUR'} {c.perMonth}</span>
                    </div>

                    <div className="space-y-4 mb-8">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">{c.nextPaymentLbl}</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">{new Date(plan.renewal_date).toLocaleDateString(c.locale)}</span>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : null}

            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
              {stripeSub?.stripe_subscription_id ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.stripeSubTitle}</span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 whitespace-nowrap shrink-0">
                      {c.activeBadge}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-500 dark:text-slate-400">{c.contractedSeatsLbl}</span>
                      <strong className="text-slate-900 dark:text-white tabular-nums whitespace-nowrap">{stripeSub.subscription_seats} {c.seatsSuffix}</strong>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>{c.occupiedSeatsLbl}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">{stripeSub.active_employees} {c.ofDivider} {stripeSub.subscription_seats}</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${stripeSub.active_employees >= stripeSub.subscription_seats ? 'bg-amber-500' : 'bg-[var(--tenant-accent)]'}`}
                        style={{ width: `${Math.min(100, (stripeSub.active_employees / (stripeSub.subscription_seats || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setShowUpgradeModal(true)}
                      className="ui-btn-primary w-full h-9 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <PlusCircle size={14} />
                      <span>{c.addSeatsBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={openingPortal}
                      onClick={handleOpenStripePortal}
                      className="w-full h-9 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ExternalLink size={14} />
                      <span>{openingPortal ? c.openingPortal : c.openStripePortalBtn}</span>
                    </button>
                  </div>
                </>
              ) : plan?.is_demo || tenant?.subscription_status === 'DEMO' ? (
                <div className="space-y-3">
                  <div className="ui-inset-card p-3.5 rounded-2xl text-xs space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ShieldCheck size={14} className="ui-accent-text shrink-0" />
                      <span>{c.trialBoxTitle}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      {c.trialBoxDesc(plan?.demo_expires_at ? new Date(plan.demo_expires_at).toLocaleDateString(c.locale) : '-')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSubscribeModal(true)}
                    className="ui-btn-primary w-full h-10 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CreditCard size={15} />
                    <span>{c.activateNowBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {c.stdRateNote((plan?.price_per_employee || 9.90).toFixed(2))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSubscribeModal(true)}
                    className="ui-btn-primary w-full h-10 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CreditCard size={16} />
                    <span>{c.setupCardBtn}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            <h3 className="font-bold text-slate-900 dark:text-white mr-4 whitespace-nowrap">{c.invoicesHistoryTitle}</h3>
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                className="w-full h-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white text-base sm:text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all pl-10 pr-20 shadow-sm"
                placeholder={c.searchPh}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 pointer-events-none tabular-nums">
                  {total} {c.ofDivider} {invoices.length}
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[550px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-16 text-center">{c.thNum}</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thInvoice}</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thDue}</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">{c.thAmount}</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">{c.thStatus}</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right w-24">{c.thActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {loading ? (
                  <tr><td colSpan="6" className="py-8 text-center text-slate-400 font-medium">{c.loadingInvoices}</td></tr>
                ) : currentRows.length === 0 ? (
                  <tr><td colSpan="6" className="py-12 text-center text-slate-400 font-medium bg-slate-50/50 dark:bg-slate-900/50">{c.noInvoices}</td></tr>
                ) : (
                  currentRows.map((invoice, index) => (
                    <tr key={invoice.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="py-3 px-4 text-center text-slate-400 font-semibold text-xs tabular-nums">
                        {(safePage - 1) * rowsPerPage + index + 1}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white text-sm">
                        {invoice.invoice_number || `INV-${invoice.id.toString().padStart(4, '0')}`}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {new Date(invoice.due_date).toLocaleDateString(c.locale)}
                      </td>
                      <td className="py-3 px-4 text-sm font-bold text-slate-900 dark:text-white text-right tabular-nums whitespace-nowrap">
                        {parseFloat(invoice.amount).toFixed(2)} {invoice.currency === 'RON' ? 'EUR' : (invoice.currency || 'EUR')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {invoice.status === 'PAID' ? (
                            <>
                              <CheckCircle size={14} className="text-slate-400" />
                              {c.paidStatus}
                            </>
                          ) : (
                            <>
                              <Clock size={14} className="text-slate-400" />
                              {c.unpaidStatus}
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button aria-label={c.thInvoice} className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors inline-flex items-center justify-center cursor-pointer">
                          <Download size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900 rounded-b-2xl">
            <div className="flex flex-wrap items-center justify-between sm:justify-start w-full sm:w-auto gap-3 sm:gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-2 whitespace-nowrap">
                {c.showLbl}
                <select
                  value={rowsPerPage}
                  onChange={e => setRowsPerPage(Number(e.target.value))}
                  className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 outline-none focus:ring-1 focus:ring-primary-500 transition-shadow rounded-full px-2.5 py-1 text-base sm:text-sm"
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={9999}>{c.allOpt}</option>
                </select>
              </span>
              <span className="whitespace-nowrap">{c.totalLbl} <strong className="text-slate-700 dark:text-white tabular-nums">{total}</strong></span>
            </div>
            <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              <span className="whitespace-nowrap tabular-nums">{c.pageOf(page, totalPages || 1)}</span>
              <button
                aria-label="Previous page"
                className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                onClick={() => setPage(p => p - 1)}
                disabled={page === 1}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                aria-label="Next page"
                className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                onClick={() => setPage(p => p + 1)}
                disabled={page === totalPages}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <SelfServiceSubscribeModal
        isOpen={showSubscribeModal}
        onClose={() => setShowSubscribeModal(false)}
        initialTenant={tenant}
        lang={language}
      />

      <UpgradeSubscriptionModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        tenant={tenant}
        currentSeats={stripeSub?.subscription_seats || 10}
        activeEmployees={stripeSub?.active_employees || 0}
        onSuccess={async (newSeats) => {
          setActionSuccess(c.seatsOk(newSeats));
          await fetchData();
          setTimeout(() => setActionSuccess(null), 4000);
        }}
      />
    </div>
  );
}
