import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Calendar, Clock, Users, Plus, ChevronLeft, ChevronRight, Trash2,
  Info, MapPin, Edit2, Sun, Moon, Eye, EyeOff, Search, X,
  Maximize2, Minimize2
} from 'lucide-react';
import CreateShiftModal from '../../../components/CreateShiftModal';
import ConfirmModal from '../../../components/ConfirmModal';
import DailyShiftPlanner from './DailyShiftPlanner';
import ShiftsTable from './ShiftsTable';
import EmployeeProfile from '../../../components/EmployeeProfile';
import { useTranslation } from '../../../utils/i18n.jsx';

const SHIFTS_MOD_COPY = {
  fr: {
    locale: 'fr-BE',
    weekdays: ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'],
    punchedInTitle: (t) => `Entrée pointée à ${t}`,
    presentLabel: (t) => `Présent (${t})`,
    punchedOutTitle: (t) => `Sortie pointée à ${t}`,
    endedLabel: (t) => `Poste terminé (${t})`,
    scheduled: 'Planifié',
    seenTitle: 'L’employé a consulté et confirmé cet horaire',
    seenLabel: 'Confirmé',
    unseenTitle: 'Horaire envoyé, non encore consulté dans l’application',
    unseenLabel: 'Non lu',
    empFallback: 'Employé',
    clickForProfileTitle: (n, role) => `${n} (${role}) - Cliquer pour voir le profil`,
    moreEmpTitle: (n) => `${n} autres employés affectés à ce poste`,
    empSingular: 'Employé',
    empPlural: 'Employés',
    calendarTitle: 'Calendrier des postes',
    searchEmpPh: 'Rechercher un employé...',
    exitFullscreen: 'Quitter le plein écran',
    fullscreen: 'Plein écran',
    periodDay: 'Jour',
    periodWeek: 'Semaine',
    periodMonth: 'Mois',
    todayTitle: 'Aller à la date du jour',
    todayBtn: 'Aujourd’hui',
    prevPeriodTitle: 'Période précédente',
    nextPeriodTitle: 'Période suivante',
    newShiftBtn: 'Nouveau poste',
    totalShiftsLbl: 'Total postes :',
    scheduledStaffLbl: 'Employés planifiés :',
    ofDivider: 'sur',
    filterPrefix: 'Filtre :',
    dayBadge: 'Jour',
    nightBadge: 'Nuit',
    clickDetailsHint: 'Cliquez sur un poste pour les détails',
    updatingShifts: 'Actualisation des postes...',
    dayViewSub: 'Vue journalière des postes et du personnel planifié',
    statShifts: 'Postes',
    statStaff: 'Employés',
    statTotalHrs: 'Total heures',
    addShiftBtn: 'Ajouter un poste',
    hourlyCoverageTitle: 'Couverture horaire du personnel (06:00 - 23:00)',
    hourlyCoverageSub: 'Nombre d’employés travaillant simultanément',
    autoCloseLabel: 'Clôture auto',
    autoCloseTitle: 'Le poste est clôturé automatiquement à la fin de l’horaire',
    fullDetailsBtn: 'Détails complets',
    addEmployeeBtn: 'Ajouter un employé',
    empProfileLinkTitle: (n) => `Voir le profil de ${n}`,
    editBtnTitle: 'Modifier',
    delBtnTitle: 'Supprimer',
    emptyDayTitle: 'Aucun poste planifié pour cette journée',
    emptyDayDesc: 'La journée est marquée comme repos. Vous pouvez planifier un poste ci-dessous.',
    scheduleShiftBtn: 'Planifier un poste',
    loadingShifts: 'Chargement des postes...',
    hourCol: 'Heure',
    openDayViewTitle: (d) => `Afficher la vue journalière pour ${d}`,
    offLabel: 'Repos',
    shiftCardTitle: (s, e, count) => `Poste : ${s} - ${e} (${count} pers.)\nCliquer pour voir les détails`,
    addShiftSlotTitle: (day, hr) => `Ajouter un poste le ${day} à ${hr}`,
    addShiftDayTitle: (day) => `Ajouter un poste le ${day}`,
    moreShiftsCount: (n) => `+${n} autres postes`,
    assignedCountTag: (n) => `${n} employés affectés`,
    shiftsSameDayLbl: 'Postes ce jour-là :',
    searchModalPh: 'Rechercher dans ce poste...',
    noRole: 'Sans fonction',
    changeReqBadge: 'Demande chang.',
    editEmpShiftTitle: 'Modifier l’horaire de cet employé',
    removeEmpShiftTitle: 'Retirer cet employé du poste',
    showingAssignedCount: (n) => `Affichage de ${n} employés affectés à cet horaire`,
    closeBtn: 'Fermer',
    deleteTitle: 'Supprimer le poste',
    deleteMsg: 'Voulez-vous vraiment supprimer ce poste ? Cette action est irréversible.'
  },
  nl: {
    locale: 'nl-BE',
    weekdays: ['MA', 'DI', 'WO', 'DO', 'VR', 'ZA', 'ZO'],
    punchedInTitle: (t) => `Ingeklokt om ${t}`,
    presentLabel: (t) => `Aanwezig (${t})`,
    punchedOutTitle: (t) => `Uitgeklokt om ${t}`,
    endedLabel: (t) => `Dienst voltooid (${t})`,
    scheduled: 'Gepland',
    seenTitle: 'Werknemer heeft dit rooster bekeken en bevestigd',
    seenLabel: 'Bevestigd',
    unseenTitle: 'Rooster verstuurd, nog niet gelezen in de app',
    unseenLabel: 'Ongelezen',
    empFallback: 'Werknemer',
    clickForProfileTitle: (n, role) => `${n} (${role}) - Klik voor profiel`,
    moreEmpTitle: (n) => `${n} extra medewerkers op deze dienst`,
    empSingular: 'Werknemer',
    empPlural: 'Werknemers',
    calendarTitle: 'Dienstenkalender',
    searchEmpPh: 'Zoek medewerker...',
    exitFullscreen: 'Volledig scherm verlaten',
    fullscreen: 'Volledig scherm',
    periodDay: 'Dag',
    periodWeek: 'Week',
    periodMonth: 'Maand',
    todayTitle: 'Ga naar vandaag',
    todayBtn: 'Vandaag',
    prevPeriodTitle: 'Vorige periode',
    nextPeriodTitle: 'Volgende periode',
    newShiftBtn: 'Nieuwe dienst',
    totalShiftsLbl: 'Totaal diensten:',
    scheduledStaffLbl: 'Ingeplande medewerkers:',
    ofDivider: 'van',
    filterPrefix: 'Filter:',
    dayBadge: 'Dag',
    nightBadge: 'Nacht',
    clickDetailsHint: 'Klik op een dienst voor details',
    updatingShifts: 'Diensten vernieuwen...',
    dayViewSub: 'Dagoverzicht van diensten en ingeplande medewerkers',
    statShifts: 'Diensten',
    statStaff: 'Medewerkers',
    statTotalHrs: 'Totaal uren',
    addShiftBtn: 'Dienst toevoegen',
    hourlyCoverageTitle: 'Bezetting per uur (06:00 - 23:00)',
    hourlyCoverageSub: 'Aantal gelijktijdig werkende medewerkers',
    autoCloseLabel: 'Auto-sluiting',
    autoCloseTitle: 'Dienst wordt automatisch gesloten aan eindtijd',
    fullDetailsBtn: 'Volledige details',
    addEmployeeBtn: 'Werknemer toevoegen',
    empProfileLinkTitle: (n) => `Profiel van ${n} bekijken`,
    editBtnTitle: 'Bewerken',
    delBtnTitle: 'Verwijderen',
    emptyDayTitle: 'Geen diensten gepland voor deze dag',
    emptyDayDesc: 'Deze dag staat op vrij. U kunt hieronder een dienst toevoegen.',
    scheduleShiftBtn: 'Dienst inplannen',
    loadingShifts: 'Diensten laden...',
    hourCol: 'Uur',
    openDayViewTitle: (d) => `Open dagweergave voor ${d}`,
    offLabel: 'Vrij',
    shiftCardTitle: (s, e, count) => `Dienst: ${s} - ${e} (${count} pers.)\nKlik voor alle details`,
    addShiftSlotTitle: (day, hr) => `Dienst toevoegen op ${day} om ${hr}`,
    addShiftDayTitle: (day) => `Dienst toevoegen op ${day}`,
    moreShiftsCount: (n) => `+${n} extra diensten`,
    assignedCountTag: (n) => `${n} medewerkers toegewezen`,
    shiftsSameDayLbl: 'Diensten op deze dag:',
    searchModalPh: 'Zoek binnen deze dienst...',
    noRole: 'Geen functie',
    changeReqBadge: 'Wijzigingsverzoek',
    editEmpShiftTitle: 'Dienst van medewerker bewerken',
    removeEmpShiftTitle: 'Medewerker uit deze dienst verwijderen',
    showingAssignedCount: (n) => `${n} medewerkers toegewezen aan dit tijdvak`,
    closeBtn: 'Sluiten',
    deleteTitle: 'Dienst verwijderen',
    deleteMsg: 'Weet u zeker dat u deze dienst wilt verwijderen? Dit kan niet ongedaan worden gemaakt.'
  },
  en: {
    locale: 'en-GB',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    punchedInTitle: (t) => `Clocked in at ${t}`,
    presentLabel: (t) => `Present (${t})`,
    punchedOutTitle: (t) => `Clocked out at ${t}`,
    endedLabel: (t) => `Shift ended (${t})`,
    scheduled: 'Scheduled',
    seenTitle: 'Employee viewed and acknowledged schedule',
    seenLabel: 'Seen',
    unseenTitle: 'Schedule sent, not yet viewed in app',
    unseenLabel: 'Unread',
    empFallback: 'Employee',
    clickForProfileTitle: (n, role) => `${n} (${role}) - Click for profile`,
    moreEmpTitle: (n) => `${n} more employees assigned to this shift`,
    empSingular: 'Employee',
    empPlural: 'Employees',
    calendarTitle: 'Shift Calendar',
    searchEmpPh: 'Search employee...',
    exitFullscreen: 'Exit fullscreen',
    fullscreen: 'Fullscreen',
    periodDay: 'Day',
    periodWeek: 'Week',
    periodMonth: 'Month',
    todayTitle: 'Go to today',
    todayBtn: 'Today',
    prevPeriodTitle: 'Previous period',
    nextPeriodTitle: 'Next period',
    newShiftBtn: 'New Shift',
    totalShiftsLbl: 'Total shifts:',
    scheduledStaffLbl: 'Scheduled staff:',
    ofDivider: 'of',
    filterPrefix: 'Filter:',
    dayBadge: 'Day',
    nightBadge: 'Night',
    clickDetailsHint: 'Click any shift for details',
    updatingShifts: 'Updating shifts...',
    dayViewSub: 'Daily breakdown of scheduled shifts and staff',
    statShifts: 'Shifts',
    statStaff: 'Employees',
    statTotalHrs: 'Total Hours',
    addShiftBtn: 'Add Shift',
    hourlyCoverageTitle: 'Hourly Staffing Coverage (06:00 - 23:00)',
    hourlyCoverageSub: 'Simultaneous employees on shift',
    autoCloseLabel: 'Auto-close',
    autoCloseTitle: 'Shift automatically closes at scheduled end time',
    fullDetailsBtn: 'Full Details',
    addEmployeeBtn: 'Add Employee',
    empProfileLinkTitle: (n) => `Open profile for ${n}`,
    editBtnTitle: 'Edit',
    delBtnTitle: 'Delete',
    emptyDayTitle: 'No shifts scheduled for this day',
    emptyDayDesc: 'This day is marked as off. Add a shift using the button below.',
    scheduleShiftBtn: 'Schedule Shift',
    loadingShifts: 'Loading shifts...',
    hourCol: 'Hour',
    openDayViewTitle: (d) => `Open day view for ${d}`,
    offLabel: 'Off',
    shiftCardTitle: (s, e, count) => `Shift: ${s} - ${e} (${count} staff)\nClick for details`,
    addShiftSlotTitle: (day, hr) => `Add shift on day ${day} at ${hr}`,
    addShiftDayTitle: (day) => `Add shift on day ${day}`,
    moreShiftsCount: (n) => `+${n} more shifts`,
    assignedCountTag: (n) => `${n} employees assigned`,
    shiftsSameDayLbl: 'Shifts this day:',
    searchModalPh: 'Search inside shift...',
    noRole: 'No role',
    changeReqBadge: 'Change Req.',
    editEmpShiftTitle: 'Edit this employee shift',
    removeEmpShiftTitle: 'Remove employee from shift',
    showingAssignedCount: (n) => `Showing ${n} employees assigned to this shift`,
    closeBtn: 'Close',
    deleteTitle: 'Delete Shift',
    deleteMsg: 'Are you sure you want to delete this shift? This cannot be undone.'
  }
};

