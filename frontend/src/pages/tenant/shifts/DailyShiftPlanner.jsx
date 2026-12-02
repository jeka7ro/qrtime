import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar, Clock, Check, ChevronLeft, ChevronRight, Search,
  FileSpreadsheet, Edit3, Trash2, Sun, Moon, Eye, EyeOff,
  Users, CheckSquare, Square, X, AlertCircle, ArrowUpDown, ChevronDown,
  Layers
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useTranslation } from '../../../utils/i18n.jsx';

const PLANNER_COPY = {
  fr: {
    locale: 'fr-BE',
    weekdaysShort: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    presetShift2: 'Poste 2',
    presetNight: 'Nuit',
    loadErr: 'Erreur lors du chargement des données',
    selectTimesErr: 'Sélectionnez les heures de début et de fin !',
    selectDayErr: 'Sélectionnez au moins un jour du calendrier !',
    bulkAssignErr: 'Erreur lors de la planification en masse',
    bulkAssignOk: (s, e, count) => `Horaire (${s} - ${e}) appliqué avec succès (${count} créneaux créés) !`,
    bulkDelErr: 'Erreur lors de la suppression des horaires',
    bulkDelOk: 'Les employés sélectionnés ont été marqués comme étant de repos.',
    timesRequiredErr: 'Les heures de début et de fin sont obligatoires',
    saveShiftErr: 'Erreur lors de l’enregistrement du poste',
    saveShiftOk: (name, s, e) => `L’horaire de ${name} a été mis à jour (${s} - ${e}) !`,
    delShiftErr: 'Erreur lors de la suppression du poste',
    delShiftOk: 'Poste supprimé. L’employé est marqué en repos.',
    excelNum: 'N°',
    excelName: 'Nom & Prénom',
    excelId: 'NISS / ID',
    excelRole: 'Fonction / Rôle',
    excelNoRole: 'Sans fonction',
    excelDate: 'Date',
    excelSchedule: 'Horaire de travail',
    excelOff: 'Repos / Non planifié',
    excelType: 'Type de poste',
    excelDay: 'Jour',
    excelNight: 'Nuit',
    excelSeen: 'Consulté par l’employé',
    excelYes: 'Oui',
    excelNo: 'Non',
    excelNotes: 'Notes',
    excelSheet: 'Planificateur',
    excelFilePrefix: 'Planificateur_Postes',
    excelOk: 'Le fichier Excel a été téléchargé avec succès !',
    workModeLbl: 'Mode de travail',
    titleSingle: 'Planification pour une journée',
    titleMulti: 'Planification multiple (sur plusieurs jours)',
    btnSingleDay: 'Créer un jour',
    btnMultiDay: 'Créer plusieurs jours',
    prevDayTitle: 'Jour précédent',
    todayBtn: 'Aujourd’hui',
    nextDayTitle: 'Jour suivant',
    totalLbl: 'Total :',
    scheduledLbl: 'Planifiés :',
    offLbl: 'Repos :',
    btnFullWeek: 'Toute la semaine',
    btnWorkDays: 'Lundi - Vendredi',
    btnWeekend: 'Week-end',
    btnClearDates: 'Tout désélectionner',
    selectedDaysCount: (n) => `${n} ${n === 1 ? 'jour sélectionné' : 'jours sélectionnés'} :`,
    moreDaysSuffix: (n) => ` + ${n} autres`,
    bulkAssignTitle: (empN, isMulti, dayN) =>
      `Attribuer un horaire commun à ${empN} ${empN === 1 ? 'employé' : 'employés'}${isMulti ? ` sur ${dayN} ${dayN === 1 ? 'jour' : 'jours'}` : ''}`,
    bulkAssignSub: 'Choisissez les horaires et validez pour enregistrer tous les employés sélectionnés.',
    clearSelectionBtn: 'Tout désélectionner',
    presetsLbl: 'Modèles rapides :',
    startTimeLbl: 'Heure de début',
    endTimeLbl: 'Heure de fin',
    shiftTypeLbl: 'Type de poste',
    dayTitle: 'Poste de jour',
    nightTitle: 'Poste de nuit',
    autoCloseTitle: 'Fermeture automatique en fin de poste :',
    autoCloseDesc: (t) => `Enregistre automatiquement la sortie à ${t} si l’employé n’a pas scanné au départ.`,
    yes: 'Oui',
    no: 'Non',
    applying: 'Application...',
    validateMultiBtn: (eN, dN) => `Valider (${eN} employés × ${dN} jours)`,
    validateSingleBtn: (eN) => `Valider (${eN})`,
    markOffTitle: 'Marquer les employés sélectionnés en repos',
    markOffBtn: 'Repos',
    searchPh: 'Rechercher par nom ou NISS...',
    ofTotal: (f, t) => `${f} sur ${t}`,
    allRolesOpt: (n) => `Toutes les fonctions (${n})`,
    allEmpsOpt: (n) => `Tous les employés (${n})`,
    scheduledOpt: (n) => `Planifiés (${n})`,
    offOpt: (n) => `Repos / Non planifiés (${n})`,
    exportExcelBtn: 'Exporter Excel',
    loadingList: 'Chargement de la liste des employés pour la date sélectionnée...',
    emptyList: 'Aucun employé trouvé selon les filtres appliqués.',
    emptyResetHint: 'Essayez de réinitialiser la recherche ou les filtres.',
    selectAllTitle: 'Tout sélectionner',
    deselectAllTitle: 'Tout désélectionner',
    thNum: 'N°',
    thEmp: 'Employé',
    thRole: 'Fonction / Rôle',
    thSchedule: (d) => `Horaire (${d})`,
    thAdjust: 'Ajustement individuel',
    idPrefix: 'NISS',
    clickToEditTitle: 'Cliquer pour modifier l’horaire',
    autoBadge: 'Auto',
    autoBadgeTitle: 'Fermeture automatique à la fin du poste',
    seenTitle: 'Consulté par l’employé',
    unseenTitle: 'Non consulté par l’employé',
    editHoursBtn: 'Modifier heures',
    rowsPerPageLbl: 'Lignes par page :',
    showingRange: (s, e, t) => `Affichage ${s}–${e} sur ${t}`,
    prevPageTitle: 'Page précédente',
    nextPageTitle: 'Page suivante',
    empFallback: 'Employé',
    modalPresetsLbl: 'Raccourcis :',
    notesOptLbl: 'Notes (Optionnel)',
    notesPh: 'Ex : Arrivée différée, événement spécial',
    savingBtn: 'Enregistrement...',
    saveHoursBtn: 'Enregistrer les heures',
    markEmpOffBtn: 'Marquer en repos',
    cancelBtn: 'Annuler'
  },
  nl: {
    locale: 'nl-BE',
    weekdaysShort: ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'],
    presetShift2: 'Ploeg 2',
    presetNight: 'Nacht',
    loadErr: 'Fout bij het laden van de planningsgegevens',
    selectTimesErr: 'Selecteer begin- en eindtijd!',
    selectDayErr: 'Selecteer minstens één dag in de kalender!',
    bulkAssignErr: 'Fout bij bulk-planning van diensten',
    bulkAssignOk: (s, e, count) => `Dienst (${s} - ${e}) succesvol toegepast (${count} diensten aangemaakt)!`,
    bulkDelErr: 'Fout bij vrijgeven van diensten',
    bulkDelOk: 'Geselecteerde werknemers zijn gemarkeerd als vrij.',
    timesRequiredErr: 'Begin- en eindtijd zijn verplicht',
    saveShiftErr: 'Fout bij opslaan van dienst',
    saveShiftOk: (name, s, e) => `Dienst voor ${name} bijgewerkt (${s} - ${e})!`,
    delShiftErr: 'Fout bij verwijderen van dienst',
    delShiftOk: 'Dienst verwijderd. Werknemer staat gemarkeerd als vrij.',
    excelNum: 'Nr.',
    excelName: 'Voor- & Achternaam',
    excelId: 'Rijksregister / ID',
    excelRole: 'Functie / Rol',
    excelNoRole: 'Geen functie',
    excelDate: 'Datum',
    excelSchedule: 'Werkschema',
    excelOff: 'Vrij / Niet gepland',
    excelType: 'Type dienst',
    excelDay: 'Dag',
    excelNight: 'Nacht',
    excelSeen: 'Bekeken door medewerker',
    excelYes: 'Ja',
    excelNo: 'Nee',
    excelNotes: 'Notities',
    excelSheet: 'Dienstenplanner',
    excelFilePrefix: 'Dienstenplanner',
    excelOk: 'Excel-bestand succesvol gedownload!',
    workModeLbl: 'Werkmodus',
    titleSingle: 'Planning voor één dag',
    titleMulti: 'Meervoudige planning (meerdere dagen)',
    btnSingleDay: 'Eén dag maken',
    btnMultiDay: 'Meerdere dagen',
    prevDayTitle: 'Vorige dag',
    todayBtn: 'Vandaag',
    nextDayTitle: 'Volgende dag',
    totalLbl: 'Totaal:',
    scheduledLbl: 'Ingepland:',
    offLbl: 'Vrij:',
    btnFullWeek: 'Hele week',
    btnWorkDays: 'Maandag - Vrijdag',
    btnWeekend: 'Weekend',
    btnClearDates: 'Alles wissen',
    selectedDaysCount: (n) => `${n} ${n === 1 ? 'dag geselecteerd' : 'dagen geselecteerd'}:`,
    moreDaysSuffix: (n) => ` + ${n} andere`,
    bulkAssignTitle: (empN, isMulti, dayN) =>
      `Gemeenschappelijk rooster toewijzen aan ${empN} ${empN === 1 ? 'medewerker' : 'medewerkers'}${isMulti ? ` voor ${dayN} ${dayN === 1 ? 'dag' : 'dagen'}` : ''}`,
    bulkAssignSub: 'Kies de gewenste tijden en bevestig om de dienst voor alle geselecteerde personen op te slaan.',
    clearSelectionBtn: 'Alles deselecteren',
    presetsLbl: 'Snelle voorinstellingen:',
    startTimeLbl: 'Begintijd',
    endTimeLbl: 'Eindtijd',
    shiftTypeLbl: 'Type dienst',
    dayTitle: 'Dagdienst',
    nightTitle: 'Nachtdienst',
    autoCloseTitle: 'Automatisch sluiten aan einde dienst:',
    autoCloseDesc: (t) => `Registreert automatisch uitklokken om ${t} als de medewerker niet heeft gescand bij vertrek.`,
    yes: 'Ja',
    no: 'Nee',
    applying: 'Toepassen...',
    validateMultiBtn: (eN, dN) => `Bevestigen (${eN} medewerkers × ${dN} dagen)`,
    validateSingleBtn: (eN) => `Bevestigen (${eN})`,
    markOffTitle: 'Geselecteerde medewerkers als vrij markeren',
    markOffBtn: 'Vrij',
    searchPh: 'Zoek op naam of rijksregisternr...',
    ofTotal: (f, t) => `${f} van ${t}`,
    allRolesOpt: (n) => `Alle functies (${n})`,
    allEmpsOpt: (n) => `Alle medewerkers (${n})`,
    scheduledOpt: (n) => `Ingepland (${n})`,
    offOpt: (n) => `Vrij / Niet gepland (${n})`,
    exportExcelBtn: 'Exporteer Excel',
    loadingList: 'Werknemerslijst laden voor de geselecteerde datum...',
    emptyList: 'Geen medewerkers gevonden met de gekozen filters.',
    emptyResetHint: 'Probeer de zoekopdracht of filters te resetten.',
    selectAllTitle: 'Alles selecteren',
    deselectAllTitle: 'Alles deselecteren',
    thNum: 'Nr.',
    thEmp: 'Werknemer',
    thRole: 'Functie / Rol',
    thSchedule: (d) => `Werkschema (${d})`,
    thAdjust: 'Individuele aanpassing',
    idPrefix: 'ID',
    clickToEditTitle: 'Klik om tijden aan te passen',
    autoBadge: 'Auto',
    autoBadgeTitle: 'Dienst wordt automatisch gesloten op eindtijd',
    seenTitle: 'Bekeken door medewerker',
    unseenTitle: 'Niet bekeken door medewerker',
    editHoursBtn: 'Uren wijzigen',
    rowsPerPageLbl: 'Rijen per pagina:',
    showingRange: (s, e, t) => `${s}–${e} van ${t} weergegeven`,
    prevPageTitle: 'Vorige pagina',
    nextPageTitle: 'Volgende pagina',
    empFallback: 'Werknemer',
    modalPresetsLbl: 'Snelle keuzes:',
    notesOptLbl: 'Opmerkingen (Optioneel)',
    notesPh: 'Bv. Latere aankomst, speciaal evenement',
    savingBtn: 'Opslaan...',
    saveHoursBtn: 'Uren opslaan',
    markEmpOffBtn: 'Markeer als vrij',
    cancelBtn: 'Annuleren'
  },
  en: {
    locale: 'en-GB',
    weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    presetShift2: 'Shift 2',
    presetNight: 'Night',
    loadErr: 'Error loading schedule data',
    selectTimesErr: 'Select both start and end times!',
    selectDayErr: 'Select at least one day on the calendar!',
    bulkAssignErr: 'Error assigning bulk shifts',
    bulkAssignOk: (s, e, count) => `Shift (${s} - ${e}) applied successfully (${count} shifts created)!`,
    bulkDelErr: 'Error clearing shifts',
    bulkDelOk: 'Selected employees have been marked as off.',
    timesRequiredErr: 'Start and end times are required',
    saveShiftErr: 'Error saving shift',
    saveShiftOk: (name, s, e) => `Shift for ${name} updated (${s} - ${e})!`,
    delShiftErr: 'Error deleting shift',
    delShiftOk: 'Shift deleted. Employee is marked as off.',
    excelNum: 'No.',
    excelName: 'Full Name',
    excelId: 'National ID / NISS',
    excelRole: 'Job Role',
    excelNoRole: 'No role',
    excelDate: 'Date',
    excelSchedule: 'Work Schedule',
    excelOff: 'Off / Unscheduled',
    excelType: 'Shift Type',
    excelDay: 'Day',
    excelNight: 'Night',
    excelSeen: 'Viewed by Employee',
    excelYes: 'Yes',
    excelNo: 'No',
    excelNotes: 'Notes',
    excelSheet: 'Shift Planner',
    excelFilePrefix: 'Shift_Planner',
    excelOk: 'Excel file downloaded successfully!',
    workModeLbl: 'Planning mode',
    titleSingle: 'Single-day Shift Planning',
    titleMulti: 'Multi-day Shift Planning',
    btnSingleDay: 'Single Day',
    btnMultiDay: 'Multi-Day',
    prevDayTitle: 'Previous day',
    todayBtn: 'Today',
    nextDayTitle: 'Next day',
    totalLbl: 'Total:',
    scheduledLbl: 'Scheduled:',
    offLbl: 'Off:',
    btnFullWeek: 'Full Week',
    btnWorkDays: 'Mon - Fri',
    btnWeekend: 'Weekend',
    btnClearDates: 'Clear All',
    selectedDaysCount: (n) => `${n} ${n === 1 ? 'day selected' : 'days selected'}:`,
    moreDaysSuffix: (n) => ` + ${n} more`,
    bulkAssignTitle: (empN, isMulti, dayN) =>
      `Assign Shared Schedule for ${empN} ${empN === 1 ? 'employee' : 'employees'}${isMulti ? ` across ${dayN} ${dayN === 1 ? 'day' : 'days'}` : ''}`,
    bulkAssignSub: 'Pick desired hours and confirm to save shifts for everyone selected.',
    clearSelectionBtn: 'Clear selection',
    presetsLbl: 'Quick Presets:',
    startTimeLbl: 'Start Time',
    endTimeLbl: 'End Time',
    shiftTypeLbl: 'Shift Type',
    dayTitle: 'Day Shift',
    nightTitle: 'Night Shift',
    autoCloseTitle: 'Auto-close at shift end:',
    autoCloseDesc: (t) => `Automatically logs clock-out at ${t} if the employee forgets to scan out.`,
    yes: 'Yes',
    no: 'No',
    applying: 'Applying...',
    validateMultiBtn: (eN, dN) => `Confirm (${eN} staff × ${dN} days)`,
    validateSingleBtn: (eN) => `Confirm (${eN})`,
    markOffTitle: 'Mark selected employees as off',
    markOffBtn: 'Set Off',
    searchPh: 'Search by name or ID...',
    ofTotal: (f, t) => `${f} of ${t}`,
    allRolesOpt: (n) => `All Roles (${n})`,
    allEmpsOpt: (n) => `All Employees (${n})`,
    scheduledOpt: (n) => `Scheduled (${n})`,
    offOpt: (n) => `Off / Unscheduled (${n})`,
    exportExcelBtn: 'Export Excel',
    loadingList: 'Loading employee list for selected date...',
    emptyList: 'No employees match the active filters.',
    emptyResetHint: 'Try resetting your search or filters.',
    selectAllTitle: 'Select all',
    deselectAllTitle: 'Deselect all',
    thNum: 'No.',
    thEmp: 'Employee',
    thRole: 'Job Role',
    thSchedule: (d) => `Schedule (${d})`,
    thAdjust: 'Adjust',
    idPrefix: 'ID',
    clickToEditTitle: 'Click to edit shift hours',
    autoBadge: 'Auto',
    autoBadgeTitle: 'Shift auto-closes at scheduled end time',
    seenTitle: 'Viewed by employee',
    unseenTitle: 'Not yet viewed',
    editHoursBtn: 'Edit Hours',
    rowsPerPageLbl: 'Rows per page:',
    showingRange: (s, e, t) => `Showing ${s}–${e} of ${t}`,
    prevPageTitle: 'Previous page',
    nextPageTitle: 'Next page',
    empFallback: 'Employee',
    modalPresetsLbl: 'Quick Presets:',
    notesOptLbl: 'Notes (Optional)',
    notesPh: 'e.g. Late arrival approved, special event',
    savingBtn: 'Saving...',
    saveHoursBtn: 'Save Hours',
    markEmpOffBtn: 'Mark as Off',
    cancelBtn: 'Cancel'
  }
};

