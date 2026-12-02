import React, { useState, useEffect } from 'react';
import {
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Activity,
  Calendar,
  PlusCircle,
  LogOut,
  LogIn,
  Coffee,
  Trash2,
  AlertCircle,
  FileText,
  X,
  ShieldAlert,
  ArrowRight,
  Search,
  Building2
} from 'lucide-react';
import { useTranslation } from '../../utils/i18n';

const LL = {
  fr: {
    errTimesheets: 'Erreur lors du chargement des pointages',
    errScanLogs: 'Erreur lors du chargement du journal des scans',
    errAudits: 'Erreur lors du chargement du registre d’audit',
    errLoginLogs: 'Erreur lors du chargement des connexions',
    errSelectCompanyEmp: 'Sélectionnez l’entreprise et l’employé.',
    errReasonRequired: 'Précisez le motif de l’intervention d’urgence.',
    errSaveManual: 'Erreur lors de l’enregistrement du pointage manuel.',
    okManualSaved: 'Le pointage manuel d’urgence a été enregistré avec succès.',
    errAuditReasonRequired: 'Le motif d’intervention est obligatoire pour l’audit.',
    errQuickCheckout: 'Erreur lors de la clôture du service',
    okCheckoutSaved: 'La sortie de service a été enregistrée avec succès.',
    errDeletePunch: 'Erreur lors de la suppression du pointage',
    okDeleted: 'L’enregistrement de pointage a été supprimé du système.',
    defaultCheckoutReason: 'Clôture d’urgence du service par SuperAdmin',
    defaultDeleteReason: 'Pointage en double / erroné',
    title: 'Journal & Interventions Clients',
    subtitle: 'Suivi en direct de tous les clients QR Time, incidents de scan et pointage manuel d’urgence.',
    refresh: 'Actualiser',
    manualBtn: 'Intervention manuelle / Pointage d’urgence',
    filterTenant: 'Filtrer par client',
    showAllTenants: 'Afficher tous les clients',
    allTenants: 'Tous les clients',
    statToday: 'Pointages aujourd’hui',
    statTodaySub: 'Enregistrements du jour',
    statManual: 'Interventions manuelles',
    statManualSub: 'Pointages corrigés manuellement',
    statIncidents: 'Incidents de scan',
    statIncidentsSub: 'PIN incorrect / QR expiré / erreurs',
    statHistory: 'Total historique',
    statHistorySub: 'Pointages stockés sur la plateforme',
    tabTimesheets: 'Journal Pointages & Heures',
    tabScanLogs: 'Événements & Tentatives Kiosk',
    tabAudits: 'Registre d’audit & Interventions',
    tabLogins: 'Connexions & Sécurité',
    searchPh: 'Rechercher par employé, code, site ou motif...',
    allActions: 'Toutes les actions',
    actIn: 'Entrée (IN)',
    actOut: 'Sortie (OUT)',
    actBreakStart: 'Début pause',
    actBreakEnd: 'Fin pause',
    allStatuses: 'Tous les statuts',
    stSuccess: 'Succès',
    stFailed: 'Échec (PIN incorrect)',
    stRejected: 'Refusé (QR expiré / Cooldown)',
    stManual: 'Intervention manuelle',
    filterBtn: 'Filtrer',
    loadingText: 'Chargement des enregistrements...',
    colDateTime: 'Date & Heure',
    colTenant: 'Client',
    colEmployee: 'Employé',
    colLocation: 'Site',
    colPunchType: 'Type',
    colMethod: 'Méthode',
    colNotes: 'Remarques / Motif',
    colActions: 'Interventions',
    noTimesheets: 'Aucun enregistrement trouvé pour les filtres sélectionnés.',
    codePrefix: 'Code',
    badgeIn: 'ENTRÉE',
    badgeOut: 'SORTIE',
    badgeBreakStart: 'DÉBUT PAUSE',
    badgeBreakEnd: 'FIN PAUSE',
    methodManual: 'Manuel',
    methodQr: 'Scan QR',
    quickCheckoutTitle: 'Enregistrer une sortie rapide',
    quickCheckoutBtn: 'Sortie',
    deleteTitle: 'Supprimer avec motif d’audit',
    colEmpCode: 'Employé / Code',
    colAction: 'Action',
    colEventStatus: 'Statut événement',
    colFailureDetails: 'Motif d’échec / Détails',
    colIpKiosk: 'IP / Kiosk',
    colIntervention: 'Intervention',
    noScanLogs: 'Aucun événement de scan enregistré pour les filtres actuels.',
    unknown: 'Inconnu',
    badgeSuccess: 'Succès',
    badgeFailed: 'Échoué',
    badgeRejected: 'Refusé',
    scanSuccessFallback: 'Scan effectué avec succès.',
    kioskTablet: 'Tablette Kiosk',
    punchManualBtn: 'Pointer manuellement',
    colTargetEmp: 'Employé concerné',
    colOperator: 'Opérateur',
    colInterventionType: 'Type d’intervention',
    colReasonLogged: 'Motif enregistré',
    noAudits: 'Aucune intervention manuelle consignée dans le registre d’audit.',
    colUser: 'Utilisateur',
    colRoleType: 'Rôle / Type',
    colStatus: 'Statut',
    colIpDetails: 'IP & Détails',
    noLoginLogs: 'Aucune connexion trouvée.',
    loginSuccess: 'Réussi',
    loginFailed: 'Échoué',
    paginationSummary: (p, tp, tot) => `Affichage des enregistrements (Page ${p} sur ${tp}, Total : ${tot})`,
    prev: 'Précédent',
    next: 'Suivant',
    modalManualTitle: 'Intervention manuelle d’urgence',
    modalManualSub: 'Enregistrez un pointage direct pour un employé avec audit immuable.',
    close: 'Fermer',
    lblCompany: 'Entreprise / Client',
    chooseCompany: 'Choisir l’entreprise...',
    subdomainPrefix: 'Sous-domaine',
    lblEmployee: 'Employé',
    chooseEmployee: 'Choisir l’employé...',
    selectCompanyFirst: 'Sélectionnez d’abord l’entreprise...',
    employeeFallback: 'Employé',
    lblPunchType: 'Type de pointage',
    optInFull: 'Entrée en poste (IN)',
    optOutFull: 'Sortie de poste (OUT)',
    optBreakStartFull: 'Début de pause (BREAK_START)',
    optBreakEndFull: 'Fin de pause (BREAK_END)',
    lblWorkSite: 'Lieu de travail',
    defaultSite: 'Site par défaut de l’entreprise',
    lblDateTime: 'Date et heure du pointage',
    lblReasonAudit: 'Motif d’intervention (Obligatoire pour l’audit)',
    r1: 'Problème technique Kiosk / QR',
    r2: 'Demande téléphonique employé / appel client',
    r3: 'Coupure internet sur le site de travail',
    r4: 'Correction oubli de pointage entrée / sortie',
    r5: 'Autre motif (préciser ci-dessous)',
    reasonPh: 'Détails complémentaires sur l’intervention (optionnel ou obligatoire pour « Autre motif »)...',
    cancel: 'Annuler',
    saving: 'Enregistrement...',
    submitManualBtn: 'Enregistrer le pointage d’urgence',
    confirmDeleteTitle: 'Confirmer la suppression du pointage',
    confirmCheckoutTitle: 'Confirmer la sortie rapide de poste',
    confirmEmpLabel: 'Employé :',
    confirmReasonPh: 'Ex : Le service s’est terminé à 18h00 ou pointage erroné...',
    processing: 'Traitement...',
    deleteBtn: 'Supprimer le pointage',
    confirmCheckoutBtn: 'Confirmer la sortie'
  },
  nl: {
    errTimesheets: 'Fout bij het ophalen van de prikregistraties',
    errScanLogs: 'Fout bij het ophalen van het scanlogboek',
    errAudits: 'Fout bij het ophalen van het auditregister',
    errLoginLogs: 'Fout bij het ophalen van het aanmeldlogboek',
    errSelectCompanyEmp: 'Selecteer het bedrijf en de werknemer.',
    errReasonRequired: 'Geef de reden voor de noodinterventie op.',
    errSaveManual: 'Fout bij opslaan van handmatige registratie.',
    okManualSaved: 'Noodregistratie succesvol handmatig opgeslagen.',
    errAuditReasonRequired: 'De reden van interventie is verplicht voor audit.',
    errQuickCheckout: 'Fout bij afsluiten van dienst',
    okCheckoutSaved: 'Uitdiensttreding succesvol geregistreerd.',
    errDeletePunch: 'Fout bij verwijderen van registratie',
    okDeleted: 'Prikregistratie verwijderd uit het systeem.',
    defaultCheckoutReason: 'Noodafsluiting van dienst door SuperAdmin',
    defaultDeleteReason: 'Dubbele / foutieve prikregistratie',
    title: 'Logboek & Klantinterventies',
    subtitle: 'Live opvolging voor alle QR Time-klanten, scanincidenten en handmatige noodregistraties.',
    refresh: 'Vernieuwen',
    manualBtn: 'Handmatige interventie / Noodregistratie',
    filterTenant: 'Filteren op klant',
    showAllTenants: 'Alle klanten tonen',
    allTenants: 'Alle klanten',
    statToday: 'Registraties vandaag',
    statTodaySub: 'Registraties in de loop van de dag',
    statManual: 'Handmatige interventies',
    statManualSub: 'Handmatig gecorrigeerde registraties',
    statIncidents: 'Scanincidenten',
    statIncidentsSub: 'Foute PIN / verlopen QR / fouten',
    statHistory: 'Totaal historiek',
    statHistorySub: 'Opgeslagen registraties op platform',
    tabTimesheets: 'Uren- & Priklogboek',
    tabScanLogs: 'Kiosk Gebeurtenissen & Pogingen',
    tabAudits: 'Auditregister & Interventies',
    tabLogins: 'Aanmeldingen & Beveiliging',
    searchPh: 'Zoeken op werknemer, code, locatie of reden...',
    allActions: 'Alle acties',
    actIn: 'Inklokken (IN)',
    actOut: 'Uitklokken (OUT)',
    actBreakStart: 'Pauze (Start)',
    actBreakEnd: 'Pauze (Einde)',
    allStatuses: 'Alle statussen',
    stSuccess: 'Geslaagd',
    stFailed: 'Mislukt (Foute PIN)',
    stRejected: 'Geweigerd (QR verlopen / Cooldown)',
    stManual: 'Handmatige interventie',
    filterBtn: 'Filteren',
    loadingText: 'Registraties laden...',
    colDateTime: 'Datum & Tijd',
    colTenant: 'Klant',
    colEmployee: 'Werknemer',
    colLocation: 'Locatie',
    colPunchType: 'Type',
    colMethod: 'Methode',
    colNotes: 'Opmerkingen / Reden',
    colActions: 'Interventies',
    noTimesheets: 'Geen registraties gevonden volgens de geselecteerde filters.',
    codePrefix: 'Code',
    badgeIn: 'INKLOKKEN',
    badgeOut: 'UITKLOKKEN',
    badgeBreakStart: 'START PAUZE',
    badgeBreakEnd: 'EINDE PAUZE',
    methodManual: 'Handmatig',
    methodQr: 'QR-scan',
    quickCheckoutTitle: 'Snelle uitklok registreren',
    quickCheckoutBtn: 'Uitklokken',
    deleteTitle: 'Verwijderen met auditreden',
    colEmpCode: 'Werknemer / Code',
    colAction: 'Actie',
    colEventStatus: 'Status gebeurtenis',
    colFailureDetails: 'Reden mislukking / Details',
    colIpKiosk: 'IP / Kiosk',
    colIntervention: 'Interventie',
    noScanLogs: 'Geen scangebeurtenissen geregistreerd voor de huidige filters.',
    unknown: 'Onbekend',
    badgeSuccess: 'Geslaagd',
    badgeFailed: 'Mislukt',
    badgeRejected: 'Geweigerd',
    scanSuccessFallback: 'Scan succesvol uitgevoerd.',
    kioskTablet: 'Kiosk-tablet',
    punchManualBtn: 'Handmatig registreren',
    colTargetEmp: 'Betrokken werknemer',
    colOperator: 'Beheerder',
    colInterventionType: 'Type interventie',
    colReasonLogged: 'Opgeslagen reden',
    noAudits: 'Geen handmatige interventies vermeld in het auditregister.',
    colUser: 'Gebruiker',
    colRoleType: 'Rol / Type',
    colStatus: 'Status',
    colIpDetails: 'IP & Details',
    noLoginLogs: 'Geen aanmeldingen gevonden.',
    loginSuccess: 'Geslaagd',
    loginFailed: 'Mislukt',
    paginationSummary: (p, tp, tot) => `Registraties weergeven (Pagina ${p} van ${tp}, Totaal: ${tot})`,
    prev: 'Vorige',
    next: 'Volgende',
    modalManualTitle: 'Handmatige noodinterventie',
    modalManualSub: 'Registreer rechtstreeks een priktijd voor een werknemer met onveranderlijke audit.',
    close: 'Sluiten',
    lblCompany: 'Bedrijf / Klant',
    chooseCompany: 'Kies bedrijf...',
    subdomainPrefix: 'Subdomein',
    lblEmployee: 'Werknemer',
    chooseEmployee: 'Kies werknemer...',
    selectCompanyFirst: 'Selecteer eerst het bedrijf...',
    employeeFallback: 'Werknemer',
    lblPunchType: 'Type registratie',
    optInFull: 'Start dienst (IN)',
    optOutFull: 'Einde dienst (OUT)',
    optBreakStartFull: 'Start pauze (BREAK_START)',
    optBreakEndFull: 'Einde pauze (BREAK_END)',
    lblWorkSite: 'Werklocatie',
    defaultSite: 'Standaardlocatie van het bedrijf',
    lblDateTime: 'Datum en tijdstip van registratie',
    lblReasonAudit: 'Reden van interventie (Verplicht voor audit)',
    r1: 'Technisch probleem Kiosk / QR',
    r2: 'Telefonisch verzoek werknemer / klant',
    r3: 'Geen internetverbinding op werklocatie',
    r4: 'Correctie vergeten in-/uitklokken',
    r5: 'Andere reden (hieronder specificeren)',
    reasonPh: 'Aanvullende details over de interventie (optioneel of verplicht voor "Andere reden")...',
    cancel: 'Annuleren',
    saving: 'Opslaan...',
    submitManualBtn: 'Noodregistratie opslaan',
    confirmDeleteTitle: 'Verwijderen van registratie bevestigen',
    confirmCheckoutTitle: 'Snel uitklokken bevestigen',
    confirmEmpLabel: 'Werknemer:',
    confirmReasonPh: 'Bijv.: Dienst eindigde om 18:00 uur of foutieve scan...',
    processing: 'Verwerken...',
    deleteBtn: 'Registratie verwijderen',
    confirmCheckoutBtn: 'Uitklokken bevestigen'
  },
  en: {
    errTimesheets: 'Error fetching attendance records',
    errScanLogs: 'Error fetching scan logs',
    errAudits: 'Error fetching audit registry',
    errLoginLogs: 'Error fetching login logs',
    errSelectCompanyEmp: 'Please select both company and employee.',
    errReasonRequired: 'Please specify the reason for this emergency intervention.',
    errSaveManual: 'Error saving manual punch.',
    okManualSaved: 'Emergency manual punch recorded successfully.',
    errAuditReasonRequired: 'Intervention reason is mandatory for audit logs.',
    errQuickCheckout: 'Error closing active shift',
    okCheckoutSaved: 'Quick shift checkout recorded successfully.',
    errDeletePunch: 'Error deleting attendance record',
    okDeleted: 'Attendance record deleted from the system.',
    defaultCheckoutReason: 'Emergency shift closure by SuperAdmin',
    defaultDeleteReason: 'Duplicate / erroneous clock-in record',
    title: 'Client Logs & Interventions',
    subtitle: 'Live monitoring across all QR Time clients, scan incidents, and emergency manual attendance tools.',
    refresh: 'Refresh',
    manualBtn: 'Manual Intervention / Emergency Punch',
    filterTenant: 'Filter by Client',
    showAllTenants: 'Show all clients',
    allTenants: 'All Clients',
    statToday: 'Clock-ins Today',
    statTodaySub: 'Entries recorded today',
    statManual: 'Manual Interventions',
    statManualSub: 'Records manually corrected by admin',
    statIncidents: 'Scan Incidents',
    statIncidentsSub: 'Wrong PIN / expired QR / errors',
    statHistory: 'All-time Total',
    statHistorySub: 'Records stored across platform',
    tabTimesheets: 'Timesheet & Hours Log',
    tabScanLogs: 'Kiosk Events & Attempts',
    tabAudits: 'Audit Registry & Interventions',
    tabLogins: 'Logins & Security',
    searchPh: 'Search by employee name, code, location, or reason...',
    allActions: 'All Actions',
    actIn: 'Clock In (IN)',
    actOut: 'Clock Out (OUT)',
    actBreakStart: 'Break (Start)',
    actBreakEnd: 'Break (End)',
    allStatuses: 'All Statuses',
    stSuccess: 'Success',
    stFailed: 'Failed (Invalid PIN)',
    stRejected: 'Rejected (Expired QR / Cooldown)',
    stManual: 'Manual Intervention',
    filterBtn: 'Filter',
    loadingText: 'Loading records...',
    colDateTime: 'Date & Time',
    colTenant: 'Client',
    colEmployee: 'Employee',
    colLocation: 'Location',
    colPunchType: 'Type',
    colMethod: 'Method',
    colNotes: 'Notes / Reason',
    colActions: 'Interventions',
    noTimesheets: 'No attendance records found matching the selected filters.',
    codePrefix: 'Code',
    badgeIn: 'IN',
    badgeOut: 'OUT',
    badgeBreakStart: 'BREAK START',
    badgeBreakEnd: 'BREAK END',
    methodManual: 'Manual',
    methodQr: 'QR Scan',
    quickCheckoutTitle: 'Record Quick Clock Out',
    quickCheckoutBtn: 'Clock Out',
    deleteTitle: 'Delete record with audit reason',
    colEmpCode: 'Employee / Code',
    colAction: 'Action',
    colEventStatus: 'Event Status',
    colFailureDetails: 'Failure Reason / Details',
    colIpKiosk: 'IP / Kiosk',
    colIntervention: 'Intervention',
    noScanLogs: 'No scan events recorded matching current filters.',
    unknown: 'Unknown',
    badgeSuccess: 'Success',
    badgeFailed: 'Failed',
    badgeRejected: 'Rejected',
    scanSuccessFallback: 'Scan completed successfully.',
    kioskTablet: 'Kiosk Tablet',
    punchManualBtn: 'Manual Clock-in',
    colTargetEmp: 'Target Employee',
    colOperator: 'Modified By',
    colInterventionType: 'Intervention Type',
    colReasonLogged: 'Logged Reason',
    noAudits: 'No manual interventions logged in the audit registry.',
    colUser: 'User',
    colRoleType: 'Role / Type',
    colStatus: 'Status',
    colIpDetails: 'IP & Details',
    noLoginLogs: 'No login events found.',
    loginSuccess: 'Success',
    loginFailed: 'Failed',
    paginationSummary: (p, tp, tot) => `Showing records (Page ${p} of ${tp}, Total: ${tot})`,
    prev: 'Previous',
    next: 'Next',
    modalManualTitle: 'Emergency Manual Intervention',
    modalManualSub: 'Record a direct attendance entry for an employee with immutable audit logging.',
    close: 'Close',
    lblCompany: 'Company / Client',
    chooseCompany: 'Select company...',
    subdomainPrefix: 'Subdomain',
    lblEmployee: 'Employee',
    chooseEmployee: 'Select employee...',
    selectCompanyFirst: 'Select a company first...',
    employeeFallback: 'Employee',
    lblPunchType: 'Action Type',
    optInFull: 'Clock In (IN)',
    optOutFull: 'Clock Out (OUT)',
    optBreakStartFull: 'Start Break (BREAK_START)',
    optBreakEndFull: 'End Break (BREAK_END)',
    lblWorkSite: 'Work Location',
    defaultSite: 'Company default location',
    lblDateTime: 'Entry Date & Time',
    lblReasonAudit: 'Intervention Reason (Mandatory for Audit)',
    r1: 'Kiosk / QR technical issue',
    r2: 'Employee phone request / client call',
    r3: 'Internet outage at work site',
    r4: 'Missed clock-in / clock-out correction',
    r5: 'Other reason (specify below)',
    reasonPh: 'Additional intervention details (optional or required for "Other reason")...',
    cancel: 'Cancel',
    saving: 'Saving...',
    submitManualBtn: 'Record Emergency Punch',
    confirmDeleteTitle: 'Confirm Record Deletion',
    confirmCheckoutTitle: 'Confirm Quick Shift Checkout',
    confirmEmpLabel: 'Employee:',
    confirmReasonPh: 'E.g.: Shift ended at 18:00 or duplicate punch...',
    processing: 'Processing...',
    deleteBtn: 'Delete Record',
    confirmCheckoutBtn: 'Confirm Checkout'
  }
};

