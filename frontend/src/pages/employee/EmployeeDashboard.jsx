import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, CalendarDays, Clock, MapPin, ChevronLeft, ChevronRight, Loader2, QrCode, User, Phone, Mail, MapPinned, Briefcase, Hash, Calendar, FileText, Send, CheckCircle2, XCircle, Clock3, Edit3, X, ShieldCheck, Globe } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { updatePageFavicon } from '../../utils/favicon';
import { applyTenantTheme } from '../../utils/theme';
import { useTranslation } from '../../utils/i18n.jsx';
import LanguageToggle from '../../components/LanguageToggle';

const EMP_DASH_COPY = {
  fr: {
    locale: 'fr-BE',
    weekdays: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    portalFallback: 'Portail Employé',
    companyFallback: 'Entreprise',
    fetchShiftsErr: 'Erreur lors du chargement des horaires',
    notifApprovedShift: 'Horaire modifié (Approuvé)',
    notifRejected: 'Demande refusée',
    notifShiftMoved: (dateStr) => `Votre poste a été déplacé au ${dateStr}.`,
    notifCheckApp: 'Consultez votre nouvel horaire dans l’application.',
    gdprTitleAttr: 'Notice RGPD & Base légale',
    logout: 'Déconnexion',
    currentMonth: 'MOIS EN COURS',
    gdprBannerTitle: 'Notice RGPD',
    gdprBannerSub: 'Vos données sont protégées conformément à la loi.',
    details: 'Détails',
    typeShiftChange: 'Changement de poste',
    typeLeaveReq: 'Demande de congé',
    statusApprovedFem: 'Approuvée',
    statusRejectedFem: 'Refusée',
    statusRejectedDesc: 'Votre demande a été refusée par l’administrateur.',
    closeNotif: 'Fermer la notification',
    mySchedule: 'Mon planning',
    viewCalendar: 'CALENDRIER',
    viewList: 'LISTE',
    loadingSchedule: 'Chargement du planning...',
    noItemsMonth: 'Aucun poste planifié ou pointage ce mois-ci.',
    confirmedQr: 'Confirmé',
    workedViaQrNote: 'Journée travaillée confirmée par scan QR sur le lieu de travail.',
    todayBadge: 'Aujourd’hui',
    punchedQrLabel: 'Pointé par QR',
    nightSuffix: ' (Nuit)',
    punchedBadge: 'Pointé QR',
    scheduledBadge: 'Planifié',
    newDotTitle: 'Nouveau',
    legendWorked: 'Jours travaillés / Pointés QR',
    legendOff: 'Repos',
    digitalBadgeTitle: 'Badge numérique',
    digitalBadgeSub: 'Approchez ce code du scanner sur site pour pointer.',
    empRoleFallback: 'Employé',
    empCodeLbl: 'Code Employé',
    phoneLbl: 'Téléphone',
    emailLbl: 'E-mail',
    idLbl: 'NISS / ID',
    addressLbl: 'Adresse',
    birthDateLbl: 'Date de naissance',
    yearsOld: (n) => `${n} ans`,
    hiredSinceLbl: 'En poste depuis',
    languagePrefLbl: 'Langue de l’interface',
    gdprProfileBtn: 'Notice d’information RGPD',
    gdprProfileFoot: 'Vos données sont protégées conformément au RGPD (UE 2016/679) & CJUE C-55/18.',
    newRequestTitle: 'Nouvelle demande',
    requestTypeLbl: 'Type de demande',
    leaveCo: 'Congé (CO)',
    leaveCm: 'Maladie (CM)',
    leaveAbsent: 'Absence',
    fromLbl: 'Du',
    toLbl: 'Au',
    reasonLbl: 'Motif',
    reasonPh: 'Décrivez le motif de votre demande...',
    leaveSentOk: 'Demande envoyée avec succès !',
    sending: 'Envoi...',
    sendRequestBtn: 'Envoyer la demande',
    myRequestsTitle: 'Mes demandes',
    noLeaves: 'Vous n’avez aucune demande de congé.',
    approvedTag: 'Approuvé',
    rejectedTag: 'Refusé',
    pendingTag: 'En attente',
    navSchedule: 'Planning',
    navBadge: 'Badge',
    navProfile: 'Profil',
    navLeaves: 'Congés',
    urgentModalTitleApproved: 'Votre demande a été approuvée !',
    urgentModalTitleRejected: 'Votre demande a été refusée',
    newShiftDateText: 'Votre nouveau poste est prévu le :',
    approvedScheduleText: 'Les modifications ont été appliquées à votre planning.',
    rejectedScheduleText: 'L’administrateur a refusé votre demande.',
    understoodThanks: 'J’ai compris, merci !',
    shiftDetailsTitle: 'Détails du poste',
    dateFieldLbl: 'Date',
    scheduleFieldLbl: 'Horaire',
    shiftNight: 'Nuit',
    shiftDay: 'Jour',
    locationFieldLbl: 'Lieu de travail',
    notesFieldLbl: 'Notes',
    requestChangeTitle: 'Demander une modification',
    desiredDateOpt: 'Date souhaitée (optionnel)',
    changeReasonPh: 'Décrivez la modification souhaitée (ex : échange avec un collègue, autre horaire...)',
    changeFallbackReason: 'Modification demandée',
    unknownErr: 'Erreur inconnue',
    changeSentOk: 'Demande envoyée ! L’administrateur en sera informé.',
    submitChangeBtn: 'Envoyer la demande',
    gdprModalTitle: 'Notice d’information — Protection des données & Pointage',
    gdprModalSub: 'Règlement (UE) 2016/679 (RGPD) & CJUE C-55/18 (SPF Emploi)',
    gdprS1T: '1. Responsable du traitement',
    gdprS1B: 'Vos données sont traitées par votre employeur :',
    gdprS1E: ', en qualité de responsable via le système QR Time.',
    gdprS2T: '2. Finalité et base juridique',
    gdprS2P1L: 'Obligation légale (Art. 6 par. 1 pt c du RGPD) :',
    gdprS2P1B: 'Suivi quotidien des heures travaillées conformément à l’arrêt européen CJUE C-55/18 et au droit social belge (SPF Emploi / FOD WASO) pour l’établissement de la paie.',
    gdprS2P2L: 'Intérêt légitime (Art. 6 par. 1 pt f du RGPD) :',
    gdprS2P2B: 'Exactitude du pointage électronique et sécurité du lieu de travail.',
    gdprS3T: '3. Données collectées',
    gdprS3B: 'Nom et prénom, code employé, fonction, date et heure exactes d’entrée/sortie, site de travail, adresse IP et identifiant du kiosk.',
    gdprS4T: '4. Durée de conservation',
    gdprS4B: 'Les relevés de pointage sont conservés selon les délais légaux applicables aux documents sociaux et de paie.',
    gdprS5T: '5. Vos droits RGPD',
    gdprS5B: 'Vous disposez d’un droit d’accès à vos relevés (Art. 15), de rectification via la direction ou les RH (Art. 16) et de réclamation auprès de l’Autorité de protection des données (APD / GBA) — www.autoriteprotectiondonnees.be.',
    understoodBtn: 'J’ai compris'
  },
  nl: {
    locale: 'nl-BE',
    weekdays: ['M', 'D', 'W', 'D', 'V', 'Z', 'Z'],
    portalFallback: 'Werknemersportaal',
    companyFallback: 'Bedrijf',
    fetchShiftsErr: 'Fout bij het laden van de diensten',
    notifApprovedShift: 'Dienst gewijzigd (Goedgekeurd)',
    notifRejected: 'Aanvraag afgewezen',
    notifShiftMoved: (dateStr) => `Uw dienst is verplaatst naar ${dateStr}.`,
    notifCheckApp: 'Bekijk uw nieuwe rooster in de app.',
    gdprTitleAttr: 'AVG-informatie & Rechtsgrond',
    logout: 'Uitloggen',
    currentMonth: 'HUIDIGE MAAND',
    gdprBannerTitle: 'AVG-informatiebericht',
    gdprBannerSub: 'Uw gegevens zijn wettelijk beschermd.',
    details: 'Details',
    typeShiftChange: 'Dienstwijziging',
    typeLeaveReq: 'Verlofaanvraag',
    statusApprovedFem: 'Goedgekeurd',
    statusRejectedFem: 'Afgewezen',
    statusRejectedDesc: 'Uw aanvraag is afgewezen door de beheerder.',
    closeNotif: 'Melding sluiten',
    mySchedule: 'Mijn rooster',
    viewCalendar: 'KALENDER',
    viewList: 'LIJST',
    loadingSchedule: 'Rooster wordt geladen...',
    noItemsMonth: 'Geen diensten of registraties gepland voor deze maand.',
    confirmedQr: 'Bevestigd',
    workedViaQrNote: 'Gewerkte dag bevestigd via QR-scan op locatie.',
    todayBadge: 'Vandaag',
    punchedQrLabel: 'Geregistreerd via QR',
    nightSuffix: ' (Nacht)',
    punchedBadge: 'QR-scan',
    scheduledBadge: 'Gepland',
    newDotTitle: 'Nieuw',
    legendWorked: 'Dienstdagen / QR-scan',
    legendOff: 'Vrij',
    digitalBadgeTitle: 'Digitale badge',
    digitalBadgeSub: 'Houd deze code bij de scanner op locatie om in te klokken.',
    empRoleFallback: 'Werknemer',
    empCodeLbl: 'Werknemerscode',
    phoneLbl: 'Telefoon',
    emailLbl: 'E-mail',
    idLbl: 'Rijksregisternummer / ID',
    addressLbl: 'Adres',
    birthDateLbl: 'Geboortedatum',
    yearsOld: (n) => `${n} jaar`,
    hiredSinceLbl: 'In dienst sinds',
    languagePrefLbl: 'Taal van het portaal',
    gdprProfileBtn: 'AVG-informatiebericht',
    gdprProfileFoot: 'Uw gegevens worden verwerkt conform AVG (EU 2016/679) & HvJ EU C-55/18.',
    newRequestTitle: 'Nieuwe aanvraag',
    requestTypeLbl: 'Type aanvraag',
    leaveCo: 'Verlof (CO)',
    leaveCm: 'Ziekteverlof (CM)',
    leaveAbsent: 'Afwezigheid',
    fromLbl: 'Van',
    toLbl: 'Tot en met',
    reasonLbl: 'Reden',
    reasonPh: 'Beschrijf de reden van uw aanvraag...',
    leaveSentOk: 'Aanvraag succesvol verzonden!',
    sending: 'Verzenden...',
    sendRequestBtn: 'Aanvraag verzenden',
    myRequestsTitle: 'Mijn aanvragen',
    noLeaves: 'U heeft nog geen verlofaanvragen.',
    approvedTag: 'Goedgekeurd',
    rejectedTag: 'Afgewezen',
    pendingTag: 'In afwachting',
    navSchedule: 'Rooster',
    navBadge: 'Badge',
    navProfile: 'Profiel',
    navLeaves: 'Verlof',
    urgentModalTitleApproved: 'Uw aanvraag is goedgekeurd!',
    urgentModalTitleRejected: 'Uw aanvraag is afgewezen',
    newShiftDateText: 'Uw nieuwe dienst is verplaatst naar:',
    approvedScheduleText: 'De wijzigingen zijn doorgevoerd in uw rooster.',
    rejectedScheduleText: 'De beheerder heeft uw aanvraag afgewezen.',
    understoodThanks: 'Begrepen, bedankt!',
    shiftDetailsTitle: 'Dienstdetails',
    dateFieldLbl: 'Datum',
    scheduleFieldLbl: 'Tijdstip',
    shiftNight: 'Nacht',
    shiftDay: 'Dag',
    locationFieldLbl: 'Locatie',
    notesFieldLbl: 'Notities',
    requestChangeTitle: 'Wijziging aanvragen',
    desiredDateOpt: 'Gewenste datum (optioneel)',
    changeReasonPh: 'Beschrijf de gewenste wijziging (bv. ruilen met collega, andere uren...)',
    changeFallbackReason: 'Wijziging aangevraagd',
    unknownErr: 'Onbekende fout',
    changeSentOk: 'Aanvraag verzonden! De beheerder wordt op de hoogte gebracht.',
    submitChangeBtn: 'Aanvraag indienen',
    gdprModalTitle: 'Informatiebericht — Gegevensbescherming & Tijdsregistratie',
    gdprModalSub: 'Verordening (EU) 2016/679 (AVG) & HvJ EU C-55/18 (FOD WASO)',
    gdprS1T: '1. Verwerkingsverantwoordelijke',
    gdprS1B: 'Uw gegevens worden verwerkt door uw werkgever:',
    gdprS1E: ', als verantwoordelijke via het elektronisch prikkloksysteem QR Time.',
    gdprS2T: '2. Doel en rechtsgrond',
    gdprS2P1L: 'Wettelijke verplichting (Art. 6 lid 1 sub c AVG):',
    gdprS2P1B: 'Dagelijkse arbeidstijdregistratie conform HvJ EU C-55/18 en Belgisch sociaal recht (FOD WASO / SPF Emploi) voor salarisverwerking.',
    gdprS2P2L: 'Gerechtvaardigd belang (Art. 6 lid 1 sub f AVG):',
    gdprS2P2B: 'Nauwkeurigheid van tijdsregistratie en veiligheid op de werkplek.',
    gdprS3T: '3. Verzamelde gegevens',
    gdprS3B: 'Naam, voornaam, werknemerscode, functie, tijdstippen van in- en uitklokken, locatie, IP-adres en apparaat-/kiosk-ID.',
    gdprS4T: '4. Bewaartermijn',
    gdprS4B: 'Gegevens worden bewaard volgens de wettelijke termijnen voor sociale en loondocumenten.',
    gdprS5T: '5. Uw rechten onder de AVG',
    gdprS5B: 'U heeft recht op inzage (Art. 15), rectificatie via directie of HR (Art. 16) en klacht bij de Gegevensbeschermingsautoriteit (GBA / APD) — www.gegevensbeschermingsautoriteit.be.',
    understoodBtn: 'Begrepen'
  },
  en: {
    locale: 'en-GB',
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    portalFallback: 'Employee Portal',
    companyFallback: 'Company',
    fetchShiftsErr: 'Error fetching shifts',
    notifApprovedShift: 'Shift Updated (Approved)',
    notifRejected: 'Request Rejected',
    notifShiftMoved: (dateStr) => `Your shift has been moved to ${dateStr}.`,
    notifCheckApp: 'Check your updated schedule in the app.',
    gdprTitleAttr: 'GDPR Privacy Notice & Legal Basis',
    logout: 'Sign out',
    currentMonth: 'CURRENT MONTH',
    gdprBannerTitle: 'GDPR Privacy Notice',
    gdprBannerSub: 'Your attendance data is legally protected.',
    details: 'Details',
    typeShiftChange: 'Shift Change',
    typeLeaveReq: 'Leave Request',
    statusApprovedFem: 'Approved',
    statusRejectedFem: 'Rejected',
    statusRejectedDesc: 'Your request was declined by the administrator.',
    closeNotif: 'Close notification',
    mySchedule: 'My Schedule',
    viewCalendar: 'CALENDAR',
    viewList: 'LIST',
    loadingSchedule: 'Loading schedule...',
    noItemsMonth: 'No scheduled shifts or attendance entries this month.',
    confirmedQr: 'Confirmed',
    workedViaQrNote: 'Worked day confirmed via on-site QR scan.',
    todayBadge: 'Today',
    punchedQrLabel: 'Clocked via QR',
    nightSuffix: ' (Night)',
    punchedBadge: 'QR Scan',
    scheduledBadge: 'Scheduled',
    newDotTitle: 'New',
    legendWorked: 'Shift Days / QR Clock-In',
    legendOff: 'Off',
    digitalBadgeTitle: 'Digital Badge',
    digitalBadgeSub: 'Present this code at the site optical scanner to clock in.',
    empRoleFallback: 'Employee',
    empCodeLbl: 'Employee Code',
    phoneLbl: 'Phone',
    emailLbl: 'Email',
    idLbl: 'National ID / NISS',
    addressLbl: 'Address',
    birthDateLbl: 'Date of Birth',
    yearsOld: (n) => `${n} yrs`,
    hiredSinceLbl: 'Employed since',
    languagePrefLbl: 'Interface Language',
    gdprProfileBtn: 'GDPR Privacy Notice',
    gdprProfileFoot: 'Your data is protected under GDPR (EU 2016/679) & CJEU C-55/18.',
    newRequestTitle: 'New Request',
    requestTypeLbl: 'Request Type',
    leaveCo: 'Annual Leave (CO)',
    leaveCm: 'Sick Leave (CM)',
    leaveAbsent: 'Absence',
    fromLbl: 'From',
    toLbl: 'To',
    reasonLbl: 'Reason',
    reasonPh: 'Enter the reason for your request...',
    leaveSentOk: 'Request submitted successfully!',
    sending: 'Sending...',
    sendRequestBtn: 'Submit Request',
    myRequestsTitle: 'My Requests',
    noLeaves: 'You have no leave requests yet.',
    approvedTag: 'Approved',
    rejectedTag: 'Rejected',
    pendingTag: 'Pending',
    navSchedule: 'Schedule',
    navBadge: 'Badge',
    navProfile: 'Profile',
    navLeaves: 'Leaves',
    urgentModalTitleApproved: 'Your Request Was Approved!',
    urgentModalTitleRejected: 'Your Request Was Declined',
    newShiftDateText: 'Your updated shift is scheduled on:',
    approvedScheduleText: 'The changes have been applied to your schedule.',
    rejectedScheduleText: 'The administrator declined your request.',
    understoodThanks: 'Got it, thanks!',
    shiftDetailsTitle: 'Shift Details',
    dateFieldLbl: 'Date',
    scheduleFieldLbl: 'Schedule',
    shiftNight: 'Night',
    shiftDay: 'Day',
    locationFieldLbl: 'Location',
    notesFieldLbl: 'Notes',
    requestChangeTitle: 'Request Schedule Change',
    desiredDateOpt: 'Preferred date (optional)',
    changeReasonPh: 'Describe the change requested (e.g. shift swap with colleague, different hours...)',
    changeFallbackReason: 'Change requested',
    unknownErr: 'Unknown error',
    changeSentOk: 'Request submitted! The administrator will be notified.',
    submitChangeBtn: 'Send Request',
    gdprModalTitle: 'Privacy Notice — Data Protection & Attendance',
    gdprModalSub: 'Regulation (EU) 2016/679 (GDPR) & CJEU C-55/18 (SPF Emploi)',
    gdprS1T: '1. Data Controller',
    gdprS1B: 'Your data is processed by your employer:',
    gdprS1E: ', acting as Data Controller through QR Time.',
    gdprS2T: '2. Purpose & Legal Basis',
    gdprS2P1L: 'Legal obligation (Art. 6(1)(c) GDPR):',
    gdprS2P1B: 'Recording daily working hours under EU directive (CJEU C-55/18) and Belgian labor law (SPF Emploi / FOD WASO) for payroll compliance.',
    gdprS2P2L: 'Legitimate interest (Art. 6(1)(f) GDPR):',
    gdprS2P2B: 'Ensuring accurate electronic attendance records and workplace security.',
    gdprS3T: '3. Data Categories Collected',
    gdprS3B: 'Full name, employee code, job role, exact clock-in/out timestamps, workplace location, IP address, and kiosk device identifier.',
    gdprS4T: '4. Retention Period',
    gdprS4B: 'Attendance logs are retained for the statutory period mandated by employment and payroll law.',
    gdprS5T: '5. Your GDPR Rights',
    gdprS5B: 'You have the right to access your records (Art. 15), rectify inaccuracies through management/HR (Art. 16), and complain to the Belgian Data Protection Authority (APD / GBA) — www.autoriteprotectiondonnees.be.',
    understoodBtn: 'Got it'
  }
};

