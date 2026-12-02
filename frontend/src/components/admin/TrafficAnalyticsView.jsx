import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Eye,
  TrendingUp,
  Smartphone,
  Monitor,
  Tablet,
  Share2,
  RefreshCw,
  CheckCircle2,
  Clock,
  Layers
} from 'lucide-react';
import { apiUrl } from '../../utils/apiUrl';
import { useTranslation } from '../../utils/i18n';

const TA = {
  fr: {
    pToday: 'Aujourd’hui',
    p24h: '24 h',
    p7d: '7 j',
    p30d: '30 j',
    pDefault: 'Période',
    srcEmail: 'Campagne E-mail',
    srcDirect: 'Trafic Direct',
    title: 'Trafic & Visiteurs en direct',
    activeNow: (n) => `${n} actifs maintenant`,
    subtitle: 'Suivi en temps réel depuis la base de données interne (sans bloqueurs de pub) + synchronisation Google Analytics.',
    refreshTitle: 'Actualiser les données',
    kpiVisitors: (p) => `Visiteurs uniques (${p})`,
    vsPrev: 'vs précédent',
    prevSubtext: 'enregistrés sur la période précédente',
    kpiViews: (p) => `Pages vues (${p})`,
    viewsUnit: 'vues',
    avgPages: (avg) => `Moyenne de ${avg} pages / visite`,
    kpiDemo: (p) => `Intérêt Démo & Tarifs (${p})`,
    modalsOpened: 'fenêtres ouvertes',
    cuiSearches: (n) => `${n} recherches TVA / BCE`,
    kpiLeads: (p) => `Leads enregistrés (${p})`,
    demoAccounts: 'comptes démo',
    conversionRate: 'Taux de conversion :',
    funnelTitle: (p) => `Entonnoir de conversion des visiteurs (${p})`,
    step1: '1. Visite du site',
    step1Sub: '100 % du trafic',
    step2: '2. Clic Tarifs / Démo',
    clickRate: (pct) => `${pct} % de taux de clic`,
    step3: '3. TVA / Entreprise saisie',
    ofOpens: (pct) => `${pct} % des ouvertures`,
    step4: '4. Compte Démo créé',
    step4Sub: 'Inscription complète',
    sourcesTitle: 'Sources de trafic (TikTok, Meta, Google, Direct)',
    byVisitors: 'par nombre de visiteurs',
    sourcePrefix: 'source :',
    visitorsWord: 'visiteurs',
    noSources: 'Aucune source de trafic enregistrée sur la période sélectionnée.',
    devicesTitle: 'Appareils',
    devMobile: 'Téléphone mobile',
    devDesktop: 'Ordinateur / Laptop',
    devTablet: 'Tablette',
    noDevices: 'Données d’appareils indisponibles pour le moment.',
    firstPartyTitle: 'Analyse Trafic QR Time (First-Party)',
    firstPartySub: 'Données collectées directement dans notre base UE, sans cookies tiers.',
    activeBadge: 'ACTIF',
    liveLogTitle: 'Journal des visites en temps réel (Derniers événements)',
    autoRefresh: 'Actualisation auto toutes les 20 s',
    colTime: 'Heure',
    colPage: 'Page',
    colSource: 'Source campagne',
    colDevice: 'Appareil',
    colLocation: 'Localisation',
    colAction: 'Action',
    mobileFallback: 'Mobile',
    belgiumFallback: 'Belgique',
    evLead: 'Lead enregistré',
    evDemo: 'Ouverture démo',
    evVat: 'Recherche TVA / BCE',
    evPage: 'Page vue',
    noEventsPre: 'Aucun visiteur enregistré pour l’instant. Rendez-vous sur',
    noEventsPost: 'depuis votre mobile pour tester !'
  },
  nl: {
    pToday: 'Vandaag',
    p24h: '24 u',
    p7d: '7 d',
    p30d: '30 d',
    pDefault: 'Periode',
    srcEmail: 'E-mailcampagne',
    srcDirect: 'Direct verkeer',
    title: 'Verkeer & Live bezoekers',
    activeNow: (n) => `${n} nu actief`,
    subtitle: 'Realtime opvolging vanuit de interne database (zonder adblockers) + Google Analytics-synchronisatie.',
    refreshTitle: 'Gegevens vernieuwen',
    kpiVisitors: (p) => `Unieke bezoekers (${p})`,
    vsPrev: 'vs vorige',
    prevSubtext: 'geregistreerd in vorige periode',
    kpiViews: (p) => `Paginaweergaven (${p})`,
    viewsUnit: 'weergaven',
    avgPages: (avg) => `Gemiddeld ${avg} pagina’s / bezoek`,
    kpiDemo: (p) => `Demo- & Tariefinteresse (${p})`,
    modalsOpened: 'vensters geopend',
    cuiSearches: (n) => `${n} BTW- / KBO-opzoekingen`,
    kpiLeads: (p) => `Geregistreerde leads (${p})`,
    demoAccounts: 'demo-accounts',
    conversionRate: 'Conversiepercentage:',
    funnelTitle: (p) => `Bezoekers-conversietrechter (${p})`,
    step1: '1. Websitebezoek',
    step1Sub: '100% van het verkeer',
    step2: '2. Klik op Tarieven / Demo',
    clickRate: (pct) => `${pct}% klikratio`,
    step3: '3. BTW / Bedrijf ingevuld',
    ofOpens: (pct) => `${pct}% van openingen`,
    step4: '4. Demo-account aangemaakt',
    step4Sub: 'Volledig afgerond',
    sourcesTitle: 'Verkeersbronnen (TikTok, Meta, Google, Direct)',
    byVisitors: 'op aantal bezoekers',
    sourcePrefix: 'bron:',
    visitorsWord: 'bezoekers',
    noSources: 'Nog geen verkeersbronnen geregistreerd in de geselecteerde periode.',
    devicesTitle: 'Apparaten',
    devMobile: 'Mobiele telefoon',
    devDesktop: 'Computer / Laptop',
    devTablet: 'Tablet',
    noDevices: 'Apparaatgegevens momenteel niet beschikbaar.',
    firstPartyTitle: 'QR Time Verkeersanalyse (First-Party)',
    firstPartySub: 'Gegevens rechtstreeks verzameld in de EU-database, zonder cookies van derden.',
    activeBadge: 'ACTIEF',
    liveLogTitle: 'Realtime bezoekerslogboek (Laatste gebeurtenissen)',
    autoRefresh: 'Automatische verversing elke 20s',
    colTime: 'Tijdstip',
    colPage: 'Pagina',
    colSource: 'Campagnebron',
    colDevice: 'Apparaat',
    colLocation: 'Locatie',
    colAction: 'Actie',
    mobileFallback: 'Mobiel',
    belgiumFallback: 'België',
    evLead: 'Lead geregistreerd',
    evDemo: 'Demo geopend',
    evVat: 'BTW- / KBO-opzoeking',
    evPage: 'Paginaweergave',
    noEventsPre: 'Nog geen bezoekers geregistreerd. Bezoek',
    noEventsPost: 'op uw smartphone om te testen!'
  },
  en: {
    pToday: 'Today',
    p24h: '24h',
    p7d: '7d',
    p30d: '30d',
    pDefault: 'Period',
    srcEmail: 'Email Campaign',
    srcDirect: 'Direct Traffic',
    title: 'Live Traffic & Visitors',
    activeNow: (n) => `${n} active now`,
    subtitle: 'Real-time tracking from first-party EU database (ad-blocker resistant) + Google Analytics sync.',
    refreshTitle: 'Refresh data',
    kpiVisitors: (p) => `Unique Visitors (${p})`,
    vsPrev: 'vs previous',
    prevSubtext: 'recorded in previous period',
    kpiViews: (p) => `Total Pageviews (${p})`,
    viewsUnit: 'views',
    avgPages: (avg) => `Avg ${avg} pages / visit`,
    kpiDemo: (p) => `Demo & Pricing Interest (${p})`,
    modalsOpened: 'modals opened',
    cuiSearches: (n) => `${n} VAT / CBE lookups`,
    kpiLeads: (p) => `Registered Leads (${p})`,
    demoAccounts: 'demo accounts',
    conversionRate: 'Conversion rate:',
    funnelTitle: (p) => `Visitor Conversion Funnel (${p})`,
    step1: '1. Site Visit',
    step1Sub: '100% of traffic',
    step2: '2. Click Pricing / Demo',
    clickRate: (pct) => `${pct}% click rate`,
    step3: '3. VAT / Company Entered',
    ofOpens: (pct) => `${pct}% of modal opens`,
    step4: '4. Demo Account Created',
    step4Sub: 'Full completion',
    sourcesTitle: 'Traffic Sources (TikTok, Meta, Google, Direct)',
    byVisitors: 'by visitor count',
    sourcePrefix: 'source:',
    visitorsWord: 'visitors',
    noSources: 'No traffic sources recorded for the selected period.',
    devicesTitle: 'Devices',
    devMobile: 'Mobile Phone',
    devDesktop: 'Desktop / Laptop',
    devTablet: 'Tablet',
    noDevices: 'Device data temporarily unavailable.',
    firstPartyTitle: 'QR Time Analytics (First-Party)',
    firstPartySub: 'Collected directly in our EU database, without third-party cookies.',
    activeBadge: 'ACTIVE',
    liveLogTitle: 'Real-Time Visit Log (Latest Events)',
    autoRefresh: 'Auto-refresh every 20s',
    colTime: 'Time',
    colPage: 'Page',
    colSource: 'Campaign Source',
    colDevice: 'Device',
    colLocation: 'Location',
    colAction: 'Action',
    mobileFallback: 'Mobile',
    belgiumFallback: 'Belgium',
    evLead: 'Lead Registered',
    evDemo: 'Opened Demo',
    evVat: 'VAT / CBE Lookup',
    evPage: 'Page View',
    noEventsPre: 'No visitors recorded yet. Visit',
    noEventsPost: 'from your mobile phone to test!'
  }
};