export default function LoginLogs() {
  const { language, locale } = useTranslation();
  const L = LL[language] || LL.fr;

  const [activeTab, setActiveTab] = useState('timesheets');

  const [timesheets, setTimesheets] = useState([]);
  const [scanLogs, setScanLogs] = useState([]);
  const [audits, setAudits] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [tenantsContext, setTenantsContext] = useState({
    tenants: [],
    employees: [],
    locations: []
  });

  const [search, setSearch] = useState('');
  const [selectedTenant, setSelectedTenant] = useState('all');
  const [selectedActionType, setSelectedActionType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [page, setPage] = useState(1);
  const [limit] = useState(25);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [stats, setStats] = useState({
    total_punches: 0,
    today_punches: 0,
    manual_punches: 0,
    failed_attempts: 0,
    total_logins: 0
  });

  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    tenant_id: '',
    employee_id: '',
    action_type: 'IN',
    site_id: '',
    timestamp: '',
    reason_preset: 'r1',
    reason_custom: ''
  });
  const [submittingManual, setSubmittingManual] = useState(false);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: null, // 'CHECKOUT' | 'DELETE'
    timesheetId: null,
    employeeName: '',
    reason: ''
  });
  const [submittingAction, setSubmittingAction] = useState(false);

  const getApiUrl = () => {
    return import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token && token !== 'null' && token !== 'undefined') {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  const fetchContext = async () => {
    try {
      const res = await fetch(`${getApiUrl()}/api/admin/tenants-context`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setTenantsContext(data);
      }
    } catch (err) {
      console.warn('Error loading tenants context:', err.message);
    }
  };

  const fetchData = async (targetPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: targetPage.toString(),
        limit: limit.toString()
      });

      if (search.trim()) params.append('search', search.trim());
      if (selectedTenant !== 'all') params.append('tenant_id', selectedTenant);

      if (activeTab === 'timesheets') {
        if (selectedActionType !== 'all') params.append('action_type', selectedActionType);
        const res = await fetch(`${getApiUrl()}/api/admin/timesheets?${params.toString()}`, {
          headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error(L.errTimesheets);
        const data = await res.json();
        setTimesheets(data.timesheets || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setPage(data.page || 1);
        if (data.stats) {
          setStats(prev => ({
            ...prev,
            total_punches: data.stats.total_punches,
            today_punches: data.stats.today_punches,
            manual_punches: data.stats.manual_punches
          }));
        }
      } else if (activeTab === 'scan_logs') {
        if (selectedStatus !== 'all') params.append('status', selectedStatus);
        if (selectedActionType !== 'all') params.append('action_type', selectedActionType);
        const res = await fetch(`${getApiUrl()}/api/admin/scan-logs?${params.toString()}`, {
          headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error(L.errScanLogs);
        const data = await res.json();
        setScanLogs(data.logs || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setPage(data.page || 1);
        if (data.stats) {
          setStats(prev => ({
            ...prev,
            failed_attempts: data.stats.today_failed || data.stats.total_failed || 0
          }));
        }
      } else if (activeTab === 'audits') {
        const res = await fetch(`${getApiUrl()}/api/admin/audits?${params.toString()}`, {
          headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error(L.errAudits);
        const data = await res.json();
        setAudits(data.audits || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setPage(data.page || 1);
      } else if (activeTab === 'login_logs') {
        if (selectedStatus !== 'all') params.append('status', selectedStatus);
        const res = await fetch(`${getApiUrl()}/api/admin/login-logs?${params.toString()}`, {
          headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error(L.errLoginLogs);
        const data = await res.json();
        setLoginLogs(data.logs || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setPage(data.page || 1);
        if (data.stats) {
          setStats(prev => ({
            ...prev,
            total_logins: data.stats.today_total || data.stats.total_all || 0
          }));
        }
      }
    } catch (err) {
      console.error('Error fetching admin logs:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContext();
  }, []);

  useEffect(() => {
    setPage(1);
    fetchData(1);
  }, [activeTab, selectedTenant, selectedActionType, selectedStatus, limit]);

  useEffect(() => {
    if (!isManualModalOpen && !confirmModal.isOpen) return;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (confirmModal.isOpen) {
        setConfirmModal({ isOpen: false, type: null, timesheetId: null, employeeName: '', reason: '' });
      } else if (isManualModalOpen) {
        setIsManualModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isManualModalOpen, confirmModal.isOpen]);

  const handleOpenManualModal = (presetTenantId = null, presetEmployeeId = null, presetAction = 'IN') => {
    const targetTenant = presetTenantId || (selectedTenant !== 'all' ? selectedTenant : (tenantsContext.tenants[0]?.id || ''));

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const currentLocalTime = `${year}-${month}-${day}T${hours}:${minutes}`;

    setManualForm({
      tenant_id: String(targetTenant),
      employee_id: presetEmployeeId ? String(presetEmployeeId) : '',
      action_type: presetAction,
      site_id: '',
      timestamp: currentLocalTime,
      reason_preset: 'r1',
      reason_custom: ''
    });
    setIsManualModalOpen(true);
  };

  const handleSubmitManualPunch = async (e) => {
    e.preventDefault();
    setSubmittingManual(true);
    setError(null);
    try {
      const presetLabel = L[manualForm.reason_preset] || manualForm.reason_preset;
      const finalReason = manualForm.reason_preset === 'r5'
        ? manualForm.reason_custom.trim()
        : (manualForm.reason_custom.trim()
          ? `${presetLabel} - ${manualForm.reason_custom.trim()}`
          : presetLabel);

      if (!manualForm.tenant_id || !manualForm.employee_id) {
        throw new Error(L.errSelectCompanyEmp);
      }
      if (!finalReason) {
        throw new Error(L.errReasonRequired);
      }

      const res = await fetch(`${getApiUrl()}/api/admin/manual-punch`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          tenant_id: parseInt(manualForm.tenant_id, 10),
          employee_id: parseInt(manualForm.employee_id, 10),
          action_type: manualForm.action_type,
          site_id: manualForm.site_id ? parseInt(manualForm.site_id, 10) : null,
          timestamp: manualForm.timestamp ? new Date(manualForm.timestamp).toISOString() : new Date().toISOString(),
          reason: finalReason
        })
      });

      const resJson = await res.json();
      if (!res.ok) {
        throw new Error(resJson.error || L.errSaveManual);
      }

      setSuccessMessage(L.okManualSaved);
      setIsManualModalOpen(false);
      setTimeout(() => setSuccessMessage(null), 4000);
      fetchData(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingManual(false);
    }
  };

  const handleConfirmActionSubmit = async (e) => {
    e.preventDefault();
    setSubmittingAction(true);
    setError(null);
    try {
      const reason = confirmModal.reason.trim();
      if (!reason) {
        throw new Error(L.errAuditReasonRequired);
      }

      if (confirmModal.type === 'CHECKOUT') {
        const res = await fetch(`${getApiUrl()}/api/admin/quick-checkout`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            timesheet_id: confirmModal.timesheetId,
            reason
          })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || L.errQuickCheckout);
        setSuccessMessage(L.okCheckoutSaved);
      } else if (confirmModal.type === 'DELETE') {
        const res = await fetch(`${getApiUrl()}/api/admin/timesheets/${confirmModal.timesheetId}`, {
          method: 'DELETE',
          headers: getAuthHeaders(),
          body: JSON.stringify({ reason })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || L.errDeletePunch);
        setSuccessMessage(L.okDeleted);
      }

      setConfirmModal({ isOpen: false, type: null, timesheetId: null, employeeName: '', reason: '' });
      setTimeout(() => setSuccessMessage(null), 4000);
      fetchData(page);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  const formatTimestamp = (ts) => {
    if (!ts) return '-';
    const date = new Date(ts);
    return date.toLocaleString(locale || 'fr-BE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const availableEmployees = tenantsContext.employees.filter(
    emp => String(emp.tenant_id) === String(manualForm.tenant_id)
  );

  const availableLocations = tenantsContext.locations.filter(
    loc => String(loc.tenant_id) === String(manualForm.tenant_id)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="ui-accent-badge px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0">
          SuperAdmin
        </span>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0 ml-auto">
          <button
            type="button"
            onClick={() => fetchData(page)}
            disabled={loading}
            className="ui-btn-secondary inline-flex items-center gap-2 px-4 h-10 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw size={14} className={loading ? 'animate-spin shrink-0' : 'shrink-0'} />
            <span>{L.refresh}</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenManualModal()}
            className="ui-btn-primary inline-flex items-center gap-2 px-5 h-10 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle size={15} className="shrink-0" />
            <span>{L.manualBtn}</span>
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-sm font-semibold">{successMessage}</span>
          </div>
          <button type="button" onClick={() => setSuccessMessage(null)} aria-label={L.close} className="text-emerald-600 hover:text-emerald-800 shrink-0 cursor-pointer">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <AlertCircle size={18} className="text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-sm font-semibold">{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)} aria-label={L.close} className="text-red-600 hover:text-red-800 shrink-0 cursor-pointer">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Quick Tenant Selector */}
      <div className="bg-white dark:bg-slate-800 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Building2 size={14} /> {L.filterTenant}
          </span>
          {selectedTenant !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTenant('all')}
              className="text-xs font-bold text-primary-600 hover:text-primary-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L.showAllTenants}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          <button
            type="button"
            onClick={() => setSelectedTenant('all')}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-2 border cursor-pointer ${
              selectedTenant === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm dark:bg-white dark:text-slate-900'
                : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>{L.allTenants}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-700/60 tabular-nums">
              {tenantsContext.tenants.length}
            </span>
          </button>

          {tenantsContext.tenants.map(t => {
            const isSelected = String(selectedTenant) === String(t.id);
            return (
              <button
                type="button"
                key={t.id}
                onClick={() => setSelectedTenant(String(t.id))}
                className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-2 border cursor-pointer ${
                  isSelected
                    ? 'ui-accent-solid border-transparent shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t.logo_url && (
                  <img
                    src={t.logo_url.startsWith('http') ? t.logo_url : `${getApiUrl()}${t.logo_url}`}
                    alt={t.name}
                    className="w-4 h-4 rounded-full object-contain bg-white shrink-0"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                )}
                <span>{t.name}</span>
                <span className="text-[10px] opacity-75 uppercase tabular-nums">#{t.id}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{L.statToday}</span>
            <div className="ui-accent-badge p-2 rounded-2xl">
              <Calendar size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">{stats.today_punches}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{L.statTodaySub}</div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{L.statManual}</span>
            <div className="p-2 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-2 tabular-nums">{stats.manual_punches}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{L.statManualSub}</div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{L.statIncidents}</span>
            <div className="p-2 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-2 tabular-nums">{stats.failed_attempts}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{L.statIncidentsSub}</div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{L.statHistory}</span>
            <div className="p-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <Activity size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">{stats.total_punches}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{L.statHistorySub}</div>
        </div>
      </div>

      {/* Section Navigation Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('timesheets')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 whitespace-nowrap shrink-0 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'timesheets'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Clock size={16} className="shrink-0" />
          <span>{L.tabTimesheets}</span>
          {activeTab === 'timesheets' && (
            <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
              {total}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('scan_logs')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 whitespace-nowrap shrink-0 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'scan_logs'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <AlertTriangle size={16} className="shrink-0" />
          <span>{L.tabScanLogs}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('audits')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 whitespace-nowrap shrink-0 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'audits'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText size={16} className="shrink-0" />
          <span>{L.tabAudits}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('login_logs')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 whitespace-nowrap shrink-0 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'login_logs'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Shield size={16} className="shrink-0" />
          <span>{L.tabLogins}</span>
        </button>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); fetchData(1); }} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={L.searchPh}
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            />
          </div>

          {activeTab === 'timesheets' && (
            <select
              value={selectedActionType}
              onChange={(e) => setSelectedActionType(e.target.value)}
              className="px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              <option value="all">{L.allActions}</option>
              <option value="IN">{L.actIn}</option>
              <option value="OUT">{L.actOut}</option>
              <option value="BREAK_START">{L.actBreakStart}</option>
              <option value="BREAK_END">{L.actBreakEnd}</option>
            </select>
          )}

          {activeTab === 'scan_logs' && (
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              <option value="all">{L.allStatuses}</option>
              <option value="SUCCESS">{L.stSuccess}</option>
              <option value="FAILED">{L.stFailed}</option>
              <option value="REJECTED">{L.stRejected}</option>
              <option value="MANUAL">{L.stManual}</option>
            </select>
          )}

          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            {L.filterBtn}
          </button>
        </form>
      </div>

      {/* Tables */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400">
            <RotateCcw size={32} className="animate-spin text-primary-500 mb-3" />
            <span className="text-xs font-semibold">{L.loadingText}</span>
          </div>
        ) : (
          <>
            {/* TAB 1: TIMESHEETS */}
            {activeTab === 'timesheets' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">
                      <th className="py-3 px-4">{L.colDateTime}</th>
                      <th className="py-3 px-4">{L.colTenant}</th>
                      <th className="py-3 px-4">{L.colEmployee}</th>
                      <th className="py-3 px-4">{L.colLocation}</th>
                      <th className="py-3 px-4">{L.colPunchType}</th>
                      <th className="py-3 px-4">{L.colMethod}</th>
                      <th className="py-3 px-4">{L.colNotes}</th>
                      <th className="py-3 px-4 text-right">{L.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {timesheets.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="py-12 text-center text-slate-400">
                          {L.noTimesheets}
                        </td>
                      </tr>
                    ) : (
                      timesheets.map(row => (
                        <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                            {formatTimestamp(row.created_at)}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600 whitespace-nowrap shrink-0">
                              <Building2 size={12} className="shrink-0" />
                              {row.tenant_name || `Client #${row.tenant_id}`}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {row.avatar_path ? (
                                <img src={row.avatar_path} alt="" className="w-7 h-7 rounded-full object-cover border shrink-0" />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-[10px] text-slate-700 dark:text-slate-200 shrink-0">
                                  {row.employee_name?.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <div className="font-bold text-slate-900 dark:text-white">{row.employee_name}</div>
                                <div className="text-[10px] text-slate-400">{L.codePrefix}: {row.employee_code || '-'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {row.location_name}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {row.action_type === 'IN' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0">
                                <LogIn size={12} className="shrink-0" /> {L.badgeIn}
                              </span>
                            )}
                            {row.action_type === 'OUT' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600 whitespace-nowrap shrink-0">
                                <LogOut size={12} className="shrink-0" /> {L.badgeOut}
                              </span>
                            )}
                            {row.action_type === 'BREAK_START' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 whitespace-nowrap shrink-0">
                                <Coffee size={12} className="shrink-0" /> {L.badgeBreakStart}
                              </span>
                            )}
                            {row.action_type === 'BREAK_END' && (
                              <span className="ui-accent-badge inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0">
                                {L.badgeBreakEnd}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {row.is_manual ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800 whitespace-nowrap shrink-0">
                                <ShieldAlert size={11} className="shrink-0" /> {L.methodManual}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-600 dark:bg-slate-900/60 dark:text-slate-400 border border-slate-200 dark:border-slate-800 whitespace-nowrap shrink-0">
                                {L.methodQr}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate" title={row.notes || ''}>
                            {row.notes || '-'}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {row.action_type === 'IN' && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmModal({
                                    isOpen: true,
                                    type: 'CHECKOUT',
                                    timesheetId: row.id,
                                    employeeName: row.employee_name,
                                    reason: L.defaultCheckoutReason
                                  })}
                                  title={L.quickCheckoutTitle}
                                  className="px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 font-bold text-[11px] border border-amber-200 dark:border-amber-800 transition-all flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  <LogOut size={11} className="shrink-0" /> {L.quickCheckoutBtn}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => setConfirmModal({
                                  isOpen: true,
                                  type: 'DELETE',
                                  timesheetId: row.id,
                                  employeeName: row.employee_name,
                                  reason: L.defaultDeleteReason
                                })}
                                title={L.deleteTitle}
                                aria-label={L.deleteTitle}
                                className="p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: SCAN LOGS */}
            {activeTab === 'scan_logs' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">
                      <th className="py-3 px-4">{L.colDateTime}</th>
                      <th className="py-3 px-4">{L.colTenant}</th>
                      <th className="py-3 px-4">{L.colEmpCode}</th>
                      <th className="py-3 px-4">{L.colAction}</th>
                      <th className="py-3 px-4">{L.colEventStatus}</th>
                      <th className="py-3 px-4">{L.colFailureDetails}</th>
                      <th className="py-3 px-4">{L.colIpKiosk}</th>
                      <th className="py-3 px-4 text-right">{L.colIntervention}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {scanLogs.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="py-12 text-center text-slate-400">
                          {L.noScanLogs}
                        </td>
                      </tr>
                    ) : (
                      scanLogs.map(log => (
                        <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                            {formatTimestamp(log.created_at)}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {log.tenant_name || `Client #${log.tenant_id}`}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-bold text-slate-900 dark:text-white">{log.employee_name || L.unknown}</div>
                            <div className="text-[10px] text-slate-400">{L.codePrefix}: {log.employee_code || '-'}</div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-bold">
                            {log.action_type || '-'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {log.status === 'SUCCESS' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 whitespace-nowrap shrink-0">
                                <CheckCircle2 size={12} className="shrink-0" /> {L.badgeSuccess}
                              </span>
                            )}
                            {log.status === 'FAILED' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-200 whitespace-nowrap shrink-0">
                                <XCircle size={12} className="shrink-0" /> {L.badgeFailed}
                              </span>
                            )}
                            {log.status === 'REJECTED' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 whitespace-nowrap shrink-0">
                                <AlertTriangle size={12} className="shrink-0" /> {L.badgeRejected}
                              </span>
                            )}
                            {log.status === 'MANUAL' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 whitespace-nowrap shrink-0">
                                {L.methodManual}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-sm">
                            <div className="font-medium text-[11px]">{log.failure_reason || L.scanSuccessFallback}</div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-slate-500 text-[11px]">
                            <div>IP: {log.ip_address || '-'}</div>
                            {log.kiosk_name && !/^\d+$/.test(log.kiosk_name.trim()) ? (
                              <div className="text-[10px] text-slate-400">{log.kiosk_name}</div>
                            ) : (log.kiosk_id ? (
                              <div className="text-[10px] text-slate-400">{L.kioskTablet}</div>
                            ) : null)}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenManualModal(log.tenant_id, log.employee_id, log.action_type || 'IN')}
                              className="ui-btn-secondary px-3 py-1 font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>{L.punchManualBtn}</span>
                              <ArrowRight size={11} className="shrink-0" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: AUDITS */}
            {activeTab === 'audits' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">
                      <th className="py-3 px-4">{L.colDateTime}</th>
                      <th className="py-3 px-4">{L.colTenant}</th>
                      <th className="py-3 px-4">{L.colTargetEmp}</th>
                      <th className="py-3 px-4">{L.colOperator}</th>
                      <th className="py-3 px-4">{L.colInterventionType}</th>
                      <th className="py-3 px-4">{L.colReasonLogged}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {audits.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-slate-400">
                          {L.noAudits}
                        </td>
                      </tr>
                    ) : (
                      audits.map(row => (
                        <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                            {formatTimestamp(row.created_at)}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-bold text-slate-800 dark:text-slate-200">
                            {row.tenant_name || `Client #${row.tenant_id}`}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-semibold text-slate-900 dark:text-white">
                            {row.employee_name}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                            {row.modified_by_email}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-bold text-purple-600 dark:text-purple-400">
                            {row.action_name}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {row.reason}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 4: LOGIN LOGS */}
            {activeTab === 'login_logs' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">
                      <th className="py-3 px-4">{L.colDateTime}</th>
                      <th className="py-3 px-4">{L.colUser}</th>
                      <th className="py-3 px-4">{L.colTenant}</th>
                      <th className="py-3 px-4">{L.colRoleType}</th>
                      <th className="py-3 px-4">{L.colStatus}</th>
                      <th className="py-3 px-4">{L.colIpDetails}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {loginLogs.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-slate-400">
                          {L.noLoginLogs}
                        </td>
                      </tr>
                    ) : (
                      loginLogs.map(row => (
                        <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                            {formatTimestamp(row.created_at)}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-bold text-slate-900 dark:text-white">{row.user_name || row.email}</div>
                            <div className="text-[10px] text-slate-400">{row.email}</div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {row.tenant_name || '-'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-600 dark:text-slate-300">
                            {row.role || row.login_type || 'User'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {row.status === 'SUCCESS' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0">
                                <CheckCircle2 size={11} className="shrink-0" /> {L.loginSuccess}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap shrink-0">
                                <XCircle size={11} className="shrink-0" /> {L.loginFailed}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                            {row.ip_address} {row.failure_reason ? `(${row.failure_reason})` : ''}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <div className="tabular-nums">
                {L.paginationSummary(page, totalPages || 1, total)}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fetchData(page - 1)}
                  disabled={page <= 1 || loading}
                  className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {L.prev}
                </button>
                <span className="font-bold text-slate-700 dark:text-slate-300 px-2 tabular-nums">
                  {page} / {totalPages || 1}
                </span>
                <button
                  type="button"
                  onClick={() => fetchData(page + 1)}
                  disabled={page >= totalPages || loading}
                  className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {L.next}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* MANUAL INTERVENTION MODAL */}
      {isManualModalOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setIsManualModalOpen(false); }}
        >
          <div className="ui-sheet rounded-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 max-h-[90vh] flex flex-col overscroll-contain">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-3 min-w-0">
                <div className="ui-accent-badge w-10 h-10 rounded-2xl flex items-center justify-center shrink-0">
                  <ShieldAlert size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">
                    {L.modalManualTitle}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {L.modalManualSub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsManualModalOpen(false)}
                aria-label={L.close}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitManualPunch} className="p-6 space-y-4 overflow-y-auto">
              {/* Company */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  {L.lblCompany} <span className="text-red-500">*</span>
                </label>
                <select
                  value={manualForm.tenant_id}
                  onChange={(e) => setManualForm({ ...manualForm, tenant_id: e.target.value, employee_id: '', site_id: '' })}
                  required
                  className="w-full px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 cursor-pointer"
                >
                  <option value="">{L.chooseCompany}</option>
                  {tenantsContext.tenants.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({L.subdomainPrefix}: {t.subdomain})
                    </option>
                  ))}
                </select>
              </div>

              {/* Employee */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  {L.lblEmployee} <span className="text-red-500">*</span>
                </label>
                <select
                  value={manualForm.employee_id}
                  onChange={(e) => setManualForm({ ...manualForm, employee_id: e.target.value })}
                  required
                  disabled={!manualForm.tenant_id}
                  className="w-full px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 disabled:opacity-50 cursor-pointer"
                >
                  <option value="">
                    {manualForm.tenant_id ? L.chooseEmployee : L.selectCompanyFirst}
                  </option>
                  {availableEmployees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.last_name} {emp.first_name} {emp.employee_code ? `(${emp.employee_code})` : ''} - {emp.job_title || L.employeeFallback}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Type & Site */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    {L.lblPunchType} <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={manualForm.action_type}
                    onChange={(e) => setManualForm({ ...manualForm, action_type: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 cursor-pointer"
                  >
                    <option value="IN">{L.optInFull}</option>
                    <option value="OUT">{L.optOutFull}</option>
                    <option value="BREAK_START">{L.optBreakStartFull}</option>
                    <option value="BREAK_END">{L.optBreakEndFull}</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    {L.lblWorkSite}
                  </label>
                  <select
                    value={manualForm.site_id}
                    onChange={(e) => setManualForm({ ...manualForm, site_id: e.target.value })}
                    disabled={!manualForm.tenant_id}
                    className="w-full px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 disabled:opacity-50 cursor-pointer"
                  >
                    <option value="">{L.defaultSite}</option>
                    {availableLocations.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Exact Timestamp */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  {L.lblDateTime} <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={manualForm.timestamp}
                  onChange={(e) => setManualForm({ ...manualForm, timestamp: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Manual Reason */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  {L.lblReasonAudit} <span className="text-red-500">*</span>
                </label>
                <select
                  value={manualForm.reason_preset}
                  onChange={(e) => setManualForm({ ...manualForm, reason_preset: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 mb-2 cursor-pointer"
                >
                  <option value="r1">{L.r1}</option>
                  <option value="r2">{L.r2}</option>
                  <option value="r3">{L.r3}</option>
                  <option value="r4">{L.r4}</option>
                  <option value="r5">{L.r5}</option>
                </select>

                <textarea
                  value={manualForm.reason_custom}
                  onChange={(e) => setManualForm({ ...manualForm, reason_custom: e.target.value })}
                  placeholder={L.reasonPh}
                  rows="2"
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 placeholder-slate-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {L.cancel}
                </button>

                <button
                  type="submit"
                  disabled={submittingManual}
                  className="ui-btn-primary px-5 py-2.5 font-bold text-xs disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submittingManual ? L.saving : L.submitManualBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM QUICK CHECKOUT OR DELETE MODAL */}
      {confirmModal.isOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in overscroll-contain"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setConfirmModal({ isOpen: false, type: null, timesheetId: null, employeeName: '', reason: '' });
            }
          }}
        >
          <div className="ui-sheet rounded-2xl max-w-md w-full p-6 space-y-4 overscroll-contain">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                confirmModal.type === 'DELETE'
                  ? 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                  : 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
              }`}>
                {confirmModal.type === 'DELETE' ? <Trash2 size={20} /> : <LogOut size={20} />}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {confirmModal.type === 'DELETE' ? L.confirmDeleteTitle : L.confirmCheckoutTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  {L.confirmEmpLabel} <strong className="text-slate-700 dark:text-slate-300">{confirmModal.employeeName}</strong>
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmActionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  {L.lblReasonAudit} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={confirmModal.reason}
                  onChange={(e) => setConfirmModal({ ...confirmModal, reason: e.target.value })}
                  required
                  placeholder={L.confirmReasonPh}
                  className="w-full px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModal({ isOpen: false, type: null, timesheetId: null, employeeName: '', reason: '' })}
                  className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {L.cancel}
                </button>

                <button
                  type="submit"
                  disabled={submittingAction}
                  className={`px-5 py-2 rounded-full text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer ${
                    confirmModal.type === 'DELETE'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {submittingAction ? L.processing : (confirmModal.type === 'DELETE' ? L.deleteBtn : L.confirmCheckoutBtn)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
