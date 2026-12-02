import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../utils/apiUrl';
import { 
  X, 
  Check, 
  CreditCard, 
  ShieldCheck, 
  Users, 
  Building, 
  Mail, 
  User, 
  Sparkles, 
  ArrowRight,
  Globe,
  MapPin,
  Lock,
  FileCheck
} from 'lucide-react';

const MODAL_I18N = {
  fr: {
    badge: "QR Time • Formule Professionnelle",
    title: "Commande en Ligne & Paiement Sécurisé",
    seatsTitle: "Nombre d'employés sous contrat",
    seatsSub: "Ajustable à tout moment avec calcul prorata automatique",
    seatsUnit: "salariés",
    rateLabel: "Tarif :",
    ratePerSeat: "9,90 € HTVA / employé / mois",
    perMonth: "/ mois",
    vatNoteBe: "TVA 21% belge incluse sur facture",
    vatNoteEu: "TVA 0% • Taxe inversée B2B intracommunautaire",
    companyLabel: "Nom de l'entreprise (SRL / BV) *",
    companyPlaceholder: "ex: Brasserie Grand-Place SRL",
    countryLabel: "Pays d'enregistrement *",
    emailLabel: "Email administrateur (facturation) *",
    emailPlaceholder: "direction@entreprise.be",
    adminNameLabel: "Nom du signataire / gérant",
    adminNamePlaceholder: "ex: Jean-Luc Dupont",
    vatLabel: "Numéro de TVA intracommunautaire",
    vatPlaceholder: "ex: BE 0123.456.789",
    addressLabel: "Adresse du siège social / Facturation",
    addressPlaceholder: "ex: Rue de la Loi 16, 1000 Bruxelles",
    subdomainLabel: "Adresse dédiée de votre borne",
    subdomainPlaceholder: "nom-entreprise",
    subdomainDomain: ".qrtime.be",
    benefitsTitle: "Inclus dans votre abonnement :",
    benefit1: "Pointage illimité sur tablettes et smartphones",
    benefit2: "Exports conformes SD Worx, Liantis, Securex",
    benefit3: "Conforme droit social belge & CJUE C-55/18",
    benefit4: "Facturation mensuelle sans engagement",
    btnSubmit: "Payer via Stripe",
    securityNote: "Paiement sécurisé crypté SSL 256-bit par Stripe Inc. Annulation possible en 1 clic.",
    errCompany: "Veuillez renseigner le nom de l'entreprise.",
    errEmail: "Veuillez renseigner un email valide.",
    errStripe: "Erreur lors de la création de la session Stripe.",
  },
  nl: {
    badge: "QR Time • Professionele Formule",
    title: "Online Bestellen & Veilige Betaling",
    seatsTitle: "Aantal gecontracteerde werknemers",
    seatsSub: "Op elk moment aanpasbaar met automatische prorata-berekening",
    seatsUnit: "medewerkers",
    rateLabel: "Tarief :",
    ratePerSeat: "€9.90 excl. btw / werknemer / maand",
    perMonth: "/ mnd",
    vatNoteBe: "Belgische 21% btw inbegrepen op factuur",
    vatNoteEu: "0% btw • Intracommunautaire btw-verlegging B2B",
    companyLabel: "Bedrijfsnaam (BV / SRL) *",
    companyPlaceholder: "ex: Brasserie Grand-Place BV",
    countryLabel: "Land van registratie *",
    emailLabel: "E-mailadres beheerder (facturatie) *",
    emailPlaceholder: "directie@onderneming.be",
    adminNameLabel: "Naam zaakvoerder / beheerder",
    adminNamePlaceholder: "ex: Jan Van de Velde",
    vatLabel: "Ondernemingsnummer / Btw-nummer",
    vatPlaceholder: "ex: BE 0123.456.789",
    addressLabel: "Maatschappelijke zetel / Factuuradres",
    addressPlaceholder: "ex: Wetstraat 16, 1000 Brussel",
    subdomainLabel: "Toegewezen adres voor uw kiosk",
    subdomainPlaceholder: "uw-onderneming",
    subdomainDomain: ".qrtime.be",
    benefitsTitle: "Inbegrepen in uw abonnement :",
    benefit1: "Onbeperkt inklokken op tablets en smartphones",
    benefit2: "Exports conform SD Worx, Liantis, Securex",
    benefit3: "Conform Belgisch arbeidsrecht & HvJ-EU",
    benefit4: "Maandelijkse facturatie zonder verplichting",
    btnSubmit: "Betaal via Stripe",
    securityNote: "256-bit SSL-versleutelde betaling via Stripe Inc. Maandelijks opzegbaar.",
    errCompany: "Gelieve de bedrijfsnaam in te vullen.",
    errEmail: "Gelieve een geldig e-mailadres in te vullen.",
    errStripe: "Fout bij aanmaken Stripe-sessie.",
  },
  en: {
    badge: "QR Time • Enterprise Plan",
    title: "Online Order & Secure Checkout",
    seatsTitle: "Contracted team members",
    seatsSub: "Scale up or down anytime with prorated billing",
    seatsUnit: "seats",
    rateLabel: "Rate :",
    ratePerSeat: "€9.90 excl. VAT / employee / month",
    perMonth: "/ mo",
    vatNoteBe: "Belgian 21% VAT included on invoice",
    vatNoteEu: "0% VAT • EU B2B Reverse Charge",
    companyLabel: "Company Name (BV / SRL) *",
    companyPlaceholder: "e.g. Grand-Place Hospitality BV",
    countryLabel: "Country of registration *",
    emailLabel: "Billing administrator email *",
    emailPlaceholder: "billing@company.be",
    adminNameLabel: "Administrator / Manager name",
    adminNamePlaceholder: "e.g. Jean Dupont",
    vatLabel: "EU VAT Number",
    vatPlaceholder: "e.g. BE 0123.456.789",
    addressLabel: "Registered address / Invoicing",
    addressPlaceholder: "e.g. Rue de la Loi 16, 1000 Brussels",
    subdomainLabel: "Dedicated kiosk portal link",
    subdomainPlaceholder: "my-company",
    subdomainDomain: ".qrtime.be",
    benefitsTitle: "Included in your subscription :",
    benefit1: "Unlimited clocking on iPads, tablets & phones",
    benefit2: "1-click exports for SD Worx, Liantis, Securex",
    benefit3: "SPF Employment & CJUE C-55/18 compliant",
    benefit4: "Flexible monthly billing, cancel anytime",
    btnSubmit: "Pay via Stripe",
    securityNote: "256-bit SSL encrypted checkout powered by Stripe Inc. Cancel anytime in 1 click.",
    errCompany: "Please enter your company name.",
    errEmail: "Please enter a valid email address.",
    errStripe: "Error creating Stripe Checkout session.",
  }
};