export default function EmployeeDashboard() {
  const { language, t } = useTranslation();
  const c = EMP_DASH_COPY[language] || EMP_DASH_COPY.fr;

  const [employee, setEmployee] = useState(null);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const [currentDate, setCurrentDate] = useState(new Date());

  const [activeTab, setActiveTab] = useState('schedule');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('emp_schedule_view') || 'calendar');
  const [avatarError, setAvatarError] = useState(false);
  const [showGdprModal, setShowGdprModal] = useState(false);

  const [leaves, setLeaves] = useState([]);
  const [workedDays, setWorkedDays] = useState([]);
  const [leaveForm, setLeaveForm] = useState({ leave_type: 'CO', start_date: '', end_date: '', reason: '' });
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);
  const [leaveSuccess, setLeaveSuccess] = useState(null);

  const [dismissedNotifs, setDismissedNotifs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dismissed_leaves') || '[]');
    } catch (e) {
      return [];
    }
  });

  const dismissNotif = (id) => {
    const updated = [...dismissedNotifs, id];
    setDismissedNotifs(updated);
    try {
      localStorage.setItem('dismissed_leaves', JSON.stringify(updated));
    } catch (e) {}
  };

  const fetchLeaves = async (token) => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const res = await fetch(`${baseUrl}/api/employee/leaves?_t=${Date.now()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setLeaves(data);
      }
    } catch (e) {}
  };

  const calculateAge = (birthDateStr) => {
    if (!birthDateStr) return null;
    const birth = new Date(birthDateStr);
    if (isNaN(birth.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age >= 0 ? age : null;
  };

  const unreadLeaves = leaves.filter(l => (l.status === 'APPROVED' || l.status === 'REJECTED') && !dismissedNotifs.includes(l.id));

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (unreadLeaves.length > 0 && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = unreadLeaves[0];
        new Notification(notif.status === 'APPROVED' ? c.notifApprovedShift : c.notifRejected, {
          body: notif.leave_type === 'SHIFT_CHANGE'
            ? c.notifShiftMoved(new Date(notif.end_date).toLocaleDateString(c.locale, { weekday: 'long', day: 'numeric', month: 'long' }))
            : c.notifCheckApp
        });
      } catch (e) {}
    }
  }, [unreadLeaves]);

  const [selectedShift, setSelectedShift] = useState(null);
  const [shiftChangeReason, setShiftChangeReason] = useState('');
  const [shiftChangeSubmitting, setShiftChangeSubmitting] = useState(false);
  const [shiftChangeSuccess, setShiftChangeSuccess] = useState(null);
  const [shiftChangeError, setShiftChangeError] = useState(null);
  const [shiftChangeDate, setShiftChangeDate] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('employee_token');
    const empData = localStorage.getItem('employee_data');
    if (!token || !empData) {
      navigate('/');
      return;
    }
    const parsed = JSON.parse(empData);
    setEmployee(parsed);
    updatePageFavicon(parsed?.tenant_favicon || '/favicon.png', `${parsed?.tenant_nume || c.portalFallback}`);
    fetchShifts(token, currentDate, false);
    fetchLeaves(token);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchShifts(token, currentDate, true);
        fetchLeaves(token);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [currentDate, navigate]);

  const fetchShifts = async (token, date, isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const curr = new Date(date);
      const start = new Date(curr.getFullYear(), curr.getMonth(), 1);
      const firstDayOfWeek = start.getDay() === 0 ? 6 : start.getDay() - 1;
      start.setDate(start.getDate() - firstDayOfWeek);

      const end = new Date(curr.getFullYear(), curr.getMonth() + 1, 0);
      const lastDayOfWeek = end.getDay() === 0 ? 6 : end.getDay() - 1;
      end.setDate(end.getDate() + (6 - lastDayOfWeek));

      const startStr = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
      const endStr = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`;

      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const [res, workedRes] = await Promise.all([
        fetch(`${baseUrl}/api/employee/shifts?start_date=${startStr}&end_date=${endStr}&_t=${Date.now()}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          },
          cache: 'no-store'
        }),
        fetch(`${baseUrl}/api/employee/worked-days?start_date=${startStr}&end_date=${endStr}&_t=${Date.now()}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          },
          cache: 'no-store'
        }).catch(() => null)
      ]);

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          handleLogout();
          return;
        }
        throw new Error(c.fetchShiftsErr);
      }

      const data = await res.json();
      setShifts(data);

      if (workedRes && workedRes.ok) {
        const wData = await workedRes.json();
        setWorkedDays(wData);
      }
    } catch (err) {
      if (!isBackground) setError(err.message);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('employee_token');
      if (token) {
        const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
        await fetch(`${baseUrl}/api/employee/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch (e) {}
    localStorage.removeItem('employee_token');
    localStorage.removeItem('employee_data');
    navigate('/');
  };

  const prevPeriod = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const nextPeriod = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const getCalendarDays = () => {
    const curr = new Date(currentDate);
    const start = new Date(curr.getFullYear(), curr.getMonth(), 1);
    const firstDayOfWeek = start.getDay() === 0 ? 6 : start.getDay() - 1;
    start.setDate(start.getDate() - firstDayOfWeek);

    const end = new Date(curr.getFullYear(), curr.getMonth() + 1, 0);
    const lastDayOfWeek = end.getDay() === 0 ? 6 : end.getDay() - 1;
    end.setDate(end.getDate() + (6 - lastDayOfWeek));

    const days = [];
    let current = new Date(start);
    while (current <= end) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  const calendarDays = getCalendarDays();

  const getShiftForDate = (date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return shifts.find(s => {
      if (!s.date) return false;
      const sDateStr = typeof s.date === 'string' ? s.date.slice(0, 10) : (() => {
        const d = new Date(s.date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      })();
      return sDateStr === dateStr;
    });
  };

  const formatPeriodRange = () => {
    const curr = new Date(currentDate);
    return curr.toLocaleDateString(c.locale, { month: 'long', year: 'numeric' }).toUpperCase();
  };

  useEffect(() => {
    if (employee?.tenant_culoare) {
      applyTenantTheme(employee.tenant_culoare);
    }
  }, [employee?.tenant_culoare]);

  useEffect(() => {
    if (!showGdprModal && !selectedShift) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (showGdprModal) setShowGdprModal(false);
        if (selectedShift) setSelectedShift(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGdprModal, selectedShift]);

  if (!employee) return null;

  const tc = employee.tenant_culoare || '#18181B';

  return (
    <div
      className="flex flex-col h-[100dvh] bg-[var(--ui-canvas)] text-[var(--ui-label)] overflow-hidden"
      style={{
        '--tc': 'var(--tenant-accent)',
        '--tc-50': 'var(--tenant-accent-soft)',
        '--tc-100': 'var(--tenant-accent-soft-hover)',
        '--tc-shadow': 'var(--tenant-accent-shadow)'
      }}
    >
      <div className="flex-1 overflow-y-auto relative w-full pb-6">
        <div className="px-4 pt-5 pb-6 rounded-b-3xl shadow-lg relative overflow-hidden flex-none" style={{ backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>

          <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowGdprModal(true)}
              className="text-xs text-white/95 hover:text-white flex items-center gap-1 transition-all bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full backdrop-blur-md font-bold shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              title={c.gdprTitleAttr}
            >
              <ShieldCheck size={13} className="text-emerald-300" />
              <span>RGPD</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs text-white/90 hover:text-white flex items-center gap-1 transition-all bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-full cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut size={12} />
              <span>{c.logout}</span>
            </button>
          </div>

          <div className="relative flex flex-col items-start gap-0.5 max-w-[140px]">
            {employee.tenant_logo ? (
              <img
                src={(employee.tenant_logo?.startsWith('http') ? employee.tenant_logo : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${employee.tenant_logo}`)}
                alt="Logo"
                className="h-8 max-w-[100px] object-contain drop-shadow-md"
              />
            ) : (
              <div className="h-8 text-base font-black flex items-center text-white truncate">{employee.tenant_nume || c.companyFallback}</div>
            )}
            {employee.tenant_logo && employee.tenant_nume && (
              <span className="text-[10px] font-bold text-white/90 uppercase tracking-widest truncate">{employee.tenant_nume}</span>
            )}
          </div>

          <div className="relative flex flex-col items-center gap-3 mt-4">
            {employee.avatar_path && !employee.avatar_path.includes('default-avatar') && !avatarError ? (
              <img
                src={(employee.avatar_path?.startsWith('http') ? employee.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${employee.avatar_path}`)}
                alt="Avatar"
                className="w-20 h-20 rounded-2xl border-3 border-white/30 object-cover shadow-xl"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center border-3 border-white/30 shadow-xl">
                <span className="font-black text-2xl">{employee.first_name?.[0] || '?'}{employee.last_name?.[0] || ''}</span>
              </div>
            )}

            <div className="text-center">
              <h1 className="font-black text-lg leading-tight">{employee.first_name} {employee.last_name}</h1>
              <p className="text-white/80 text-sm font-medium mt-0.5">{employee.job_title}</p>
            </div>
          </div>

          {activeTab === 'schedule' && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white/20 mt-4">
              <button onClick={prevPeriod} aria-label="Previous" className="p-2 hover:bg-white/20 rounded-full transition-colors cursor-pointer">
                <ChevronLeft size={20} />
              </button>
              <div className="text-center">
                <span className="block text-xs text-white/80 font-medium mb-0.5 uppercase tracking-wider">{c.currentMonth}</span>
                <span className="font-bold text-sm">{formatPeriodRange()}</span>
              </div>
              <button onClick={nextPeriod} aria-label="Next" className="p-2 hover:bg-white/20 rounded-full transition-colors cursor-pointer">
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        <div className="p-4 max-w-md mx-auto space-y-4 pb-32">
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="truncate">{c.gdprBannerTitle}</span>
                  <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold whitespace-nowrap shrink-0">
                    RGPD
                  </span>
                </p>
                <p className="text-[11px] text-slate-500 truncate">{c.gdprBannerSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGdprModal(true)}
              className="shrink-0 h-8 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer active:scale-95 whitespace-nowrap"
            >
              {c.details}
            </button>
          </div>

          {leaves.filter(l => (l.status === 'APPROVED' || l.status === 'REJECTED') && !dismissedNotifs.includes(l.id)).map(l => (
            <div
              key={l.id}
              className={`p-4 rounded-2xl shadow-lg border relative flex items-start justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
                l.status === 'APPROVED'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className={`p-2 rounded-2xl mt-0.5 shrink-0 ${l.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {l.status === 'APPROVED' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/5 whitespace-nowrap shrink-0">
                      {l.leave_type === 'SHIFT_CHANGE' ? c.typeShiftChange : c.typeLeaveReq}
                    </span>
                    <span className={`text-[11px] font-black uppercase whitespace-nowrap shrink-0 ${l.status === 'APPROVED' ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {l.status === 'APPROVED' ? c.statusApprovedFem : c.statusRejectedFem}
                    </span>
                  </div>
                  <p className="text-xs font-bold mt-1 leading-snug">
                    {l.status === 'APPROVED'
                      ? (l.leave_type === 'SHIFT_CHANGE'
                          ? c.notifShiftMoved(new Date(l.end_date).toLocaleDateString(c.locale, { weekday: 'long', day: 'numeric', month: 'long' }))
                          : `${c.typeLeaveReq} (${new Date(l.start_date).toLocaleDateString(c.locale)}) — ${c.statusApprovedFem}.`)
                      : c.statusRejectedDesc}
                  </p>
                  {l.reason && (
                    <p className="text-[11px] text-slate-500 italic mt-0.5">{l.reason}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => dismissNotif(l.id)}
                aria-label={c.closeNotif}
                className="p-1 hover:bg-black/10 rounded-full transition-colors text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer"
                title={c.closeNotif}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          {activeTab === 'schedule' ? (
            <>
              <div className="flex items-center justify-between mb-2 px-1 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CalendarDays size={18} className="text-[var(--tc)] shrink-0" />
                  <h2 className="font-bold text-slate-700 truncate">{c.mySchedule}</h2>
                </div>

                <div className="flex bg-slate-200/60 p-1 rounded-full border border-slate-200/50 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('calendar');
                      localStorage.setItem('emp_schedule_view', 'calendar');
                    }}
                    className={`px-3 py-1 text-[11px] font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                      viewMode === 'calendar'
                        ? 'bg-white shadow-xs text-slate-900'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Calendar size={12} />
                    <span>{c.viewCalendar}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('list');
                      localStorage.setItem('emp_schedule_view', 'list');
                    }}
                    className={`px-3 py-1 text-[11px] font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                      viewMode === 'list'
                        ? 'bg-white shadow-xs text-slate-900'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Clock size={12} />
                    <span>{c.viewList}</span>
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <Loader2 className="animate-spin mb-2" size={32} />
                  <p className="text-sm">{c.loadingSchedule}</p>
                </div>
              ) : error ? (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-center text-sm">
                  {error}
                </div>
              ) : viewMode === 'list' ? (
                <div className="space-y-2.5">
                  {(() => {
                    const monthDaysWithItems = calendarDays
                      .filter(day => day.getMonth() === currentDate.getMonth())
                      .filter(day => {
                        const shift = getShiftForDate(day);
                        const dayStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
                        return !!shift || workedDays.includes(dayStr);
                      });

                    if (monthDaysWithItems.length === 0) {
                      return (
                        <div className="bg-white rounded-2xl p-8 text-center text-slate-400 border border-slate-100">
                          <CalendarDays size={32} className="mx-auto mb-2 opacity-50" />
                          <p className="font-bold text-sm">{c.noItemsMonth}</p>
                        </div>
                      );
                    }

                    return monthDaysWithItems.map((day, idx) => {
                      const dayStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
                      const shift = getShiftForDate(day);
                      const isWorkedQR = workedDays.includes(dayStr);
                      const isToday = new Date().toDateString() === day.toDateString();
                      const dayName = day.toLocaleDateString(c.locale, { weekday: 'long' });
                      const dayNum = day.getDate();
                      const monthName = day.toLocaleDateString(c.locale, { month: 'short' });

                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            if (shift) {
                              setSelectedShift({ ...shift, dayName, dayNum, monthName, isWorkedQR });
                            } else if (isWorkedQR) {
                              setSelectedShift({
                                id: 'qr-' + dayStr,
                                dayName,
                                dayNum,
                                monthName,
                                start_time: c.confirmedQr,
                                end_time: 'QR',
                                shift_type: 'DAY',
                                notes: c.workedViaQrNote,
                                isWorkedQR: true
                              });
                            }
                          }}
                          className={`bg-white rounded-2xl p-4 shadow-xs border transition-all cursor-pointer flex items-center justify-between gap-2 active:scale-[0.99] ${
                            isToday
                              ? 'border-emerald-500 shadow-[0_4px_20px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500'
                              : 'border-slate-100 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[10px] font-black uppercase text-emerald-700 leading-none">{dayName.slice(0, 3)}</span>
                              <span className="text-base font-black text-emerald-950 leading-tight tabular-nums">{dayNum}</span>
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-slate-800 capitalize truncate">{dayName}</span>
                                {isToday && (
                                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 whitespace-nowrap shrink-0">{c.todayBadge}</span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 font-medium mt-0.5 tabular-nums">
                                {shift ? `${shift.start_time?.slice(0, 5)} - ${shift.end_time?.slice(0, 5)}` : c.punchedQrLabel}
                                {shift?.shift_type === 'NIGHT' && c.nightSuffix}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            {isWorkedQR ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0">
                                <CheckCircle2 size={12} /> {c.punchedBadge}
                              </span>
                            ) : (
                              <span className="inline-flex text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 whitespace-nowrap shrink-0">
                                {c.scheduledBadge}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <div className="grid grid-cols-7 mb-2 text-center">
                    {c.weekdays.map((d, i) => (
                      <div key={i} className="text-[10px] font-bold text-slate-400">{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5">
                    {calendarDays.map((day, idx) => {
                      const dayStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
                      const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                      const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                      const shift = getShiftForDate(day);
                      const isWorkedQR = workedDays.includes(dayStr);
                      const hasShiftOrWorked = !!shift || isWorkedQR;
                      const isToday = new Date().toDateString() === day.toDateString();

                      return (
                        <div
                          key={idx}
                          onClick={async () => {
                            if (!shift && !isWorkedQR) return;
                            const dayName = day.toLocaleDateString(c.locale, { weekday: 'long' });
                            const dayNum = day.getDate();
                            const monthName = day.toLocaleDateString(c.locale, { month: 'short' });
                            if (shift) {
                              setSelectedShift({ ...shift, dayName, dayNum, monthName, isWorkedQR });
                              if (!shift.seen_at) {
                                try {
                                  const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
                                  await fetch(`${baseUrl}/api/employee/shifts/${shift.id}/seen`, {
                                    method: 'PUT',
                                    headers: { 'Authorization': `Bearer ${localStorage.getItem('employee_token')}` }
                                  });
                                  setShifts(prev => prev.map(s => s.id === shift.id ? { ...s, seen_at: new Date().toISOString() } : s));
                                } catch (e) {}
                              }
                            } else if (isWorkedQR) {
                              setSelectedShift({
                                id: 'qr-' + dayStr,
                                dayName,
                                dayNum,
                                monthName,
                                start_time: c.confirmedQr,
                                end_time: 'QR',
                                shift_type: 'DAY',
                                notes: c.workedViaQrNote,
                                isWorkedQR: true
                              });
                            }
                          }}
                          className={`
                            aspect-square flex flex-col items-center justify-center rounded-xl relative transition-all
                            ${!isCurrentMonth ? 'opacity-30' : ''}
                            ${hasShiftOrWorked
                              ? 'bg-[#dcfce7] border border-[#86efac] text-emerald-950 font-bold shadow-sm'
                              : (isWeekend ? 'bg-orange-50/50 text-slate-500' : 'bg-slate-50 text-slate-700')}
                            ${isToday ? 'ring-2 ring-emerald-600 ring-offset-1 font-black' : ''}
                            ${hasShiftOrWorked ? 'cursor-pointer hover:bg-[#bbf7d0] active:scale-95' : ''}
                          `}
                        >
                          <span className={`text-sm tabular-nums ${hasShiftOrWorked ? 'font-black' : 'font-bold'} ${isToday ? 'text-emerald-700 underline' : ''}`}>
                            {day.getDate()}
                          </span>

                          {isWorkedQR && (
                            <div className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-emerald-600" title={c.punchedQrLabel}></div>
                          )}

                          {shift && !shift.seen_at && (
                            <div className="absolute top-1 right-1 w-2 h-2 bg-emerald-600 rounded-full animate-pulse" title={c.newDotTitle}></div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-md bg-[#dcfce7] border border-[#86efac]"></span>
                      <span className="font-bold text-emerald-800">{c.legendWorked}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-md bg-slate-50 border border-slate-200"></span>
                      <span>{c.legendOff}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : activeTab === 'qr' ? (
            <div className="flex flex-col items-center justify-center py-4">
              <div className="bg-white p-5 rounded-2xl shadow-xl border border-slate-100 mb-6 flex flex-col items-center w-full max-w-[340px]">
                <div className="p-3 rounded-2xl border mb-6 bg-[var(--tc-50)] border-[var(--tc-100)] relative flex items-center justify-center">
                  <QRCodeSVG
                    value={`QRP-EMP-${employee.tenant_id}-${employee.id}`}
                    size={260}
                    level="H"
                    includeMargin={true}
                    fgColor={tc}
                    imageSettings={
                      employee.tenant_logo
                        ? {
                            src: (employee.tenant_logo?.startsWith('http') ? employee.tenant_logo : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${employee.tenant_logo}`),
                            height: 48,
                            width: 48,
                            excavate: true,
                          }
                        : undefined
                    }
                  />
                  {employee.tenant_logo && (
                    <div
                      className="absolute z-10 w-9 h-9 rounded-full p-1 shadow-md border-2 border-white flex items-center justify-center pointer-events-none overflow-hidden"
                      style={{ backgroundColor: tc && tc !== '#ffffff' && tc !== '#000000' ? tc : '#0f172a' }}
                    >
                      <img
                        src={employee.tenant_logo.startsWith('http') ? employee.tenant_logo : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${employee.tenant_logo}`}
                        alt="Logo"
                        className="w-full h-full object-contain filter drop-shadow-xs"
                      />
                    </div>
                  )}
                </div>
                <h2 className="text-xl font-black text-slate-800 text-center uppercase tracking-tight">{c.digitalBadgeTitle}</h2>
                <p className="text-sm text-slate-500 text-center mt-2 max-w-[220px] leading-relaxed">
                  {c.digitalBadgeSub}
                </p>
              </div>
            </div>
          ) : activeTab === 'profile' ? (
            <div className="flex flex-col items-center gap-5">
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 w-full max-w-[320px] p-4 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <Globe size={14} className="text-slate-400" />
                  {c.languagePrefLbl}
                </span>
                <LanguageToggle />
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-full max-w-[320px]">
                {employee.avatar_path && !employee.avatar_path.includes('default-avatar') && !avatarError ? (
                  <img
                    src={(employee.avatar_path?.startsWith('http') ? employee.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${employee.avatar_path}`)}
                    alt=""
                    className="w-full aspect-[3/4] object-cover"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <div className="w-full aspect-[3/4] bg-slate-100 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-slate-200 flex items-center justify-center text-3xl font-black text-slate-600 shadow-xs">
                      {employee.first_name?.[0] || '?'}{employee.last_name?.[0] || ''}
                    </div>
                  </div>
                )}
                <div className="p-4 text-center">
                  <h2 className="font-black text-lg text-slate-800">{employee.first_name} {employee.last_name}</h2>
                  <p className="text-sm text-slate-500 font-medium">{employee.job_title || c.empRoleFallback}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 w-full max-w-[320px] divide-y divide-slate-100">
                {employee.employee_code && (
                  <div className="flex items-center gap-3 px-4 py-3">
                    <Hash size={16} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.empCodeLbl}</p>
                      <p className="text-sm font-bold text-slate-700">{employee.employee_code}</p>
                    </div>
                  </div>
                )}
                {employee.phone && (
                  <div className="flex items-center gap-3 px-4 py-3">
                    <Phone size={16} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.phoneLbl}</p>
                      <p className="text-sm font-bold text-slate-700">{employee.phone}</p>
                    </div>
                  </div>
                )}
                {employee.email && (
                  <div className="flex items-center gap-3 px-4 py-3">
                    <Mail size={16} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.emailLbl}</p>
                      <p className="text-sm font-bold text-slate-700 truncate">{employee.email}</p>
                    </div>
                  </div>
                )}
                {employee.cnp && (
                  <div className="flex items-center gap-3 px-4 py-3">
                    <User size={16} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.idLbl}</p>
                      <p className="text-sm font-bold text-slate-700">{employee.cnp}</p>
                    </div>
                  </div>
                )}
                {employee.address && (
                  <div className="flex items-center gap-3 px-4 py-3">
                    <MapPinned size={16} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.addressLbl}</p>
                      <p className="text-sm font-bold text-slate-700">{employee.address}</p>
                    </div>
                  </div>
                )}
                {employee.birth_date && (
                  <div className="flex items-center gap-3 px-4 py-3">
                    <Calendar size={16} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.birthDateLbl}</p>
                      <p className="text-sm font-bold text-slate-700 tabular-nums">
                        {new Date(employee.birth_date).toLocaleDateString(c.locale)}
                        {calculateAge(employee.birth_date) !== null && (
                          <span className="text-xs text-slate-400 font-semibold ml-1.5">({c.yearsOld(calculateAge(employee.birth_date))})</span>
                        )}
                      </p>
                    </div>
                  </div>
                )}
                {employee.contract_start_date && (
                  <div className="flex items-center gap-3 px-4 py-3">
                    <Briefcase size={16} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.hiredSinceLbl}</p>
                      <p className="text-sm font-bold text-slate-700 tabular-nums">{new Date(employee.contract_start_date).toLocaleDateString(c.locale)}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 w-full max-w-[320px] p-4 text-center">
                <button
                  type="button"
                  onClick={() => setShowGdprModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors border border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck size={16} className="text-emerald-600" />
                  <span>{c.gdprProfileBtn}</span>
                </button>
                <p className="text-[11px] text-slate-400 mt-2 font-medium">
                  {c.gdprProfileFoot}
                </p>
              </div>
            </div>
          ) : activeTab === 'leaves' ? (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-5">
                <h3 className="font-black text-base text-slate-800 mb-4 flex items-center gap-2"><FileText size={18} /> {c.newRequestTitle}</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">{c.requestTypeLbl}</label>
                    <div className="flex gap-2">
                      {[{ v: 'CO', l: c.leaveCo }, { v: 'CM', l: c.leaveCm }, { v: 'ABSENT', l: c.leaveAbsent }].map(item => (
                        <button
                          key={item.v}
                          type="button"
                          onClick={() => setLeaveForm({ ...leaveForm, leave_type: item.v })}
                          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition-all border whitespace-nowrap shrink-0 cursor-pointer ${
                            leaveForm.leave_type === item.v
                              ? 'text-white border-transparent shadow-md'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                          style={leaveForm.leave_type === item.v ? { backgroundColor: tc } : {}}
                        >
                          {item.l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">{c.fromLbl}</label>
                      <input type="date" value={leaveForm.start_date} onChange={e => setLeaveForm({ ...leaveForm, start_date: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border-0 rounded-full text-base sm:text-sm font-medium text-slate-700 outline-none" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">{c.toLbl}</label>
                      <input type="date" value={leaveForm.end_date} onChange={e => setLeaveForm({ ...leaveForm, end_date: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border-0 rounded-full text-base sm:text-sm font-medium text-slate-700 outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">{c.reasonLbl}</label>
                    <textarea rows="2" value={leaveForm.reason} onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })} placeholder={c.reasonPh} className="w-full px-3 py-2 bg-slate-50 border-0 rounded-2xl text-base sm:text-sm font-medium text-slate-700 outline-none resize-none" />
                  </div>
                  {leaveSuccess && <p className="text-xs text-green-600 font-bold">{leaveSuccess}</p>}
                  <button
                    disabled={leaveSubmitting || !leaveForm.start_date}
                    onClick={async () => {
                      setLeaveSubmitting(true);
                      setLeaveSuccess(null);
                      try {
                        const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
                        const res = await fetch(`${baseUrl}/api/employee/leaves`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('employee_token')}` },
                          body: JSON.stringify(leaveForm)
                        });
                        if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
                        setLeaveSuccess(c.leaveSentOk);
                        setLeaveForm({ leave_type: 'CO', start_date: '', end_date: '', reason: '' });
                        const lRes = await fetch(`${baseUrl}/api/employee/leaves`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('employee_token')}` } });
                        if (lRes.ok) setLeaves(await lRes.json());
                      } catch (e) { setError(e.message); }
                      setLeaveSubmitting(false);
                    }}
                    className="w-full py-3 rounded-full text-white font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
                    style={{ backgroundColor: tc }}
                  >
                    <Send size={16} />
                    <span>{leaveSubmitting ? c.sending : c.sendRequestBtn}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-black text-sm text-slate-500 uppercase tracking-wider px-1">{c.myRequestsTitle}</h3>
                {leaves.length === 0 ? (
                  <div className="bg-white rounded-2xl p-6 text-center text-slate-400 text-sm border border-slate-100">{c.noLeaves}</div>
                ) : (
                  leaves.map(l => (
                    <div key={l.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                      <div className="flex items-center justify-between mb-2 gap-2">
                        <span className="font-bold text-sm text-slate-700 truncate">
                          {l.leave_type === 'CO' ? c.leaveCo : l.leave_type === 'CM' ? c.leaveCm : l.leave_type === 'SHIFT_CHANGE' ? c.typeShiftChange : c.leaveAbsent}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                          l.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                          l.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {l.status === 'APPROVED' ? <><CheckCircle2 size={10} /> {c.approvedTag}</> :
                           l.status === 'REJECTED' ? <><XCircle size={10} /> {c.rejectedTag}</> :
                           <><Clock3 size={10} /> {c.pendingTag}</>}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {new Date(l.start_date).toLocaleDateString(c.locale)} {l.end_date && l.end_date !== l.start_date ? `— ${new Date(l.end_date).toLocaleDateString(c.locale)}` : ''}
                      </p>
                      {l.reason && <p className="text-xs text-slate-400 mt-1 italic">{l.reason}</p>}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div
        className="flex-none border-t border-transparent px-6 py-3 flex justify-around items-center z-50 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.15)] text-white"
        style={{ backgroundColor: 'var(--tc)' }}
      >
        <button
          onClick={() => setActiveTab('schedule')}
          className={`flex flex-col items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'schedule' ? 'text-white' : 'text-white/60 hover:text-white/80'}`}
        >
          <CalendarDays size={24} className={activeTab === 'schedule' ? 'drop-shadow-md' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{c.navSchedule}</span>
        </button>
        <button
          onClick={() => setActiveTab('qr')}
          className={`flex flex-col items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'qr' ? 'text-white' : 'text-white/60 hover:text-white/80'}`}
        >
          <QrCode size={24} className={activeTab === 'qr' ? 'drop-shadow-md' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{c.navBadge}</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'profile' ? 'text-white' : 'text-white/60 hover:text-white/80'}`}
        >
          <User size={24} className={activeTab === 'profile' ? 'drop-shadow-md' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{c.navProfile}</span>
        </button>
        <button
          onClick={async () => {
            setActiveTab('leaves');
            try {
              const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
              const res = await fetch(`${baseUrl}/api/employee/leaves`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('employee_token')}` } });
              if (res.ok) setLeaves(await res.json());
            } catch (e) {}
          }}
          className={`flex flex-col items-center gap-1 transition-colors relative cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'leaves' ? 'text-white' : 'text-white/60 hover:text-white/80'}`}
        >
          {leaves.some(l => (l.status === 'APPROVED' || l.status === 'REJECTED') && !dismissedNotifs.includes(l.id)) && (
            <span className="absolute top-0 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
          )}
          <FileText size={24} className={activeTab === 'leaves' ? 'drop-shadow-md' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{c.navLeaves}</span>
        </button>
      </div>

      {unreadLeaves.length > 0 && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[200] flex items-center justify-center p-4 animate-in fade-in duration-300 overscroll-contain">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-slate-100 text-center space-y-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-inner ${
              unreadLeaves[0].status === 'APPROVED' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
            }`}>
              {unreadLeaves[0].status === 'APPROVED' ? <CheckCircle2 size={36} /> : <XCircle size={36} />}
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 whitespace-nowrap shrink-0">
                {unreadLeaves[0].leave_type === 'SHIFT_CHANGE' ? c.typeShiftChange : c.typeLeaveReq}
              </span>
              <h3 className="text-lg font-black text-slate-900 pt-1">
                {unreadLeaves[0].status === 'APPROVED' ? c.urgentModalTitleApproved : c.urgentModalTitleRejected}
              </h3>

              {unreadLeaves[0].status === 'APPROVED' && unreadLeaves[0].leave_type === 'SHIFT_CHANGE' && unreadLeaves[0].end_date ? (
                <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 text-emerald-900 text-xs text-left space-y-1">
                  <p className="font-medium text-slate-600">{c.newShiftDateText}</p>
                  <p className="text-base font-black text-emerald-700 capitalize flex items-center gap-1.5">
                    <Calendar size={16} className="shrink-0" />
                    <span>{new Date(unreadLeaves[0].end_date).toLocaleDateString(c.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  {unreadLeaves[0].status === 'APPROVED' ? c.approvedScheduleText : c.rejectedScheduleText}
                </p>
              )}

              {unreadLeaves[0].reason && (
                <p className="text-[11px] text-slate-400 italic bg-slate-50 p-2 rounded-xl">
                  “{unreadLeaves[0].reason}”
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissNotif(unreadLeaves[0].id)}
              className="ui-btn-primary w-full py-3.5 font-black text-sm transition-all active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {c.understoodThanks}
            </button>
          </div>
        </div>
      )}

      {selectedShift && (
        <div className="ui-sheet-backdrop z-[100] flex items-end justify-center overscroll-contain" onClick={() => { setSelectedShift(null); setShiftChangeReason(''); setShiftChangeSuccess(null); }}>
          <div className="bg-white w-full max-w-md rounded-t-3xl p-6 pb-10 space-y-5 animate-slide-up max-h-[90dvh] overflow-y-auto overscroll-contain" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-slate-800">{c.shiftDetailsTitle}</h3>
              <button
                type="button"
                aria-label={t('close')}
                onClick={() => { setSelectedShift(null); setShiftChangeReason(''); setShiftChangeSuccess(null); }}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                <Calendar size={18} className="ui-accent-text shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.dateFieldLbl}</p>
                  <p className="text-sm font-bold text-slate-700 capitalize">
                    {selectedShift.dayName} {selectedShift.dayNum} {selectedShift.monthName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                <Clock size={18} style={{ color: tc }} />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.scheduleFieldLbl}</p>
                  <p className="text-sm font-bold text-slate-700 tabular-nums">
                    {selectedShift.start_time?.slice(0, 5)} - {selectedShift.end_time?.slice(0, 5)}
                    <span className="ml-2 text-xs text-slate-500">({selectedShift.shift_type === 'NIGHT' ? c.shiftNight : c.shiftDay})</span>
                  </p>
                </div>
              </div>
              {selectedShift.location_name && (
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                  <MapPin size={18} style={{ color: tc }} />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.locationFieldLbl}</p>
                    <p className="text-sm font-bold text-slate-700">{selectedShift.location_name}</p>
                  </div>
                </div>
              )}
              {selectedShift.notes && (
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                  <FileText size={18} style={{ color: tc }} />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{c.notesFieldLbl}</p>
                    <p className="text-sm font-bold text-slate-700">{selectedShift.notes}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="font-bold text-sm text-slate-600 flex items-center gap-2"><Edit3 size={14} /> {c.requestChangeTitle}</h4>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500 ml-1">{c.desiredDateOpt}</label>
                <input
                  type="date"
                  value={shiftChangeDate}
                  onChange={e => setShiftChangeDate(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border-0 rounded-full text-base sm:text-sm font-medium text-slate-700 outline-none"
                />
              </div>

              <textarea
                rows="2"
                value={shiftChangeReason}
                onChange={e => setShiftChangeReason(e.target.value)}
                placeholder={c.changeReasonPh}
                className="w-full px-3 py-2 bg-slate-50 border-0 rounded-2xl text-base sm:text-sm font-medium text-slate-700 outline-none resize-none"
              />
              {shiftChangeSuccess && (
                <p className="text-xs text-green-600 font-bold bg-green-50 px-3 py-2 rounded-2xl flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="shrink-0" />
                  <span>{shiftChangeSuccess}</span>
                </p>
              )}
              {shiftChangeError && (
                <p className="text-xs text-red-600 font-bold bg-red-50 px-3 py-2 rounded-2xl flex items-center gap-1.5">
                  <XCircle size={14} className="shrink-0" />
                  <span>{shiftChangeError}</span>
                </p>
              )}
              <button
                disabled={shiftChangeSubmitting || (!shiftChangeReason.trim() && !shiftChangeDate)}
                onClick={async () => {
                  setShiftChangeSubmitting(true);
                  setShiftChangeError(null);
                  setShiftChangeSuccess(null);
                  try {
                    const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
                    const res = await fetch(`${baseUrl}/api/employee/shift-change-request`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('employee_token')}` },
                      body: JSON.stringify({ shift_id: selectedShift.id, reason: shiftChangeReason || c.changeFallbackReason, new_date: shiftChangeDate })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || c.unknownErr);
                    setShiftChangeSuccess(c.changeSentOk);
                    setShiftChangeReason('');
                    setShiftChangeDate('');
                  } catch (e) { setShiftChangeError(e.message); }
                  setShiftChangeSubmitting(false);
                }}
                className="w-full py-3 rounded-full text-white font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
                style={{ backgroundColor: tc }}
              >
                <Send size={16} />
                <span>{shiftChangeSubmitting ? c.sending : c.submitChangeBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showGdprModal && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setShowGdprModal(false); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] overscroll-contain">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {c.gdprModalTitle}
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">
                    {c.gdprModalSub}
                  </p>
                </div>
              </div>
              <button
                aria-label={t('close')}
                onClick={() => setShowGdprModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors rounded-full hover:bg-slate-200 p-1.5 cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto text-xs sm:text-sm text-slate-600 space-y-4 leading-relaxed text-left">
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  {c.gdprS1T}
                </h4>
                <p>
                  {c.gdprS1B} <strong>{employee?.tenant_nume || c.companyFallback}</strong>{c.gdprS1E}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  {c.gdprS2T}
                </h4>
                <p className="mb-2">
                  &bull; <strong>{c.gdprS2P1L}</strong> {c.gdprS2P1B}
                </p>
                <p>
                  &bull; <strong>{c.gdprS2P2L}</strong> {c.gdprS2P2B}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  {c.gdprS3T}
                </h4>
                <p>{c.gdprS3B}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  {c.gdprS4T}
                </h4>
                <p>{c.gdprS4B}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  {c.gdprS5T}
                </h4>
                <p>{c.gdprS5B}</p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGdprModal(false)}
                className="px-6 h-10 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                {c.understoodBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