export default function DailyShiftPlanner({ tenant, themeColor }) {
  const { language, t } = useTranslation();
  const c = PLANNER_COPY[language] || PLANNER_COPY.fr;

  const getTodayStr = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [dateMode, setDateMode] = useState('single');
  const [selectedDates, setSelectedDates] = useState([getTodayStr()]);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [employees, setEmployees] = useState([]);
  const [dailyShifts, setDailyShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const [selectedEmpIds, setSelectedEmpIds] = useState([]);

  const [bulkStartTime, setBulkStartTime] = useState('09:00');
  const [bulkEndTime, setBulkEndTime] = useState('17:30');
  const [bulkShiftType, setBulkShiftType] = useState('DAY');
  const [bulkAutoClose, setBulkAutoClose] = useState(false);
  const [bulkNotes, setBulkNotes] = useState('');
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  const [individualModalOpen, setIndividualModalOpen] = useState(false);
  const [individualEmp, setIndividualEmp] = useState(null);
  const [individualShift, setIndividualShift] = useState(null);
  const [indStartTime, setIndStartTime] = useState('09:00');
  const [indEndTime, setIndEndTime] = useState('17:30');
  const [indShiftType, setIndShiftType] = useState('DAY');
  const [indAutoClose, setIndAutoClose] = useState(false);
  const [indNotes, setIndNotes] = useState('');
  const [indSubmitting, setIndSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  const SHIFT_PRESETS = [
    { label: '08:00 - 16:00 (8h)', start: '08:00', end: '16:00', type: 'DAY' },
    { label: '09:00 - 17:30 (8.5h)', start: '09:00', end: '17:30', type: 'DAY' },
    { label: '10:00 - 22:00 (12h)', start: '10:00', end: '22:00', type: 'DAY' },
    { label: `14:00 - 22:30 (${c.presetShift2})`, start: '14:00', end: '22:30', type: 'DAY' },
    { label: `20:00 - 04:00 (${c.presetNight})`, start: '20:00', end: '04:00', type: 'NIGHT' }
  ];

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchDayData = async () => {
    setLoading(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const [empRes, shiftsRes] = await Promise.all([
        fetch(`${baseUrl}/api/tenants/${tenant.id}/employees`),
        fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts?start_date=${selectedDate}&end_date=${selectedDate}`)
      ]);

      if (empRes.ok) {
        const empData = await empRes.json();
        setEmployees(empData);
      }
      if (shiftsRes.ok) {
        const shiftsData = await shiftsRes.json();
        setDailyShifts(shiftsData);
      }
    } catch (err) {
      console.error('Error loading planner data:', err);
      showToast(c.loadErr, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDayData();
    setSelectedEmpIds([]);
  }, [selectedDate, tenant.id]);

  useEffect(() => {
    if (!individualModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIndividualModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [individualModalOpen]);

  const handlePrevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${day}`);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${day}`);
  };

  const handleSetToday = () => {
    setSelectedDate(getTodayStr());
  };

  const formatSelectedDateHuman = () => {
    if (!selectedDate) return '';
    const d = new Date(selectedDate + 'T00:00:00');
    const dayName = d.toLocaleDateString(c.locale, { weekday: 'long' });
    const capitalizedDay = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    const dayNumber = d.getDate();
    const monthName = d.toLocaleDateString(c.locale, { month: 'long' });
    const year = d.getFullYear();
    return `${capitalizedDay}, ${dayNumber} ${monthName} ${year}`;
  };

  const availableRoles = useMemo(() => {
    const roles = new Set();
    employees.forEach(emp => {
      if (emp.job_title && emp.job_title.trim() !== '') {
        roles.add(emp.job_title.trim());
      }
    });
    return Array.from(roles).sort();
  }, [employees]);

  const shiftMap = useMemo(() => {
    const map = new Map();
    dailyShifts.forEach(shift => {
      map.set(shift.employee_id, shift);
    });
    return map;
  }, [dailyShifts]);

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const fullName = `${emp.first_name || ''} ${emp.last_name || ''}`.toLowerCase();
      const idVal = (emp.cnp || '').toLowerCase();
      const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || idVal.includes(searchQuery.toLowerCase());

      const matchesRole = selectedRole === 'ALL' || (emp.job_title || '').trim() === selectedRole;

      const hasShift = shiftMap.has(emp.id);
      let matchesStatus = true;
      if (selectedStatusFilter === 'SCHEDULED') matchesStatus = hasShift;
      if (selectedStatusFilter === 'OFF') matchesStatus = !hasShift;

      return matchesSearch && matchesRole && matchesStatus;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'name') {
        const nameA = `${a.first_name || ''} ${a.last_name || ''}`.toLowerCase();
        const nameB = `${b.first_name || ''} ${b.last_name || ''}`.toLowerCase();
        comparison = nameA.localeCompare(nameB, c.locale);
      } else if (sortField === 'role') {
        const roleA = (a.job_title || '').toLowerCase();
        const roleB = (b.job_title || '').toLowerCase();
        comparison = roleA.localeCompare(roleB, c.locale);
      } else if (sortField === 'status') {
        const shiftA = shiftMap.get(a.id);
        const shiftB = shiftMap.get(b.id);
        const valA = shiftA ? shiftA.start_time : '99:99';
        const valB = shiftB ? shiftB.start_time : '99:99';
        comparison = valA.localeCompare(valB);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [employees, searchQuery, selectedRole, selectedStatusFilter, sortField, sortDirection, shiftMap, c.locale]);

  const totalRecords = filteredEmployees.length;
  const totalPages = Math.ceil(totalRecords / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * rowsPerPage;
  const currentEmployees = filteredEmployees.slice(startIndex, startIndex + rowsPerPage);

  const scheduledCount = employees.filter(emp => shiftMap.has(emp.id)).length;
  const offCount = Math.max(0, employees.length - scheduledCount);

  const handleToggleSelectAll = () => {
    if (selectedEmpIds.length === filteredEmployees.length && filteredEmployees.length > 0) {
      setSelectedEmpIds([]);
    } else {
      setSelectedEmpIds(filteredEmployees.map(e => e.id));
    }
  };

  const handleToggleSelectEmployee = (empId) => {
    setSelectedEmpIds(prev =>
      prev.includes(empId) ? prev.filter(id => id !== empId) : [...prev, empId]
    );
  };

  const applyPresetToBulk = (preset) => {
    setBulkStartTime(preset.start);
    setBulkEndTime(preset.end);
    setBulkShiftType(preset.type);
  };

  const prevCalendarMonth = () => {
    setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const nextCalendarMonth = () => {
    setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDayOfWeek = (firstDay.getDay() + 6) % 7;
    const totalDays = lastDay.getDate();

    const days = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dayNumber: d, dateStr: dayStr });
    }
    return days;
  }, [calendarMonth]);

  const toggleSelectDate = (dateStr) => {
    setSelectedDates(prev =>
      prev.includes(dateStr)
        ? (prev.length > 1 ? prev.filter(d => d !== dateStr) : prev)
        : [...prev, dateStr].sort()
    );
  };

  const selectCurrentWeekDays = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(today.setDate(diff));
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    }
    setSelectedDates(dates);
  };

  const selectWorkDays = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(today.setDate(diff));
    const dates = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    }
    setSelectedDates(dates);
  };

  const selectWeekendDays = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(today.setDate(diff));
    const dates = [];
    for (let i = 5; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    }
    setSelectedDates(dates);
  };

  const handleBulkAssign = async () => {
    if (selectedEmpIds.length === 0) return;
    if (!bulkStartTime || !bulkEndTime) {
      showToast(c.selectTimesErr, 'error');
      return;
    }

    if (dateMode === 'multiple' && selectedDates.length === 0) {
      showToast(c.selectDayErr, 'error');
      return;
    }

    setBulkSubmitting(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const payload = {
        employee_ids: selectedEmpIds,
        start_time: bulkStartTime,
        end_time: bulkEndTime,
        shift_type: bulkShiftType,
        auto_close: bulkAutoClose,
        notes: bulkNotes || null
      };

      if (dateMode === 'multiple') {
        payload.dates = selectedDates;
      } else {
        payload.date = selectedDate;
      }

      const response = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || c.bulkAssignErr);
      }

      const totalCreated = dateMode === 'multiple' ? selectedEmpIds.length * selectedDates.length : selectedEmpIds.length;
      showToast(c.bulkAssignOk(bulkStartTime, bulkEndTime, totalCreated));
      setSelectedEmpIds([]);
      await fetchDayData();
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setBulkSubmitting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedEmpIds.length === 0) return;

    setBulkSubmitting(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const payload = {
        employee_ids: selectedEmpIds
      };

      if (dateMode === 'multiple') {
        payload.dates = selectedDates;
      } else {
        payload.date = selectedDate;
      }

      const response = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/bulk-delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || c.bulkDelErr);
      }

      showToast(c.bulkDelOk);
      setSelectedEmpIds([]);
      await fetchDayData();
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setBulkSubmitting(false);
    }
  };

  const openIndividualEdit = (employee) => {
    const shift = shiftMap.get(employee.id);
    setIndividualEmp(employee);
    setIndividualShift(shift || null);
    if (shift) {
      setIndStartTime(shift.start_time?.substring(0, 5) || '09:00');
      setIndEndTime(shift.end_time?.substring(0, 5) || '17:30');
      setIndShiftType(shift.shift_type || 'DAY');
      setIndAutoClose(shift.auto_close === true);
      setIndNotes(shift.notes || '');
    } else {
      setIndStartTime('09:00');
      setIndEndTime('17:30');
      setIndShiftType('DAY');
      setIndAutoClose(false);
      setIndNotes('');
    }
    setIndividualModalOpen(true);
  };

  const handleSaveIndividualShift = async (e) => {
    e.preventDefault();
    if (!individualEmp) return;
    if (!indStartTime || !indEndTime) {
      showToast(c.timesRequiredErr, 'error');
      return;
    }

    setIndSubmitting(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const payload = {
        employee_id: individualEmp.id,
        date: selectedDate,
        start_time: indStartTime,
        end_time: indEndTime,
        shift_type: indShiftType,
        auto_close: indAutoClose,
        notes: indNotes || null
      };

      const url = individualShift
        ? `${baseUrl}/api/tenants/${tenant.id}/shifts/${individualShift.id}`
        : `${baseUrl}/api/tenants/${tenant.id}/shifts`;

      const response = await fetch(url, {
        method: individualShift ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || c.saveShiftErr);
      }

      showToast(c.saveShiftOk(`${individualEmp.first_name} ${individualEmp.last_name}`.trim(), indStartTime, indEndTime));
      setIndividualModalOpen(false);
      await fetchDayData();
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setIndSubmitting(false);
    }
  };

  const handleDeleteIndividualShift = async () => {
    if (!individualShift) return;

    setIndSubmitting(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const response = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/${individualShift.id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || c.delShiftErr);
      }

      showToast(c.delShiftOk);
      setIndividualModalOpen(false);
      await fetchDayData();
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setIndSubmitting(false);
    }
  };

  const handleExportExcel = () => {
    const exportRows = filteredEmployees.map((emp, index) => {
      const shift = shiftMap.get(emp.id);
      return {
        [c.excelNum]: index + 1,
        [c.excelName]: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
        [c.excelId]: emp.cnp || '',
        [c.excelRole]: emp.job_title || c.excelNoRole,
        [c.excelDate]: selectedDate,
        [c.excelSchedule]: shift ? `${shift.start_time.substring(0, 5)} - ${shift.end_time.substring(0, 5)}` : c.excelOff,
        [c.excelType]: shift ? (shift.shift_type === 'DAY' ? c.excelDay : c.excelNight) : '-',
        [c.excelSeen]: shift ? (shift.seen_at ? c.excelYes : c.excelNo) : '-',
        [c.excelNotes]: shift?.notes || ''
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, c.excelSheet);
    XLSX.writeFile(workbook, `${c.excelFilePrefix}_${selectedDate}.xlsx`);
    showToast(c.excelOk);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <div className="space-y-6 w-full">
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className={`px-5 py-3 rounded-full text-sm font-bold shadow-xl flex items-center gap-2.5 text-white ${
            toastMessage.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
          }`}>
            {toastMessage.type === 'error' ? <AlertCircle size={18} /> : <Check size={18} />}
            <span>{toastMessage.message}</span>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {c.workModeLbl}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
              {dateMode === 'single' ? c.titleSingle : c.titleMulti}
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setDateMode('single')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full font-bold text-xs transition-all border shadow-xs whitespace-nowrap shrink-0 cursor-pointer ${
                dateMode === 'single'
                  ? 'ui-accent-solid border-transparent'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Calendar size={14} />
              <span>{c.btnSingleDay}</span>
            </button>

            <button
              type="button"
              onClick={() => setDateMode('multiple')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full font-bold text-xs transition-all border shadow-xs whitespace-nowrap shrink-0 cursor-pointer ${
                dateMode === 'multiple'
                  ? 'ui-accent-solid border-transparent'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Layers size={14} />
              <span>{c.btnMultiDay}</span>
            </button>
          </div>
        </div>

        {dateMode === 'single' ? (
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto">
              <div className="inline-flex items-center bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 p-1 shadow-inner">
                <button
                  onClick={handlePrevDay}
                  aria-label={c.prevDayTitle}
                  className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-full transition-colors text-slate-600 dark:text-slate-300 cursor-pointer"
                  title={c.prevDayTitle}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={handleSetToday}
                  className={`px-3 py-1 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDate === getTodayStr()
                      ? 'ui-accent-solid shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {c.todayBtn}
                </button>
                <button
                  onClick={handleNextDay}
                  aria-label={c.nextDayTitle}
                  className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-full transition-colors text-slate-600 dark:text-slate-300 cursor-pointer"
                  title={c.nextDayTitle}
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-xs cursor-pointer"
                />
              </div>

              <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 pl-1">
                <span>{formatSelectedDateHuman()}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full lg:w-auto justify-start lg:justify-end flex-wrap">
              <div className="px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                <Users size={14} className="text-slate-400" />
                <span>{c.totalLbl} <strong className="text-slate-900 dark:text-white tabular-nums">{employees.length}</strong></span>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0">
                <Clock size={14} className="text-emerald-600" />
                <span>{c.scheduledLbl} <strong className="tabular-nums">{scheduledCount}</strong></span>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0">
                <span>{c.offLbl} <strong className="tabular-nums">{offCount}</strong></span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={prevCalendarMonth}
                  className="p-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="font-black text-slate-800 dark:text-white text-base min-w-[170px] text-center">
                  {calendarMonth.toLocaleDateString(c.locale, { month: 'long', year: 'numeric' }).toUpperCase()}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={nextCalendarMonth}
                  className="p-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={selectCurrentWeekDays}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.btnFullWeek}
                </button>
                <button
                  type="button"
                  onClick={selectWorkDays}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.btnWorkDays}
                </button>
                <button
                  type="button"
                  onClick={selectWeekendDays}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.btnWeekend}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDates([])}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/30 dark:hover:bg-red-950/50 dark:text-red-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.btnClearDates}
                </button>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/30 p-2">
              <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] uppercase tracking-wider text-slate-400 py-1 border-b border-slate-200 dark:border-slate-700 mb-1">
                {c.weekdaysShort.map((wd, idx) => (
                  <div key={idx} className={idx >= 5 ? 'text-amber-600' : ''}>{wd}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((item, idx) => {
                  if (!item) {
                    return <div key={`empty-${idx}`} className="h-10 sm:h-12" />;
                  }

                  const isSelected = selectedDates.includes(item.dateStr);
                  const isToday = item.dateStr === getTodayStr();

                  return (
                    <button
                      key={item.dateStr}
                      type="button"
                      onClick={() => toggleSelectDate(item.dateStr)}
                      className={`h-10 sm:h-12 rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all relative cursor-pointer ${
                        isSelected
                          ? 'ui-accent-solid shadow-xs scale-[0.98]'
                          : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60'
                      }`}
                    >
                      <span className="tabular-nums">{item.dayNumber}</span>
                      {isToday && (
                        <span className={`text-[8px] font-black uppercase tracking-tighter ${isSelected ? 'opacity-90' : 'ui-accent-text'}`}>
                          {c.todayBtn}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
              <span className="font-bold">
                {c.selectedDaysCount(selectedDates.length)}
              </span>
              <span className="font-medium text-slate-500 truncate max-w-lg">
                {selectedDates.slice(0, 8).map(d => new Date(d + 'T00:00:00').toLocaleDateString(c.locale, { day: 'numeric', month: 'short' })).join(', ')}
                {selectedDates.length > 8 ? c.moreDaysSuffix(selectedDates.length - 8) : ''}
              </span>
            </div>
          </div>
        )}
      </div>

      {selectedEmpIds.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border-2 border-primary-500/40 dark:border-primary-500/30 p-4 sm:p-6 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center font-black text-sm tabular-nums shrink-0">
                  {selectedEmpIds.length}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    {c.bulkAssignTitle(selectedEmpIds.length, dateMode === 'multiple', selectedDates.length)}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {c.bulkAssignSub}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedEmpIds([])}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {c.clearSelectionBtn}
              </button>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                {c.presetsLbl}
              </span>
              <div className="flex flex-wrap gap-2">
                {SHIFT_PRESETS.map((preset, idx) => {
                  const isCurrent = bulkStartTime === preset.start && bulkEndTime === preset.end && bulkShiftType === preset.type;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyPresetToBulk(preset)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border whitespace-nowrap shrink-0 cursor-pointer ${
                        isCurrent
                          ? 'ui-accent-solid border-[var(--tenant-accent)] shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-1">
              <div className="md:col-span-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.startTimeLbl}
                </label>
                <input
                  type="time"
                  value={bulkStartTime}
                  onChange={(e) => setBulkStartTime(e.target.value)}
                  className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none shadow-xs"
                />
              </div>

              <div className="md:col-span-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.endTimeLbl}
                </label>
                <input
                  type="time"
                  value={bulkEndTime}
                  onChange={(e) => setBulkEndTime(e.target.value)}
                  className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none shadow-xs"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.shiftTypeLbl}
                </label>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700 h-10">
                  <button
                    type="button"
                    onClick={() => setBulkShiftType('DAY')}
                    className={`flex-1 flex items-center justify-center gap-1 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      bulkShiftType === 'DAY'
                        ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title={c.dayTitle}
                  >
                    <Sun size={14} /> <span>{c.excelDay}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkShiftType('NIGHT')}
                    className={`flex-1 flex items-center justify-center gap-1 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      bulkShiftType === 'NIGHT'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title={c.nightTitle}
                  >
                    <Moon size={14} /> <span>{c.excelNight}</span>
                  </button>
                </div>
              </div>

              <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/40 px-4 py-2.5 rounded-2xl border border-slate-200/70 dark:border-slate-700/70">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {c.autoCloseTitle}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {c.autoCloseDesc(bulkEndTime || '--:--')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {bulkAutoClose ? c.yes : c.no}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={bulkAutoClose}
                    onClick={() => setBulkAutoClose(prev => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      bulkAutoClose ? '' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                    style={bulkAutoClose ? { backgroundColor: 'var(--tenant-accent)' } : undefined}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        bulkAutoClose ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="md:col-span-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={bulkSubmitting}
                  onClick={handleBulkAssign}
                  className="ui-btn-primary flex-1 h-10 px-5 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check size={16} />
                  <span>
                    {bulkSubmitting
                      ? c.applying
                      : dateMode === 'multiple'
                        ? c.validateMultiBtn(selectedEmpIds.length, selectedDates.length)
                        : c.validateSingleBtn(selectedEmpIds.length)}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={bulkSubmitting}
                  onClick={handleBulkDelete}
                  className="h-10 px-4 rounded-full bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 dark:bg-slate-800 dark:hover:bg-red-950/40 dark:text-slate-300 dark:hover:text-red-400 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title={c.markOffTitle}
                >
                  {c.markOffBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={c.searchPh}
              className="w-full pl-10 pr-24 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
            />
            {searchQuery.trim() !== '' && (
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 pointer-events-none transition-opacity duration-200 tabular-nums">
                {c.ofTotal(filteredEmployees.length, employees.length)}
              </span>
            )}
          </div>

          <div className="relative">
            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 pr-8 h-10 text-base sm:text-sm font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-xs cursor-pointer appearance-none"
            >
              <option value="ALL">{c.allRolesOpt(availableRoles.length)}</option>
              {availableRoles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={selectedStatusFilter}
              onChange={(e) => {
                setSelectedStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 pr-8 h-10 text-base sm:text-sm font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-xs cursor-pointer appearance-none"
            >
              <option value="ALL">{c.allEmpsOpt(employees.length)}</option>
              <option value="SCHEDULED">{c.scheduledOpt(scheduledCount)}</option>
              <option value="OFF">{c.offOpt(offCount)}</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <button
          onClick={handleExportExcel}
          className="h-10 px-5 rounded-full bg-green-600 hover:bg-green-700 text-white text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileSpreadsheet size={16} />
          <span>{c.exportExcelBtn}</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <div className="text-sm font-bold animate-pulse">{c.loadingList}</div>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <Users size={36} className="mx-auto mb-3 text-slate-400 opacity-60" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{c.emptyList}</p>
            <p className="text-xs mt-1 text-slate-400">{c.emptyResetHint}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-10 text-center">
                    <button
                      type="button"
                      onClick={handleToggleSelectAll}
                      aria-label={selectedEmpIds.length === filteredEmployees.length ? c.deselectAllTitle : c.selectAllTitle}
                      className="p-1 hover:text-primary-600 transition-colors text-slate-400 flex items-center justify-center cursor-pointer"
                      title={selectedEmpIds.length === filteredEmployees.length ? c.deselectAllTitle : c.selectAllTitle}
                    >
                      {selectedEmpIds.length > 0 && selectedEmpIds.length === filteredEmployees.length ? (
                        <CheckSquare size={18} className="text-primary-600" />
                      ) : (
                        <Square size={18} />
                      )}
                    </button>
                  </th>

                  <th className="py-3 px-3 w-16 text-center">{c.thNum}</th>

                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{c.thEmp}</span>
                      <ArrowUpDown size={12} className={sortField === 'name' ? 'text-primary-600' : 'opacity-40'} />
                    </div>
                  </th>

                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors"
                    onClick={() => handleSort('role')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{c.thRole}</span>
                      <ArrowUpDown size={12} className={sortField === 'role' ? 'text-primary-600' : 'opacity-40'} />
                    </div>
                  </th>

                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{c.thSchedule(selectedDate)}</span>
                      <ArrowUpDown size={12} className={sortField === 'status' ? 'text-primary-600' : 'opacity-40'} />
                    </div>
                  </th>

                  <th className="py-3 px-4 text-right">{c.thAdjust}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {currentEmployees.map((emp, idx) => {
                  const shift = shiftMap.get(emp.id);
                  const isSelected = selectedEmpIds.includes(emp.id);
                  const rowNumber = startIndex + idx + 1;

                  return (
                    <tr
                      key={emp.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group ${
                        isSelected ? 'bg-[var(--tenant-accent-soft)]' : ''
                      }`}
                    >
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleSelectEmployee(emp.id)}
                          aria-label={emp.first_name || 'Select'}
                          className="p-1 hover:text-primary-600 transition-colors text-slate-400 flex items-center justify-center mx-auto cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare size={18} className="text-primary-600" />
                          ) : (
                            <Square size={18} />
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-3 text-center text-xs font-bold text-slate-400 tabular-nums">
                        {rowNumber}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-black text-slate-600 dark:text-slate-300 shrink-0 overflow-hidden">
                            {emp.avatar_path && !emp.avatar_path.includes('default-avatar') ? (
                              <img
                                src={emp.avatar_path.startsWith('http') ? emp.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${emp.avatar_path}`}
                                alt=""
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'inline';
                                }}
                              />
                            ) : null}
                            <span style={emp.avatar_path && !emp.avatar_path.includes('default-avatar') ? { display: 'none' } : {}}>
                              {`${emp.first_name?.[0] || '?'}${emp.last_name?.[0] || ''}`.toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                              {emp.first_name} {emp.last_name}
                            </div>
                            {emp.cnp && (
                              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
                                {c.idPrefix}: {emp.cnp}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {emp.job_title || c.excelNoRole}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {shift ? (
                          <div
                            onClick={() => openIndividualEdit(emp)}
                            className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-primary-400 dark:hover:border-primary-500 cursor-pointer transition-all shadow-2xs group/chip whitespace-nowrap shrink-0"
                            title={c.clickToEditTitle}
                          >
                            <span className="text-xs font-black text-slate-800 dark:text-white tabular-nums">
                              {shift.start_time.substring(0, 5)} - {shift.end_time.substring(0, 5)}
                            </span>

                            {shift.shift_type === 'DAY' ? (
                              <Sun size={13} className="text-amber-500" title={c.dayTitle} />
                            ) : (
                              <Moon size={13} className="text-slate-500 dark:text-slate-300" title={c.nightTitle} />
                            )}

                            {shift.auto_close && (
                              <span
                                className="ui-accent-badge text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0"
                                title={c.autoBadgeTitle}
                              >
                                {c.autoBadge}
                              </span>
                            )}

                            <div title={shift.seen_at ? c.seenTitle : c.unseenTitle}>
                              {shift.seen_at ? (
                                <Eye size={13} className="text-emerald-500" />
                              ) : (
                                <EyeOff size={13} className="text-slate-400" />
                              )}
                            </div>

                            {shift.notes && (
                              <span className="text-[10px] text-slate-400 italic max-w-[120px] truncate">
                                &bull; {shift.notes}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-slate-400 italic">
                            {c.excelOff}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openIndividualEdit(emp)}
                          className="h-8 px-3.5 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700 hover:border-primary-500 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-primary-600 dark:hover:text-primary-400 transition-all shadow-2xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Edit3 size={13} />
                          <span>{c.editHoursBtn}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredEmployees.length > 0 && (
          <div className="px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <span className="whitespace-nowrap">{c.rowsPerPageLbl}</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-base sm:text-xs font-bold focus:ring-1 focus:ring-primary-500 outline-none cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="ml-2 font-medium text-slate-500 tabular-nums whitespace-nowrap">
                {c.showingRange(totalRecords === 0 ? 0 : startIndex + 1, Math.min(startIndex + rowsPerPage, totalRecords), totalRecords)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                disabled={validPage <= 1}
                aria-label={c.prevPageTitle}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="p-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title={c.prevPageTitle}
              >
                <ChevronLeft size={16} />
              </button>

              <span className="px-3 py-1 font-bold text-slate-700 dark:text-white tabular-nums">
                {validPage} / {totalPages}
              </span>

              <button
                disabled={validPage >= totalPages}
                aria-label={c.nextPageTitle}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="p-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title={c.nextPageTitle}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {individualModalOpen && individualEmp && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIndividualModalOpen(false);
          }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150 overscroll-contain">
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-sm font-black text-slate-700 dark:text-slate-200 overflow-hidden shrink-0">
                  {individualEmp.avatar_path && !individualEmp.avatar_path.includes('default-avatar') ? (
                    <img
                      src={individualEmp.avatar_path.startsWith('http') ? individualEmp.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${individualEmp.avatar_path}`}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'inline';
                      }}
                    />
                  ) : null}
                  <span style={individualEmp.avatar_path && !individualEmp.avatar_path.includes('default-avatar') ? { display: 'none' } : {}}>
                    {`${individualEmp.first_name?.[0] || '?'}${individualEmp.last_name?.[0] || ''}`.toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">
                    {individualEmp.first_name} {individualEmp.last_name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {individualEmp.job_title || c.empFallback} &bull; {formatSelectedDateHuman()}
                  </p>
                </div>
              </div>
              <button
                aria-label={t('close')}
                onClick={() => setIndividualModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveIndividualShift} className="p-6 space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  {c.modalPresetsLbl}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SHIFT_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setIndStartTime(preset.start);
                        setIndEndTime(preset.end);
                        setIndShiftType(preset.type);
                      }}
                      className="px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                    >
                      {preset.start} - {preset.end}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {c.startTimeLbl}
                  </label>
                  <input
                    type="time"
                    required
                    value={indStartTime}
                    onChange={(e) => setIndStartTime(e.target.value)}
                    className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none shadow-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {c.endTimeLbl}
                  </label>
                  <input
                    type="time"
                    required
                    value={indEndTime}
                    onChange={(e) => setIndEndTime(e.target.value)}
                    className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.shiftTypeLbl}
                </label>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700 h-10">
                  <button
                    type="button"
                    onClick={() => setIndShiftType('DAY')}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      indShiftType === 'DAY'
                        ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sun size={14} /> <span>{c.dayTitle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndShiftType('NIGHT')}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      indShiftType === 'NIGHT'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Moon size={14} /> <span>{c.nightTitle}</span>
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-white block">
                      {c.autoCloseTitle}
                    </label>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {c.autoCloseDesc(indEndTime || '--:--')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {indAutoClose ? c.yes : c.no}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={indAutoClose}
                      onClick={() => setIndAutoClose(prev => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        indAutoClose ? '' : 'bg-slate-300 dark:bg-slate-600'
                      }`}
                      style={indAutoClose ? { backgroundColor: 'var(--tenant-accent)' } : undefined}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          indAutoClose ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.notesOptLbl}
                </label>
                <input
                  type="text"
                  value={indNotes}
                  onChange={(e) => setIndNotes(e.target.value)}
                  placeholder={c.notesPh}
                  className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none shadow-xs"
                />
              </div>

              <div className="pt-3 flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={indSubmitting}
                  className="ui-btn-primary w-full h-10 px-5 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check size={16} />
                  <span>{indSubmitting ? c.savingBtn : c.saveHoursBtn}</span>
                </button>

                <div className="flex gap-2">
                  {individualShift && (
                    <button
                      type="button"
                      disabled={indSubmitting}
                      onClick={handleDeleteIndividualShift}
                      className="flex-1 h-10 px-4 rounded-full bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/30 dark:hover:bg-red-950/50 dark:text-red-400 text-xs font-bold border border-red-200 dark:border-red-900 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Trash2 size={14} />
                      <span>{c.markEmpOffBtn}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIndividualModalOpen(false)}
                    className="flex-1 h-10 px-4 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {c.cancelBtn}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