export default function SelfServiceSubscribeModal({ isOpen, onClose, initialTenant = null, lang = null }) {
  const resolvedLang = lang || (initialTenant?.country_code === 'NL' ? 'nl' : 'fr');
  const m = MODAL_I18N[resolvedLang] || MODAL_I18N.fr;

  const [seats, setSeats] = useState(Math.max(10, initialTenant?.subscription_seats || 10));
  const [companyName, setCompanyName] = useState(initialTenant?.name || '');
  const [subdomain, setSubdomain] = useState(initialTenant?.subdomain || '');
  const [adminEmail, setAdminEmail] = useState(initialTenant?.contact_email || '');
  const [adminName, setAdminName] = useState(initialTenant?.contact_name || '');
  const [countryCode, setCountryCode] = useState(initialTenant?.country_code || 'BE');
  const [vatNumber, setVatNumber] = useState(initialTenant?.vat_number || '');
  const [billingAddress, setBillingAddress] = useState(initialTenant?.billing_address || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (initialTenant) {
      if (initialTenant.name) setCompanyName(initialTenant.name);
      if (initialTenant.subdomain) setSubdomain(initialTenant.subdomain);
      if (initialTenant.country_code) setCountryCode(initialTenant.country_code);
      if (initialTenant.contact_email) setAdminEmail(initialTenant.contact_email);
      if (initialTenant.contact_name) setAdminName(initialTenant.contact_name);
      if (initialTenant.vat_number) setVatNumber(initialTenant.vat_number);
      if (initialTenant.billing_address) setBillingAddress(initialTenant.billing_address);
      if (initialTenant.subscription_seats) setSeats(Math.max(10, initialTenant.subscription_seats));
    }
  }, [initialTenant]);

  if (!isOpen) return null;

  const pricePerSeat = initialTenant?.price_per_employee ? parseFloat(initialTenant.price_per_employee) : 9.90;
  const totalEur = parseFloat((seats * pricePerSeat).toFixed(2));
  const tvaEur = parseFloat((totalEur * 0.21).toFixed(2));
  const totalWithTvaEur = parseFloat((totalEur + tvaEur).toFixed(2));

  const handleCompanyNameChange = (val) => {
    setCompanyName(val);
    if (!subdomain || subdomain === companyName.toLowerCase().replace(/[^a-z0-9]/g, '')) {
      setSubdomain(val.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 25));
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setError(m.errCompany);
      return;
    }
    if (!adminEmail.trim()) {
      setError(m.errEmail);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/stripe/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: initialTenant?.id,
          companyName: companyName.trim(),
          subdomain: (subdomain.trim() || companyName.trim().toLowerCase().replace(/[^a-z0-9]/g, '')),
          adminEmail: adminEmail.trim(),
          adminName: adminName.trim() || companyName.trim(),
          vatNumber: vatNumber.trim(),
          billingAddress: billingAddress.trim(),
          seats: Math.max(10, parseInt(seats, 10) || 10),
          countryCode: countryCode || 'BE',
          successUrl: `${window.location.origin}/admin/billing?subscribed=true`,
          cancelUrl: `${window.location.origin}/admin/billing`
        })
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || m.errStripe);
      }

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('Unable to redirect to Stripe.');
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="ui-sheet-backdrop z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200 overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="ui-sheet relative w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[92vh] text-left overscroll-contain">
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
          <div>
            <div className="ui-accent-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
              <Sparkles size={12} />
              <span>{m.badge}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">
              {m.title}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleCheckout} className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-5 text-xs">
          {error && (
            <div className="p-3.5 text-xs font-semibold text-red-700 bg-red-50 rounded-2xl border border-red-200">
              {error}
            </div>
          )}

          {/* Calculator Seats Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users size={17} className="ui-accent-text shrink-0" />
                  <span>{m.seatsTitle}</span>
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {m.seatsSub}
                </p>
              </div>
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 shadow-2xs shrink-0">
                <input
                  type="number"
                  min="10"
                  max="500"
                  value={seats}
                  onChange={(e) => setSeats(Math.max(10, parseInt(e.target.value, 10) || 10))}
                  className="w-14 text-center text-base sm:text-sm font-black text-slate-900 dark:text-white bg-transparent outline-none tabular-nums"
                />
                <span className="text-xs font-bold text-slate-500">{m.seatsUnit}</span>
              </div>
            </div>

            {/* Slider */}
            <input
              type="range"
              min="10"
              max="100"
              value={seats}
              onChange={(e) => setSeats(Math.max(10, parseInt(e.target.value, 10) || 10))}
              className="w-full accent-[var(--tenant-accent)] cursor-pointer"
            />

            {/* Price Preview Row */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                {m.rateLabel} <strong className="text-slate-900 dark:text-white font-bold">{m.ratePerSeat}</strong>
              </span>
              <div className="text-right">
                <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                  €{totalEur.toFixed(2)} <span className="text-xs font-semibold text-slate-500">{m.perMonth}</span>
                </span>
                <span className="block text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                  {countryCode === 'BE' ? m.vatNoteBe : m.vatNoteEu}
                </span>
              </div>
            </div>
          </div>

          {/* Symmetrical, Pixel-Perfect Input Rows */}
          {/* Row 1: Company Name & Country */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className="h-5 flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
                {m.companyLabel}
              </label>
              <div className="flex items-center h-11 px-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)] focus-within:border-[var(--tenant-accent)] transition-all">
                <Building size={16} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="text"
                  required
                  placeholder={m.companyPlaceholder}
                  value={companyName}
                  onChange={(e) => handleCompanyNameChange(e.target.value)}
                  className="w-full min-w-0 text-base sm:text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 bg-transparent outline-none"
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className="h-5 flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
                {m.countryLabel}
              </label>
              <div className="flex items-center h-11 px-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)] focus-within:border-[var(--tenant-accent)] transition-all">
                <Globe size={16} className="text-slate-400 mr-2.5 shrink-0" />
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full min-w-0 text-base sm:text-sm font-medium text-slate-900 dark:text-white bg-transparent outline-none cursor-pointer"
                >
                  <option value="BE">Belgique / België (BE)</option>
                  <option value="FR">France (FR)</option>
                  <option value="NL">Nederland (NL)</option>
                  <option value="LU">Luxembourg (LU)</option>
                  <option value="DE">Deutschland (DE)</option>
                  <option value="IT">Italia (IT)</option>
                  <option value="ES">España (ES)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Row 2: Billing Email & Admin Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className="h-5 flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
                {m.emailLabel}
              </label>
              <div className="flex items-center h-11 px-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)] focus-within:border-[var(--tenant-accent)] transition-all">
                <Mail size={16} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="email"
                  required
                  placeholder={m.emailPlaceholder}
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full min-w-0 text-base sm:text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 bg-transparent outline-none"
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className="h-5 flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
                {m.adminNameLabel}
              </label>
              <div className="flex items-center h-11 px-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)] focus-within:border-[var(--tenant-accent)] transition-all">
                <User size={16} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="text"
                  placeholder={m.adminNamePlaceholder}
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full min-w-0 text-base sm:text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 bg-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Row 3: VAT ID & Billing Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <div className="h-5 flex items-center justify-between mb-1.5 gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                  {m.vatLabel}
                </label>
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0">
                  B2B
                </span>
              </div>
              <div className="flex items-center h-11 px-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)] focus-within:border-[var(--tenant-accent)] transition-all">
                <ShieldCheck size={16} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="text"
                  placeholder={m.vatPlaceholder}
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value.toUpperCase())}
                  className="w-full min-w-0 text-base sm:text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 bg-transparent outline-none"
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className="h-5 flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
                {m.addressLabel}
              </label>
              <div className="flex items-center h-11 px-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)] focus-within:border-[var(--tenant-accent)] transition-all">
                <MapPin size={16} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="text"
                  placeholder={m.addressPlaceholder}
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  className="w-full min-w-0 text-base sm:text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 bg-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Subdomain Input */}
          <div>
            <label className="h-5 flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
              {m.subdomainLabel}
            </label>
            <div className="flex items-center h-11 px-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)] focus-within:border-[var(--tenant-accent)] transition-all">
              <input
                type="text"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                className="w-full min-w-0 text-base sm:text-sm font-semibold text-slate-900 dark:text-white outline-none bg-transparent placeholder-slate-400"
                placeholder={m.subdomainPlaceholder}
              />
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300 shrink-0 select-none bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-2">
                .qrtime.be
              </span>
            </div>
          </div>

          {/* Unified Benefits Banner */}
          <div className="p-4 rounded-2xl bg-[var(--tenant-accent-soft)] border border-[var(--tenant-accent-border)] text-xs text-slate-900 dark:text-slate-100 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 ui-accent-text">
              <ShieldCheck size={16} className="ui-accent-text shrink-0" />
              <span>{m.benefitsTitle}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Check size={13} className="text-emerald-600 shrink-0" />
                {m.benefit1}
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={13} className="text-emerald-600 shrink-0" />
                {m.benefit2}
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={13} className="text-emerald-600 shrink-0" />
                {m.benefit3}
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={13} className="text-emerald-600 shrink-0" />
                {m.benefit4}
              </span>
            </div>
          </div>

          {/* Single-Line, Pill-Shaped Rounded Button (rounded-full) */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="ui-btn-primary w-full h-12 px-3 sm:px-6 disabled:opacity-50 font-bold text-[11px] sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Lock size={14} className="shrink-0" />
                  <span className="whitespace-nowrap">{m.btnSubmit} (€{totalEur.toFixed(2)}{m.perMonth.replace(/\s+/g, '')})</span>
                  <ArrowRight size={14} className="shrink-0" />
                </>
              )}
            </button>
            <p className="text-[11px] text-center text-slate-500 mt-2 font-medium">
              {m.securityNote}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