export default function TrafficAnalyticsView() {
  const { language, locale } = useTranslation();
  const L = TA[language] || TA.fr;

  const [period, setPeriod] = useState('7d'); // 'today' | '24h' | '7d' | '30d'
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    liveNow: 0,
    todayVisitors: 0,
    todayPageviews: 0,
    yesterdayVisitors: 0,
    sources: [],
    devices: [],
    topPages: [],
    funnel: {
      totalVisitors: 0,
      viewedPricing: 0,
      openedDemo: 0,
      cuiSearched: 0,
      demosSubmitted: 0
    },
    chartDaily: [],
    recentEvents: []
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(apiUrl(`/api/analytics/overview?period=${period}`), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setData(json.data);
        }
      }
    } catch (err) {
      console.warn('Analytics fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 20000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const getPeriodLabel = (p) => {
    switch (p) {
      case 'today': return L.pToday;
      case '24h': return L.p24h;
      case '7d': return L.p7d;
      case '30d': return L.p30d;
      default: return L.pDefault;
    }
  };
  const periodLabel = getPeriodLabel(period);

  const currentVisitors = data.uniqueVisitors ?? data.todayVisitors ?? 0;
  const currentPageviews = data.totalPageviews ?? data.todayPageviews ?? 0;
  const prevVisitors = data.prevPeriodVisitors ?? data.yesterdayVisitors ?? 0;

  const diffPercent = prevVisitors > 0
    ? Math.round(((currentVisitors - prevVisitors) / prevVisitors) * 100)
    : (currentVisitors > 0 ? 100 : 0);

  const getSourceBadge = (source) => {
    const s = (source || 'direct').toLowerCase();
    if (s.includes('tiktok')) {
      return { bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900', label: 'TikTok Ads' };
    }
    if (s.includes('meta') || s.includes('facebook') || s.includes('instagram')) {
      return { bg: 'ui-accent-badge', label: 'Meta Ads' };
    }
    if (s.includes('google')) {
      return { bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900', label: 'Google Search' };
    }
    if (s.includes('email') || s.includes('brevo')) {
      return { bg: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-900', label: L.srcEmail };
    }
    return { bg: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700', label: L.srcDirect };
  };

  const renderDeviceIcon = (dev) => {
    const d = (dev || '').toLowerCase();
    if (d === 'mobile') return <Smartphone size={15} className="ui-accent-text shrink-0" />;
    if (d === 'tablet') return <Tablet size={15} className="text-emerald-500 shrink-0" />;
    return <Monitor size={15} className="text-slate-500 shrink-0" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              {L.title}
            </h2>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-full text-emerald-700 dark:text-emerald-300 text-xs font-bold whitespace-nowrap shrink-0 shadow-2xs tabular-nums">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>{L.activeNow(data.liveNow)}</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {L.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto flex-wrap">
          {/* Period Selector */}
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-700/60 rounded-full text-xs font-bold">
            {[
              { id: 'today', label: L.pToday },
              { id: '24h', label: L.p24h },
              { id: '7d', label: L.p7d },
              { id: '30d', label: L.p30d }
            ].map(p => (
              <button
                type="button"
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  period === p.id
                    ? 'bg-white dark:bg-slate-900 ui-accent-text shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Refresh */}
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            title={L.refreshTitle}
            aria-label={L.refreshTitle}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 min-w-0 truncate">
              {L.kpiVisitors(periodLabel)}
            </span>
            <div className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center shrink-0">
              <Users size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 flex-wrap tabular-nums">
            <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentVisitors}
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
              diffPercent >= 0
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
            }`}>
              {diffPercent >= 0 ? `+${diffPercent}%` : `${diffPercent}%`} {data.comparisonLabel || L.vsPrev}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block tabular-nums">
            {prevVisitors} {data.comparisonSubtext || L.prevSubtext}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 min-w-0 truncate">
              {L.kpiViews(periodLabel)}
            </span>
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              <Eye size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentPageviews}
            </span>
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
              {L.viewsUnit}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block tabular-nums">
            {L.avgPages(currentVisitors > 0 ? (currentPageviews / currentVisitors).toFixed(1) : '1')}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 min-w-0 truncate">
              {L.kpiDemo(periodLabel)}
            </span>
            <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 flex-wrap tabular-nums">
            <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {data.funnel?.openedDemo || 0}
            </span>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
              {L.modalsOpened}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block tabular-nums">
            {L.cuiSearches(data.funnel?.cuiSearched || 0)}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 min-w-0 truncate">
              {L.kpiLeads(periodLabel)}
            </span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
              {data.funnel?.demosSubmitted || 0}
            </span>
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
              {L.demoAccounts}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block tabular-nums">
            {L.conversionRate}{' '}
            <strong className="text-emerald-600">
              {currentVisitors > 0 ? (((data.funnel?.demosSubmitted || 0) / currentVisitors) * 100).toFixed(1) : 0}%
            </strong>
          </span>
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
          <Layers size={16} className="ui-accent-text shrink-0" />
          {L.funnelTitle(periodLabel)}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 tabular-nums">
          <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 font-bold block">{L.step1}</span>
            <strong className="text-2xl font-black text-slate-900 dark:text-white block mt-1">
              {data.funnel?.totalVisitors || 0}
            </strong>
            <span className="text-[11px] text-slate-500 mt-0.5 block">{L.step1Sub}</span>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 font-bold block">{L.step2}</span>
            <strong className="text-2xl font-black ui-accent-text block mt-1">
              {data.funnel?.openedDemo || 0}
            </strong>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {L.clickRate(data.funnel?.totalVisitors > 0
                ? Math.round(((data.funnel?.openedDemo || 0) / data.funnel.totalVisitors) * 100)
                : 0)}
            </span>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 font-bold block">{L.step3}</span>
            <strong className="text-2xl font-black text-amber-600 dark:text-amber-400 block mt-1">
              {data.funnel?.cuiSearched || 0}
            </strong>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {L.ofOpens(data.funnel?.openedDemo > 0
                ? Math.round(((data.funnel?.cuiSearched || 0) / data.funnel.openedDemo) * 100)
                : 0)}
            </span>
          </div>

          <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800">
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold block">{L.step4}</span>
            <strong className="text-2xl font-black text-emerald-600 dark:text-emerald-300 block mt-1">
              {data.funnel?.demosSubmitted || 0}
            </strong>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5 block font-bold">
              {L.step4Sub}
            </span>
          </div>
        </div>
      </div>

      {/* Sources & Devices Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 min-w-0">
              <Share2 size={16} className="ui-accent-text shrink-0" />
              <span className="truncate">{L.sourcesTitle}</span>
            </span>
            <span className="text-xs text-slate-400 font-normal shrink-0">{L.byVisitors}</span>
          </h3>

          {data.sources && data.sources.length > 0 ? (
            <div className="space-y-3">
              {data.sources.map((s, idx) => {
                const badge = getSourceBadge(s.source);
                const total = currentVisitors || 1;
                const pct = Math.min(100, Math.round((parseInt(s.visitors, 10) / total) * 100));

                return (
                  <div key={idx} className="flex items-center justify-between gap-4 p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap shrink-0 ${badge.bg}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs text-slate-500 truncate">
                        {L.sourcePrefix} <strong className="text-slate-800 dark:text-slate-200">{s.source}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 tabular-nums">
                      <div className="w-24 sm:w-32 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden hidden sm:block">
                        <div className="ui-accent-solid h-full rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-sm font-black text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                        {s.visitors} <span className="text-xs font-normal text-slate-400">{L.visitorsWord}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs">
              {L.noSources}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Smartphone size={16} className="ui-accent-text shrink-0" />
            {L.devicesTitle}
          </h3>

          {data.devices && data.devices.length > 0 ? (
            <div className="space-y-3">
              {data.devices.map((d, idx) => (
                <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                      {renderDeviceIcon(d.device)}
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 capitalize">
                      {d.device === 'mobile' ? L.devMobile : d.device === 'desktop' ? L.devDesktop : L.devTablet}
                    </span>
                  </div>
                  <span className="text-sm font-black text-slate-900 dark:text-white whitespace-nowrap shrink-0 tabular-nums">
                    {d.visitors}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs">
              {L.noDevices}
            </div>
          )}

          <div className="ui-inset-card mt-5 p-3 rounded-2xl text-[11px] text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <strong className="block font-bold">{L.firstPartyTitle}</strong>
              <span>{L.firstPartySub}</span>
            </div>
            <span className="px-2.5 py-0.5 bg-emerald-500 text-white font-bold rounded-full text-[10px] whitespace-nowrap shrink-0">
              {L.activeBadge}
            </span>
          </div>
        </div>
      </div>

      {/* Live Visits Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Clock size={16} className="ui-accent-text shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider truncate">
              {L.liveLogTitle}
            </h3>
          </div>
          <span className="text-xs text-slate-400 shrink-0">
            {L.autoRefresh}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="py-3 px-4 whitespace-nowrap shrink-0">{L.colTime}</th>
                <th className="py-3 px-4 whitespace-nowrap shrink-0">{L.colPage}</th>
                <th className="py-3 px-4 whitespace-nowrap shrink-0">{L.colSource}</th>
                <th className="py-3 px-4 whitespace-nowrap shrink-0">{L.colDevice}</th>
                <th className="py-3 px-4 whitespace-nowrap shrink-0">{L.colLocation}</th>
                <th className="py-3 px-4 whitespace-nowrap shrink-0">{L.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.recentEvents && data.recentEvents.length > 0 ? (
                data.recentEvents.map((ev) => {
                  const badge = getSourceBadge(ev.utm_source);
                  const timeStr = ev.created_at
                    ? new Date(ev.created_at).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                    : '-';

                  return (
                    <tr key={ev.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 tabular-nums">
                        {timeStr}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                        {ev.page_path || '/'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap shrink-0">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 capitalize">
                        <span className="flex items-center gap-1.5">
                          {renderDeviceIcon(ev.device_type)}
                          <span>{ev.device_type || L.mobileFallback}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap shrink-0">
                        {ev.country || L.belgiumFallback}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap shrink-0">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${
                          ev.event_type === 'demo_submitted'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : ev.event_type === 'open_demo_modal'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : ev.event_type === 'cui_search'
                            ? 'ui-accent-badge'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {ev.event_type === 'demo_submitted' ? L.evLead :
                           ev.event_type === 'open_demo_modal' ? L.evDemo :
                           ev.event_type === 'cui_search' ? L.evVat : L.evPage}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    {L.noEventsPre} <strong className="text-slate-600 dark:text-slate-200">qrtime.be</strong> {L.noEventsPost}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