export default function ShiftsModule({ tenant, themeColor }) {
  const { language } = useTranslation();
  const c = SHIFTS_MOD_COPY[language] || SHIFTS_MOD_COPY.fr;
  const location = useLocation();

  let viewMode = 'planner';
  if (location.pathname.includes('/calendar')) {
    viewMode = 'calendar';
  } else if (location.pathname.includes('/table')) {
    viewMode = 'table';
  }

  const [calendarPeriod, setCalendarPeriod] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDateForModal, setSelectedDateForModal] = useState(null);
  const [duplicateShiftData, setDuplicateShiftData] = useState(null);
  const [shiftToDelete, setShiftToDelete] = useState(null);
  const [shiftChanges, setShiftChanges] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [pendingChangeRequestForModal, setPendingChangeRequestForModal] = useState(null);
  const [selectedEmployeeForProfile, setSelectedEmployeeForProfile] = useState(null);

  const [selectedShiftDetail, setSelectedShiftDetail] = useState(null);
  const [modalSearch, setModalSearch] = useState('');

  const calculateShiftHours = (start, end) => {
    if (!start || !end) return 8;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    let sMin = sh * 60 + (sm || 0);
    let eMin = eh * 60 + (em || 0);
    if (eMin <= sMin) eMin += 24 * 60;
    return Math.round(((eMin - sMin) / 60) * 10) / 10;
  };

  const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.getFullYear(), d.getMonth(), diff);
  };

  const gridDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    if (calendarPeriod === 'day') {
      const yyyy = currentDate.getFullYear();
      const mm = String(currentDate.getMonth() + 1).padStart(2, '0');
      const dd = String(currentDate.getDate()).padStart(2, '0');
      return [{
        date: new Date(currentDate),
        dateStr: `${yyyy}-${mm}-${dd}`,
        isCurrentMonth: true,
        isToday: new Date().toDateString() === currentDate.toDateString(),
        dayNumber: currentDate.getDate()
      }];
    }

    if (calendarPeriod === 'week') {
      const startOfWeek = getStartOfWeek(currentDate);
      return Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return {
          date: d,
          dateStr: `${yyyy}-${mm}-${dd}`,
          isCurrentMonth: true,
          isToday: new Date().toDateString() === d.toDateString(),
          dayNumber: d.getDate()
        };
      });
    }

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;
    const days = [];

    const prevMonthLastDate = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDate - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      days.push({
        date: d,
        dateStr: `${yyyy}-${mm}-${dd}`,
        isCurrentMonth: false,
        isToday: new Date().toDateString() === d.toDateString(),
        dayNumber: d.getDate()
      });
    }

    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      const d = new Date(year, month, i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      days.push({
        date: d,
        dateStr: `${yyyy}-${mm}-${dd}`,
        isCurrentMonth: true,
        isToday: new Date().toDateString() === d.toDateString(),
        dayNumber: i
      });
    }

    const remainingDays = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remainingDays; i++) {
      const d = new Date(year, month + 1, i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      days.push({
        date: d,
        dateStr: `${yyyy}-${mm}-${dd}`,
        isCurrentMonth: false,
        isToday: new Date().toDateString() === d.toDateString(),
        dayNumber: i
      });
    }

    return days;
  }, [currentDate, calendarPeriod]);

  const monthKey = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;

  const fetchData = async () => {
    setLoading(true);
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const firstDay = new Date(year, month, 1);
      const startOffset = (firstDay.getDay() + 6) % 7;
      const fetchStart = new Date(year, month, 1 - startOffset - 7);
      const lastDay = new Date(year, month + 1, 0);
      const endOffset = 6 - ((lastDay.getDay() + 6) % 7);
      const fetchEnd = new Date(year, month + 1, endOffset + 7);

      const toYMD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const startStr = toYMD(fetchStart);
      const endStr = toYMD(fetchEnd);

      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const [empRes, shiftsRes, leavesRes, timesheetsRes] = await Promise.all([
        fetch(`${baseUrl}/api/tenants/${tenant.id}/employees`),
        fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts?start_date=${startStr}&end_date=${endStr}`),
        fetch(`${baseUrl}/api/tenants/${tenant.id}/leaves`),
        fetch(`${baseUrl}/api/tenants/${tenant.id}/timesheets`)
      ]);

      if (empRes.ok) setEmployees(await empRes.json());
      if (shiftsRes.ok) setShifts(await shiftsRes.json());
      if (timesheetsRes && timesheetsRes.ok) setTimesheets(await timesheetsRes.json());
      if (leavesRes.ok) {
        const leaves = await leavesRes.json();
        setShiftChanges(leaves.filter(l => l.leave_type === 'SHIFT_CHANGE' && l.status === 'PENDING'));
      }
    } catch (err) {
      console.error('Error loading calendar shifts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [monthKey, tenant.id]);

  const nextPeriod = () => {
    const d = new Date(currentDate);
    if (calendarPeriod === 'day') {
      d.setDate(d.getDate() + 1);
    } else if (calendarPeriod === 'week') {
      d.setDate(d.getDate() + 7);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
    setCurrentDate(d);
  };

  const prevPeriod = () => {
    const d = new Date(currentDate);
    if (calendarPeriod === 'day') {
      d.setDate(d.getDate() - 1);
    } else if (calendarPeriod === 'week') {
      d.setDate(d.getDate() - 7);
    } else {
      d.setMonth(d.getMonth() - 1);
    }
    setCurrentDate(d);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const formatPeriodLabel = () => {
    if (calendarPeriod === 'day') {
      const dayName = currentDate.toLocaleDateString(c.locale, { weekday: 'short' });
      const capitalizedDay = dayName.charAt(0).toUpperCase() + dayName.slice(1);
      const dayNum = currentDate.getDate();
      const monthName = currentDate.toLocaleDateString(c.locale, { month: 'short' });
      const year = currentDate.getFullYear();
      return `${capitalizedDay}, ${dayNum} ${monthName} ${year}`;
    }
    if (calendarPeriod === 'week') {
      const start = getStartOfWeek(currentDate);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return `${start.toLocaleDateString(c.locale, { day: '2-digit', month: 'short' })} - ${end.toLocaleDateString(c.locale, { day: '2-digit', month: 'short', year: 'numeric' })}`;
    }
    const label = currentDate.toLocaleDateString(c.locale, { month: 'long', year: 'numeric' });
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  const confirmDeleteShift = async () => {
    if (!shiftToDelete) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/shifts/${shiftToDelete}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setShifts(prev => prev.filter(s => s.id !== shiftToDelete));
        if (selectedShiftDetail) {
          setSelectedShiftDetail(prev => {
            if (!prev) return null;
            const updatedItems = prev.group.items.filter(it => it.shift.id !== shiftToDelete);
            return {
              ...prev,
              group: {
                ...prev.group,
                items: updatedItems
              }
            };
          });
        }
        setShiftToDelete(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openNewShift = (date = null, initialData = null, isEdit = false, pendingChange = null) => {
    setSelectedDateForModal(date);
    setDuplicateShiftData(initialData);
    setIsEditMode(isEdit);
    setPendingChangeRequestForModal(pendingChange);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape' || isModalOpen || shiftToDelete) return;
      if (selectedEmployeeForProfile) {
        setSelectedEmployeeForProfile(null);
      } else if (selectedShiftDetail) {
        setSelectedShiftDetail(null);
        setModalSearch('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, shiftToDelete, selectedEmployeeForProfile, selectedShiftDetail]);

  const employeeMap = useMemo(() => {
    const map = new Map();
    employees.forEach(emp => map.set(emp.id, emp));
    return map;
  }, [employees]);

  const getAvatarSrc = (avatarPath) => {
    if (!avatarPath || avatarPath.includes('default-avatar')) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
    return `${baseUrl.replace(/\/$/, '')}/${avatarPath.replace(/^\//, '')}`;
  };

  const timesheetMap = useMemo(() => {
    const map = new Map();
    timesheets.forEach(ts => {
      if (!ts.employee_id || !ts.timestamp) return;
      const d = new Date(ts.timestamp);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const key = `${ts.employee_id}_${yyyy}-${mm}-${dd}`;
      if (!map.has(key) || ts.action_type === 'IN') {
        map.set(key, ts);
      }
    });
    return map;
  }, [timesheets]);

  const renderAttendanceBadge = (empId, shiftDate, seenAt) => {
    let sDateStr = '';
    if (shiftDate) {
      const d = new Date(shiftDate);
      sDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    const punch = sDateStr ? timesheetMap.get(`${empId}_${sDateStr}`) : null;

    if (punch && punch.action_type === 'IN') {
      const punchTime = new Date(punch.timestamp).toLocaleTimeString(c.locale, { hour: '2-digit', minute: '2-digit' });
      return (
        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums" title={c.punchedInTitle(punchTime)}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {c.presentLabel(punchTime)}
        </span>
      );
    }

    if (punch && punch.action_type === 'OUT') {
      const punchTime = new Date(punch.timestamp).toLocaleTimeString(c.locale, { hour: '2-digit', minute: '2-digit' });
      return (
        <span className="ui-accent-badge text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0 tabular-nums" title={c.punchedOutTitle(punchTime)}>
          {c.endedLabel(punchTime)}
        </span>
      );
    }

    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200/80 dark:border-slate-700 flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--tenant-accent)]" />
          {c.scheduled}
        </span>

        {seenAt ? (
          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0" title={c.seenTitle}>
            <Eye size={10} /> {c.seenLabel}
          </span>
        ) : (
          <span className="text-[10px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0" title={c.unseenTitle}>
            <EyeOff size={10} /> {c.unseenLabel}
          </span>
        )}
      </div>
    );
  };

  const calendarDataByDay = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return gridDays.map(dayItem => {
      const dayShifts = shifts.filter(s => {
        if (!s.date) return false;
        const sDate = new Date(s.date);
        const sStr = `${sDate.getFullYear()}-${String(sDate.getMonth() + 1).padStart(2, '0')}-${String(sDate.getDate()).padStart(2, '0')}`;
        return sStr === dayItem.dateStr;
      });

      const groupsMap = new Map();

      dayShifts.forEach(shift => {
        const emp = employeeMap.get(shift.employee_id) || {
          id: shift.employee_id,
          first_name: shift.employee_name ? shift.employee_name.split(' ')[0] : c.empFallback,
          last_name: shift.employee_name ? shift.employee_name.split(' ').slice(1).join(' ') : '',
          job_title: shift.job_title || '',
          avatar_path: shift.avatar_path || null
        };

        const fullName = `${emp.first_name || ''} ${emp.last_name || ''}`.toLowerCase();
        const jobTitle = (emp.job_title || '').toLowerCase();
        const matchesQuery = !query || fullName.includes(query) || jobTitle.includes(query);

        if (!matchesQuery) return;

        const startTime = (shift.start_time || '00:00').substring(0, 5);
        const endTime = (shift.end_time || '00:00').substring(0, 5);

        const startH = parseInt(startTime.split(':')[0], 10);
        const isNight = startH >= 19 || startH < 6;
        const normalizedShiftType = isNight ? 'NIGHT' : 'DAY';

        const groupKey = `${startTime}-${endTime}`;

        if (!groupsMap.has(groupKey)) {
          const durationHours = calculateShiftHours(startTime, endTime);
          groupsMap.set(groupKey, {
            key: groupKey,
            startTime,
            endTime,
            shiftType: normalizedShiftType,
            durationHours,
            notes: shift.notes || '',
            items: []
          });
        }

        const pendingChange = shiftChanges.find(
          l => l.employee_id === shift.employee_id &&
          new Date(l.start_date).toDateString() === new Date(shift.date).toDateString()
        );

        groupsMap.get(groupKey).items.push({
          shift,
          emp,
          pendingChange
        });
      });

      const groups = Array.from(groupsMap.values()).sort((a, b) => a.startTime.localeCompare(b.startTime));
      const scheduledCount = new Set(dayShifts.map(s => s.employee_id)).size;
      const totalHours = Math.round(groups.reduce((sum, g) => sum + (g.durationHours * g.items.length), 0) * 10) / 10;

      return {
        ...dayItem,
        groups,
        dayShiftsCount: dayShifts.length,
        scheduledCount,
        totalHours
      };
    });
  }, [gridDays, shifts, employeeMap, shiftChanges, searchQuery, c.empFallback]);

  const weekHours = useMemo(() => [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00'
  ], []);

  const renderAvatarStack = (items, size = 'normal') => {
    const totalEmployees = items.length;
    const previewEmployees = items.slice(0, 3);
    const remainingCount = totalEmployees - previewEmployees.length;

    const isSmall = size === 'small';
    const avatarClass = isSmall ? 'w-7 h-7' : 'w-8 h-8';
    const badgeClass = isSmall ? 'w-7 h-7 text-[10px]' : 'w-8 h-8 text-xs';
    const textClass = isSmall ? 'text-[11px]' : 'text-xs';

    return (
      <div className="flex items-center gap-1.5 overflow-hidden py-0.5">
        <div className="flex -space-x-2 shrink-0">
          {previewEmployees.map(({ emp, shift }) => {
            const avatarSrc = getAvatarSrc(emp.avatar_path);
            const initials = ((emp.first_name?.[0] || '') + (emp.last_name?.[0] || '')).toUpperCase() || 'EM';

            return (
              <div
                key={shift.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedEmployeeForProfile(emp.id);
                }}
                className={`${avatarClass} rounded-full border-2 border-white dark:border-slate-800 bg-slate-100 dark:bg-slate-700 overflow-hidden shrink-0 flex items-center justify-center text-[9px] font-black text-slate-700 dark:text-slate-200 shadow-2xs transition-transform hover:scale-125 hover:z-20 cursor-pointer`}
                title={c.clickForProfileTitle(`${emp.first_name} ${emp.last_name}`, emp.job_title || c.empFallback)}
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'inline';
                    }}
                  />
                ) : null}
                <span style={avatarSrc ? { display: 'none' } : {}}>{initials}</span>
              </div>
            );
          })}

          {remainingCount > 0 && (
            <div
              className={`${badgeClass} rounded-full border-2 border-white dark:border-slate-800 ui-accent-badge font-bold shrink-0 flex items-center justify-center shadow-2xs tabular-nums`}
              title={c.moreEmpTitle(remainingCount)}
            >
              +{remainingCount}
            </div>
          )}
        </div>

        <span className={`${textClass} font-bold text-slate-700 dark:text-slate-300 truncate ml-1 tabular-nums`}>
          {totalEmployees} {totalEmployees === 1 ? c.empSingular : c.empPlural}
        </span>
      </div>
    );
  };

  const totalUniqueScheduled = useMemo(() => {
    return new Set(shifts.map(s => s.employee_id)).size;
  }, [shifts]);

  if (viewMode === 'table') {
    return (
      <div className="w-full">
        <ShiftsTable tenant={tenant} themeColor={themeColor} />
      </div>
    );
  }

  if (viewMode === 'planner') {
    return (
      <div className="w-full">
        <DailyShiftPlanner tenant={tenant} themeColor={themeColor} />
      </div>
    );
  }

  return (
    <div className={`space-y-5 w-full ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 overflow-y-auto' : ''}`}>
      <div className="ui-card flex flex-col xl:flex-row justify-between items-start xl:items-center gap-3 p-4 sm:px-6 sm:py-3.5 rounded-2xl">
        <div className="flex items-center gap-3 shrink-0">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="ui-accent-text" size={22} />
            {formatPeriodLabel()}
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full xl:w-auto justify-end">
          <div className="relative w-36 sm:w-44 shrink-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchEmpPh}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 text-base sm:text-xs font-semibold rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label={c.closeBtn}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <button
            onClick={() => setIsFullscreen(prev => !prev)}
            aria-label={isFullscreen ? c.exitFullscreen : c.fullscreen}
            className="p-2 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-2xs shrink-0 cursor-pointer"
            title={isFullscreen ? c.exitFullscreen : c.fullscreen}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700 shadow-inner shrink-0">
            <button
              onClick={() => setCalendarPeriod('day')}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                calendarPeriod === 'day'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {c.periodDay}
            </button>
            <button
              onClick={() => setCalendarPeriod('week')}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                calendarPeriod === 'week'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {c.periodWeek}
            </button>
            <button
              onClick={() => setCalendarPeriod('month')}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                calendarPeriod === 'month'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {c.periodMonth}
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 p-1 shadow-inner shrink-0">
            <button
              onClick={goToToday}
              className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                new Date().toDateString() === currentDate.toDateString()
                  ? 'ui-accent-badge'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
              }`}
              title={c.todayTitle}
            >
              {c.todayBtn}
            </button>
            <button
              onClick={prevPeriod}
              aria-label={c.prevPeriodTitle}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-full transition-colors text-slate-600 dark:text-slate-300 cursor-pointer"
              title={c.prevPeriodTitle}
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-white min-w-[125px] text-center select-none truncate">
              {formatPeriodLabel()}
            </span>
            <button
              onClick={nextPeriod}
              aria-label={c.nextPeriodTitle}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-full transition-colors text-slate-600 dark:text-slate-300 cursor-pointer"
              title={c.nextPeriodTitle}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => openNewShift()}
            className="ui-btn-primary flex items-center justify-center gap-1.5 h-9 px-4 font-bold text-xs shrink-0 whitespace-nowrap cursor-pointer"
          >
            <Plus size={16} /> <span>{c.newShiftBtn}</span>
          </button>
        </div>
      </div>

      <div className="ui-inset-card flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5 font-bold">
            <Clock size={14} className="ui-accent-text" />
            <span>{c.totalShiftsLbl} <strong className="text-slate-900 dark:text-white tabular-nums">{shifts.length}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 font-bold">
            <Users size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span>{c.scheduledStaffLbl} <strong className="text-slate-900 dark:text-white tabular-nums">{totalUniqueScheduled}</strong> {c.ofDivider} {employees.length}</span>
          </div>
          {searchQuery && (
            <div className="ui-accent-badge font-semibold px-2.5 py-0.5 rounded-full">
              {c.filterPrefix} “{searchQuery}”
            </div>
          )}
        </div>
        <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1"><Sun size={12} className="text-amber-500" /> {c.dayBadge}</span>
          <span className="flex items-center gap-1"><Moon size={12} className="text-slate-500 dark:text-slate-300" /> {c.nightBadge}</span>
          <span className="flex items-center gap-1"><Users size={12} className="text-slate-400" /> {c.clickDetailsHint}</span>
        </div>
      </div>

      {calendarPeriod === 'day' ? (
        <div className="space-y-4">
          {loading && (
            <div className="bg-white/70 dark:bg-slate-900/70 p-4 rounded-2xl text-center text-xs font-bold text-slate-500 animate-pulse">
              {c.updatingShifts}
            </div>
          )}

          <div
            className="rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' }}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black capitalize">
                  {currentDate.toLocaleDateString(c.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                {new Date().toDateString() === currentDate.toDateString() && (
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-white text-slate-900 shadow-2xs whitespace-nowrap shrink-0">
                    {c.todayBtn}
                  </span>
                )}
              </div>
              <p className="text-xs opacity-85 font-medium mt-0.5">
                {c.dayViewSub}
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div
                className="px-3 py-1.5 rounded-2xl text-center border"
                style={{
                  backgroundColor: 'color-mix(in oklch, var(--tenant-accent-fg) 10%, transparent)',
                  borderColor: 'color-mix(in oklch, var(--tenant-accent-fg) 18%, transparent)'
                }}
              >
                <div className="text-xs font-black tabular-nums">{calendarDataByDay[0]?.groups.length || 0}</div>
                <div className="text-[10px] uppercase font-bold opacity-80">{c.statShifts}</div>
              </div>
              <div
                className="px-3 py-1.5 rounded-2xl text-center border"
                style={{
                  backgroundColor: 'color-mix(in oklch, var(--tenant-accent-fg) 10%, transparent)',
                  borderColor: 'color-mix(in oklch, var(--tenant-accent-fg) 18%, transparent)'
                }}
              >
                <div className="text-xs font-black tabular-nums">{calendarDataByDay[0]?.scheduledCount || 0}</div>
                <div className="text-[10px] uppercase font-bold opacity-80">{c.statStaff}</div>
              </div>
              <div
                className="px-3 py-1.5 rounded-2xl text-center border"
                style={{
                  backgroundColor: 'color-mix(in oklch, var(--tenant-accent-fg) 10%, transparent)',
                  borderColor: 'color-mix(in oklch, var(--tenant-accent-fg) 18%, transparent)'
                }}
              >
                <div className="text-xs font-black tabular-nums">{calendarDataByDay[0]?.totalHours || 0}h</div>
                <div className="text-[10px] uppercase font-bold opacity-80">{c.statTotalHrs}</div>
              </div>
              <button
                onClick={() => openNewShift(currentDate)}
                className="px-3.5 py-1.5 rounded-full bg-white text-slate-900 font-bold text-xs hover:bg-white/90 transition-all shadow-sm flex items-center gap-1.5 ml-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus size={15} /> <span>{c.addShiftBtn}</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock size={14} className="ui-accent-text" />
                {c.hourlyCoverageTitle}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {c.hourlyCoverageSub}
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-9 lg:grid-cols-18 gap-1.5">
              {Array.from({ length: 18 }).map((_, i) => {
                const hour = i + 6;
                const hourStr = `${String(hour).padStart(2, '0')}:00`;
                const dayGroups = calendarDataByDay[0]?.groups || [];

                let count = 0;
                dayGroups.forEach(g => {
                  const [sh] = g.startTime.split(':').map(Number);
                  const [eh] = g.endTime.split(':').map(Number);
                  let inShift = false;
                  if (eh > sh) {
                    inShift = hour >= sh && hour < eh;
                  } else {
                    inShift = hour >= sh || hour < eh;
                  }
                  if (inShift) count += g.items.length;
                });

                const isCovered = count > 0;

                return (
                  <div
                    key={hourStr}
                    className={`flex flex-col items-center justify-center p-2 rounded-2xl border text-center transition-all ${
                      isCovered
                        ? 'bg-[var(--tenant-accent-soft)] border-[var(--tenant-accent-border)]'
                        : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                      {hourStr}
                    </span>
                    <span className={`text-sm font-black mt-0.5 tabular-nums ${
                      isCovered ? 'ui-accent-text' : 'text-slate-400 dark:text-slate-600'
                    }`}>
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {calendarDataByDay[0]?.groups && calendarDataByDay[0].groups.length > 0 ? (
            <div className="space-y-4">
              {calendarDataByDay[0].groups.map((group) => {
                const totalEmployees = group.items.length;

                return (
                  <div
                    key={group.key}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
                  >
                    <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-2xs">
                          {group.shiftType === 'DAY' ? (
                            <Sun size={20} className="text-amber-500" />
                          ) : (
                            <Moon size={20} className="text-slate-500 dark:text-slate-300" />
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight tabular-nums">
                              {group.startTime} - {group.endTime}
                            </span>
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap shrink-0">
                              {group.durationHours}h
                            </span>
                            <span className="ui-accent-badge text-xs font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 tabular-nums">
                              {totalEmployees} {totalEmployees === 1 ? c.empSingular : c.empPlural}
                            </span>
                            {group.items.some(i => i.shift?.auto_close) && (
                              <span
                                className="ui-accent-badge text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0"
                                title={c.autoCloseTitle}
                              >
                                {c.autoCloseLabel}
                              </span>
                            )}
                          </div>

                          {group.notes && (
                            <div className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-1">
                              <MapPin size={12} className="text-slate-400" />
                              <span>{group.notes}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => setSelectedShiftDetail({ day: calendarDataByDay[0], group, allGroups: calendarDataByDay[0].groups })}
                          className="px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Eye size={14} /> <span>{c.fullDetailsBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openNewShift(currentDate, {
                            start_time: group.startTime,
                            end_time: group.endTime,
                            shift_type: group.shiftType,
                            notes: group.notes
                          })}
                          className="ui-btn-primary px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus size={14} /> <span>{c.addEmployeeBtn}</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {group.items.map(({ shift, emp, pendingChange }) => {
                          const avatarSrc = getAvatarSrc(emp.avatar_path);
                          const initials = ((emp.first_name?.[0] || '') + (emp.last_name?.[0] || '')).toUpperCase() || 'EM';

                          return (
                            <div
                              key={shift.id}
                              className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 transition-all group/item"
                            >
                              <div
                                onClick={() => setSelectedEmployeeForProfile(emp.id)}
                                className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer group/empLink hover:opacity-90 transition-all select-none"
                                title={c.empProfileLinkTitle(`${emp.first_name} ${emp.last_name}`)}
                              >
                                <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 overflow-hidden shrink-0 flex items-center justify-center text-xs font-black text-slate-700 dark:text-slate-200 shadow-2xs group-hover/empLink:ring-2 group-hover/empLink:ring-[var(--tenant-accent-border)] group-hover/empLink:scale-105 transition-all">
                                  {avatarSrc ? (
                                    <img
                                      src={avatarSrc}
                                      alt=""
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                        if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'inline';
                                      }}
                                    />
                                  ) : null}
                                  <span style={avatarSrc ? { display: 'none' } : {}}>{initials}</span>
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover/empLink:text-[var(--tenant-accent-text)] group-hover/empLink:underline underline-offset-2 transition-colors truncate">
                                    {emp.first_name} {emp.last_name}
                                  </div>
                                  <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate">
                                    {emp.job_title || c.empFallback}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {renderAttendanceBadge(emp.id, shift.date, shift.seen_at)}

                                <div className="flex items-center opacity-0 group-hover/item:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => openNewShift(null, shift, true, pendingChange)}
                                    aria-label={c.editBtnTitle}
                                    className="p-1 text-slate-400 hover:text-[var(--tenant-accent-text)] rounded-full transition-colors cursor-pointer"
                                    title={c.editBtnTitle}
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                  <button
                                    onClick={() => setShiftToDelete(shift.id)}
                                    aria-label={c.delBtnTitle}
                                    className="p-1 text-slate-400 hover:text-red-600 rounded-full transition-colors cursor-pointer"
                                    title={c.delBtnTitle}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-dashed border-slate-200 dark:border-slate-800">
              <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400 mb-3">
                <Calendar size={28} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {c.emptyDayTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                {c.emptyDayDesc}
              </p>
              <button
                type="button"
                onClick={() => openNewShift(currentDate)}
                className="ui-btn-primary mt-4 inline-flex items-center gap-1.5 px-4 py-2 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus size={15} /> <span>{c.scheduleShiftBtn}</span>
              </button>
            </div>
          )}
        </div>
      ) : calendarPeriod === 'week' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden relative">
          {loading && (
            <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 z-20 flex items-center justify-center">
              <div className="text-sm font-bold text-slate-600 dark:text-slate-300 animate-pulse flex items-center gap-2">
                <Clock size={18} className="animate-spin" /> {c.loadingShifts}
              </div>
            </div>
          )}

          <div
            className="grid grid-cols-[64px_repeat(7,1fr)] sticky top-0 z-10 shadow-xs border-b border-white/20"
            style={{ backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' }}
          >
            <div className="py-3 px-2 text-center text-[10px] font-black uppercase opacity-80 border-r border-white/20 flex items-center justify-center">
              {c.hourCol}
            </div>

            {gridDays.map((dayItem, idx) => {
              const dayShifts = calendarDataByDay.find(d => d.dateStr === dayItem.dateStr) || dayItem;
              const dayName = c.weekdays[idx];

              return (
                <div
                  key={dayItem.dateStr}
                  onClick={() => {
                    setCurrentDate(dayItem.date);
                    setCalendarPeriod('day');
                  }}
                  className={`py-3 px-2 text-center border-r border-white/20 last:border-r-0 transition-colors cursor-pointer hover:bg-black/15 ${
                    dayItem.isToday ? 'bg-black/20' : ''
                  }`}
                  title={c.openDayViewTitle(dayName)}
                >
                  <div className="text-[11px] font-black uppercase tracking-wider opacity-85">
                    {dayName}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 mt-0.5">
                    <span className="text-base font-black tabular-nums">
                      {dayItem.dayNumber}
                    </span>
                    {dayItem.isToday && (
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-white text-slate-900 shadow-2xs whitespace-nowrap shrink-0">
                        {c.todayBtn}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-bold opacity-90 mt-0.5 truncate tabular-nums">
                    {dayShifts.scheduledCount > 0 ? (
                      <span>{dayShifts.scheduledCount} {c.empPlural} &bull; {dayShifts.totalHours}h</span>
                    ) : (
                      <span className="opacity-65 font-medium">{c.offLabel}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {weekHours.map((hourStr) => {
              const hourNum = parseInt(hourStr.split(':')[0], 10);

              return (
                <div key={hourStr} className="grid grid-cols-[64px_repeat(7,1fr)] min-h-[72px]">
                  <div className="p-2 text-center text-xs font-black text-slate-400 dark:text-slate-500 border-r border-slate-200/70 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 flex items-start justify-center pt-2.5 select-none tabular-nums">
                    {hourStr}
                  </div>

                  {gridDays.map((dayItem, dayIdx) => {
                    const dayShifts = calendarDataByDay.find(d => d.dateStr === dayItem.dateStr) || dayItem;
                    const matchingGroups = dayShifts.groups.filter(g => {
                      const gHour = parseInt(g.startTime.split(':')[0], 10);
                      return gHour === hourNum;
                    });

                    const borderRight = dayIdx !== 6 ? 'border-r border-slate-100 dark:border-slate-800/70' : '';

                    return (
                      <div
                        key={`${dayItem.dateStr}_${hourStr}`}
                        className={`p-1.5 flex flex-col justify-start gap-1.5 transition-colors group/slot relative ${borderRight} ${
                          dayItem.isToday ? 'bg-[var(--tenant-accent-soft)]' : ''
                        } hover:bg-slate-50/60 dark:hover:bg-slate-800/20`}
                      >
                        {matchingGroups.length > 0 ? (
                          matchingGroups.map((group) => {
                            const totalEmployees = group.items.length;

                            return (
                              <div
                                key={group.key}
                                onClick={() => setSelectedShiftDetail({ day: dayShifts, group, allGroups: dayShifts.groups })}
                                className="w-full rounded-2xl p-2.5 border border-slate-200/90 dark:border-slate-700/90 bg-white dark:bg-slate-800 hover:border-[var(--tenant-accent)] hover:shadow-md transition-all cursor-pointer group/card relative text-left"
                                title={c.shiftCardTitle(group.startTime, group.endTime, totalEmployees)}
                              >
                                <div className="flex items-center justify-between gap-1 mb-1.5">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    {group.shiftType === 'DAY' ? (
                                      <Sun size={12} className="text-amber-500 shrink-0" />
                                    ) : (
                                      <Moon size={12} className="text-slate-500 dark:text-slate-300 shrink-0" />
                                    )}
                                    <span className="text-xs font-black text-slate-900 dark:text-white tracking-tight tabular-nums">
                                      {group.startTime} - {group.endTime}
                                    </span>
                                  </div>

                                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded-full shrink-0 tabular-nums">
                                    {group.durationHours}h
                                  </span>
                                </div>

                                {renderAvatarStack(group.items, 'normal')}

                                {group.notes && (
                                  <div className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate pt-1 border-t border-slate-100 dark:border-slate-800">
                                    <MapPin size={11} className="text-slate-400 shrink-0" />
                                    <span className="truncate">{group.notes}</span>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div
                            onClick={() => openNewShift(dayShifts.date, {
                              start_time: hourStr,
                              end_time: `${String(Math.min(hourNum + 8, 23)).padStart(2, '0')}:00`
                            })}
                            className="w-full h-full min-h-[44px] rounded-xl border border-transparent hover:border-dashed hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 flex items-center justify-center cursor-pointer transition-all group/empty"
                            title={c.addShiftSlotTitle(dayItem.dayNumber, hourStr)}
                          >
                            <Plus size={14} className="text-slate-300 dark:text-slate-600 group-hover/empty:text-[var(--tenant-accent-text)] opacity-0 group-hover/empty:opacity-100 transition-opacity" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden relative">
          {loading && (
            <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 z-20 flex items-center justify-center">
              <div className="text-sm font-bold text-slate-600 dark:text-slate-300 animate-pulse flex items-center gap-2">
                <Clock size={18} className="animate-spin" /> {c.loadingShifts}
              </div>
            </div>
          )}

          <div
            className="grid grid-cols-7 text-center shadow-xs border-b border-white/20"
            style={{ backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' }}
          >
            {c.weekdays.map((dayName) => (
              <div
                key={dayName}
                className="py-3 text-xs font-black uppercase tracking-wider border-r border-white/20 last:border-r-0"
              >
                {dayName}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-y divide-slate-100 dark:divide-slate-800/70">
            {calendarDataByDay.map((dayItem, index) => {
              const hasShifts = dayItem.groups.length > 0;
              const borderRight = (index + 1) % 7 !== 0 ? 'border-r border-slate-100 dark:border-slate-800/70' : '';

              return (
                <div
                  key={dayItem.dateStr}
                  className={`min-h-[120px] sm:min-h-[135px] p-2 flex flex-col justify-between transition-colors group/cell relative ${borderRight} ${
                    !dayItem.isCurrentMonth ? 'bg-slate-50/50 dark:bg-slate-900/40 opacity-45' : 'bg-white dark:bg-slate-900'
                  } ${dayItem.isToday ? 'bg-[var(--tenant-accent-soft)] ring-1 ring-inset ring-[var(--tenant-accent-border)]' : ''} hover:bg-slate-50/80 dark:hover:bg-slate-800/30`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentDate(dayItem.date);
                          setCalendarPeriod('day');
                        }}
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold hover:scale-110 transition-transform tabular-nums cursor-pointer ${
                          dayItem.isToday
                            ? 'ui-accent-solid shadow-2xs font-black'
                            : dayItem.isCurrentMonth
                              ? 'text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                        title={c.openDayViewTitle(dayItem.dayNumber)}
                      >
                        {dayItem.dayNumber}
                      </button>
                      {dayItem.isToday && (
                        <span className="text-[10px] font-extrabold ui-accent-text uppercase tracking-tight">
                          {c.todayBtn}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => openNewShift(dayItem.date)}
                      aria-label={c.addShiftDayTitle(dayItem.dayNumber)}
                      className="w-5 h-5 rounded-full flex items-center justify-center text-slate-300 hover:bg-[var(--tenant-accent)] hover:text-[var(--tenant-accent-fg)] transition-colors opacity-0 group-hover/cell:opacity-100 cursor-pointer"
                      title={c.addShiftDayTitle(dayItem.dayNumber)}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <div className="space-y-1.5 flex-1 flex flex-col justify-start">
                    {dayItem.groups.slice(0, 2).map((group) => {
                      const totalEmployees = group.items.length;

                      return (
                        <div
                          key={group.key}
                          onClick={() => setSelectedShiftDetail({ day: dayItem, group, allGroups: dayItem.groups })}
                          className="rounded-2xl p-2 border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/90 hover:border-[var(--tenant-accent)] hover:bg-white dark:hover:bg-slate-800 shadow-2xs hover:shadow-xs transition-all cursor-pointer group/shift"
                          title={c.shiftCardTitle(group.startTime, group.endTime, totalEmployees)}
                        >
                          <div className="flex items-center justify-between gap-1 leading-none mb-1">
                            <div className="flex items-center gap-1 min-w-0">
                              {group.shiftType === 'DAY' ? (
                                <Sun size={11} className="text-amber-500 shrink-0" />
                              ) : (
                                <Moon size={11} className="text-slate-500 dark:text-slate-300 shrink-0" />
                              )}
                              <span className="text-[10px] font-black text-slate-800 dark:text-slate-100 tracking-tight whitespace-nowrap tabular-nums">
                                {group.startTime} - {group.endTime}
                              </span>
                            </div>

                            <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-700 px-1.5 py-0.5 rounded-full border border-slate-200/80 dark:border-slate-600 shrink-0 tabular-nums">
                              {group.durationHours}h
                            </span>
                          </div>

                          {renderAvatarStack(group.items, 'small')}
                        </div>
                      );
                    })}

                    {dayItem.groups.length > 2 && (
                      <button
                        onClick={() => setSelectedShiftDetail({ day: dayItem, group: dayItem.groups[0], allGroups: dayItem.groups })}
                        className="text-[10px] font-bold ui-accent-text hover:underline text-left block truncate pt-0.5 cursor-pointer"
                      >
                        {c.moreShiftsCount(dayItem.groups.length - 2)}
                      </button>
                    )}
                  </div>

                  {!hasShifts && (
                    <div className="text-[10px] text-slate-300 dark:text-slate-600 font-medium py-1">
                      {c.offLabel}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selectedShiftDetail && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={() => { setSelectedShiftDetail(null); setModalSearch(''); }}
        >
          <div
            className="ui-sheet rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/50">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-bold ui-accent-text uppercase tracking-wider">
                  <Calendar size={14} />
                  <span>
                    {selectedShiftDetail.day.date.toLocaleDateString(c.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>

                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <div className="flex items-center gap-1.5 text-lg font-black text-slate-900 dark:text-white tabular-nums">
                    {selectedShiftDetail.group.shiftType === 'DAY' ? (
                      <Sun size={18} className="text-amber-500 shrink-0" />
                    ) : (
                      <Moon size={18} className="text-slate-500 dark:text-slate-300 shrink-0" />
                    )}
                    <span>{selectedShiftDetail.group.startTime} - {selectedShiftDetail.group.endTime}</span>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200/80 dark:border-slate-700 whitespace-nowrap shrink-0 tabular-nums">
                    <Users size={12} className="ui-accent-text" />
                    <span>{c.assignedCountTag(selectedShiftDetail.group.items.length)}</span>
                  </span>

                  {selectedShiftDetail.group.notes && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium text-xs">
                      <MapPin size={11} /> {selectedShiftDetail.group.notes}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openNewShift(selectedShiftDetail.day.date, {
                    start_time: selectedShiftDetail.group.startTime,
                    end_time: selectedShiftDetail.group.endTime,
                    shift_type: selectedShiftDetail.group.shiftType,
                    notes: selectedShiftDetail.group.notes
                  })}
                  className="ui-btn-primary px-3 py-1.5 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus size={14} /> <span>{c.addEmployeeBtn}</span>
                </button>
                <button
                  onClick={() => { setSelectedShiftDetail(null); setModalSearch(''); }}
                  aria-label={c.closeBtn}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {selectedShiftDetail.allGroups && selectedShiftDetail.allGroups.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto px-5 sm:px-6 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40" style={{ scrollbarWidth: 'thin' }}>
                <span className="text-[11px] font-bold text-slate-400 shrink-0 mr-1">{c.shiftsSameDayLbl}</span>
                {selectedShiftDetail.allGroups.map((grp) => {
                  const isCurrent = grp.key === selectedShiftDetail.group.key;
                  return (
                    <button
                      key={grp.key}
                      onClick={() => { setSelectedShiftDetail(prev => ({ ...prev, group: grp })); setModalSearch(''); }}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 border whitespace-nowrap cursor-pointer tabular-nums ${
                        isCurrent
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border-transparent hover:bg-white/60 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {grp.shiftType === 'DAY' ? <Sun size={12} className="text-amber-500" /> : <Moon size={12} className="text-slate-500 dark:text-slate-300" />}
                      <span>{grp.startTime} - {grp.endTime}</span>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-700 px-1.5 py-0.2 rounded-full font-black">{grp.items.length}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="relative">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={c.searchModalPh}
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-base sm:text-xs font-semibold rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)]"
                />
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 divide-y divide-slate-100 dark:divide-slate-800" style={{ scrollbarWidth: 'thin' }}>
              {selectedShiftDetail.group.items
                .filter(({ emp }) => {
                  if (!modalSearch.trim()) return true;
                  const q = modalSearch.toLowerCase();
                  const name = `${emp.first_name || ''} ${emp.last_name || ''}`.toLowerCase();
                  const role = (emp.job_title || '').toLowerCase();
                  return name.includes(q) || role.includes(q);
                })
                .map(({ shift, emp, pendingChange }) => {
                  const avatarSrc = getAvatarSrc(emp.avatar_path);
                  const initials = ((emp.first_name?.[0] || '') + (emp.last_name?.[0] || '')).toUpperCase() || 'EM';

                  return (
                    <div
                      key={shift.id}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/60 px-2 rounded-2xl transition-colors group/empRow"
                    >
                      <div
                        onClick={() => setSelectedEmployeeForProfile(emp.id)}
                        className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer group/empLink hover:opacity-90 transition-all select-none"
                        title={c.empProfileLinkTitle(`${emp.first_name} ${emp.last_name}`)}
                      >
                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center text-xs font-black text-slate-600 dark:text-slate-300 shadow-2xs group-hover/empLink:ring-2 group-hover/empLink:ring-[var(--tenant-accent-border)] group-hover/empLink:scale-105 transition-all">
                          {avatarSrc ? (
                            <img
                              src={avatarSrc}
                              alt=""
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'inline';
                              }}
                            />
                          ) : null}
                          <span style={avatarSrc ? { display: 'none' } : {}}>{initials}</span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/empLink:text-[var(--tenant-accent-text)] group-hover/empLink:underline underline-offset-2 transition-colors truncate">
                            {emp.first_name} {emp.last_name}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5 truncate">
                            {emp.job_title || c.noRole}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {pendingChange && (
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800 flex items-center gap-1 whitespace-nowrap shrink-0">
                            <Info size={11} /> {c.changeReqBadge}
                          </span>
                        )}

                        {renderAttendanceBadge(emp.id, shift.date, shift.seen_at)}

                        <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-700 pl-2 ml-1">
                          <button
                            onClick={() => openNewShift(null, shift, true, pendingChange)}
                            aria-label={c.editEmpShiftTitle}
                            className="p-1.5 text-slate-400 hover:text-[var(--tenant-accent-text)] hover:bg-[var(--tenant-accent-soft)] rounded-full transition-colors cursor-pointer"
                            title={c.editEmpShiftTitle}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => setShiftToDelete(shift.id)}
                            aria-label={c.removeEmpShiftTitle}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors cursor-pointer"
                            title={c.removeEmpShiftTitle}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center text-xs text-slate-500">
              <span>{c.showingAssignedCount(selectedShiftDetail.group.items.length)}</span>
              <button
                onClick={() => { setSelectedShiftDetail(null); setModalSearch(''); }}
                className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {c.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <CreateShiftModal
          tenantId={tenant.id}
          employees={employees}
          selectedDate={selectedDateForModal}
          initialData={duplicateShiftData}
          isEdit={isEditMode}
          pendingChangeRequest={pendingChangeRequestForModal}
          themeColor={themeColor}
          onClose={() => setIsModalOpen(false)}
          onShiftCreated={() => {
            setIsModalOpen(false);
            setDuplicateShiftData(null);
            fetchData();
          }}
        />
      )}

      <ConfirmModal
        isOpen={!!shiftToDelete}
        onClose={() => setShiftToDelete(null)}
        onConfirm={confirmDeleteShift}
        title={c.deleteTitle}
        message={c.deleteMsg}
      />

      {selectedEmployeeForProfile && (
        <div
          className="ui-sheet-backdrop z-[70] flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-150 overscroll-contain"
          onClick={() => setSelectedEmployeeForProfile(null)}
        >
          <div
            className="ui-sheet rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overflow-y-auto p-4 sm:p-6 md:p-8 flex-1" style={{ scrollbarWidth: 'thin' }}>
              <EmployeeProfile
                tenant={tenant}
                themeColor={themeColor}
                employeeId={selectedEmployeeForProfile}
                onClose={() => setSelectedEmployeeForProfile(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
