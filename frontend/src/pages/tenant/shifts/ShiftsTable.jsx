import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar, Clock, Check, Search, FileSpreadsheet, Edit3, Trash2,
  Sun, Moon, Users, CheckSquare, Square, X, AlertCircle,
  ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight
} from 'lucide-react';
import * as XLSX from 'xlsx';
import ConfirmModal from '../../../components/ConfirmModal';
import { useTranslation } from '../../../utils/i18n.jsx';

const SHIFTS_TBL_COPY = {
  fr: {
    locale: 'fr-BE',
    loadErr: 'Erreur lors du chargement des postes',
    delRemovedErr: 'Erreur lors de la suppression des employés retirés du poste.',
    updateErr: 'Erreur lors de la mise à jour du poste.',
    saveOk: 'Le poste a été enregistré avec succès !',
    bulkUpdateErr: 'Erreur lors de la mise à jour en masse des postes',
    bulkUpdateOk: (sCount, gCount) => `${sCount} affectations (dans ${gCount} groupes) mises à jour !`,
    dupErr: 'Erreur lors de la duplication des postes',
    dupOk: (dateStr, count) => `Le poste a été dupliqué le ${dateStr} pour ${count} employés.`,
    delErr: 'Erreur lors de la suppression des postes',
    delOk: (n) => `${n} affectations supprimées avec succès.`,
    excelNum: 'N°',
    excelDate: 'Date',
    excelRange: 'Créneau horaire',
    excelType: 'Type',
    excelCount: 'Nb employés',
    excelEmployees: 'Employés',
    excelNotes: 'Notes',
    excelSheet: 'Tableau Postes',
    excelFilePrefix: 'Tableau_Postes',
    excelOk: 'Le fichier Excel a été téléchargé avec succès !',
    title: 'Tableau des postes planifiés',
    subtitle: 'Visualisez, modifiez ou supprimez vos postes individuellement ou en masse.',
    periodToday: 'Aujourd’hui',
    periodWeek: 'Cette semaine',
    periodMonth: 'Ce mois-ci',
    periodCustom: 'Période personnalisée',
    toSeparator: 'au',
    selectedGroupsCount: (n) => `${n} ${n === 1 ? 'poste sélectionné' : 'postes sélectionnés'}`,
    selectedGroupsHint: 'Modifiez les horaires en masse ou supprimez la sélection en un clic.',
    bulkEditBtn: 'Modifier heures en masse',
    deleteCountBtn: (n) => `Supprimer (${n})`,
    cancelBtn: 'Annuler',
    searchPh: 'Rechercher par nom, NISS ou note...',
    ofTotal: (f, t) => `${f} sur ${t}`,
    allEmpsOpt: (n) => `Tous les employés (${n})`,
    allRolesOpt: (n) => `Toutes les fonctions (${n})`,
    exportExcelBtn: 'Exporter Excel',
    loadingShifts: 'Chargement des postes...',
    emptyShifts: 'Aucun poste enregistré pour ces critères.',
    emptyHint: 'Modifiez la période ou réinitialisez la recherche.',
    selectAllTitle: 'Tout sélectionner',
    deselectAllTitle: 'Tout désélectionner',
    thNum: 'N°',
    thDate: 'Date',
    thRange: 'Horaire',
    thType: 'Type',
    thEmps: 'Employés',
    thNotes: 'Notes',
    thActions: 'Actions',
    autoBadgeTitle: 'Fermeture automatique à la fin du poste',
    autoBadge: 'Auto',
    dayLabel: 'Jour',
    nightLabel: 'Nuit',
    empSingular: 'Employé',
    empPlural: 'Employés',
    editShiftTitle: 'Modifier le poste',
    dupShiftTitle: 'Dupliquer le poste',
    delShiftTitle: 'Supprimer le poste',
    rowsPerPageLbl: 'Lignes par page :',
    showingRange: (s, e, t) => `Affichage ${s}–${e} sur ${t}`,
    prevPageTitle: 'Page précédente',
    nextPageTitle: 'Page suivante',
    modalEditTitle: (d) => `Modifier le poste (${d})`,
    startTimeLbl: 'Heure de début',
    endTimeLbl: 'Heure de fin',
    shiftTypeLbl: 'Type de poste',
    dayShiftBtn: 'Poste de jour',
    nightShiftBtn: 'Poste de nuit',
    autoCloseTitle: 'Fermeture automatique en fin de poste',
    autoCloseDescSingle: (t) => `Enregistre automatiquement la sortie à ${t} si l’employé n’a pas scanné.`,
    yes: 'Oui',
    no: 'Non',
    notesOptLbl: 'Notes (Optionnel)',
    empsInShiftLbl: 'Employés sur ce poste',
    empNumFallback: (id) => `Employé #${id}`,
    removeEmpTitle: 'Retirer l’employé de ce poste',
    allRemovedWarn: 'Tous les employés ont été retirés. Le poste sera supprimé.',
    savingBtn: 'Enregistrement...',
    saveBtn: 'Enregistrer',
    bulkModalTitle: (n) => `Modifier les horaires de ${n} postes`,
    newStartLbl: 'Nouvelle heure début',
    newEndLbl: 'Nouvelle heure fin',
    autoCloseDescBulk: (t, n) => `Enregistre la sortie à ${t} pour les ${n} groupes sélectionnés.`,
    newNotesLbl: 'Nouvelles notes (Optionnel)',
    newNotesPh: 'Appliqué à tous les postes sélectionnés',
    applyingBtn: 'Application...',
    applyToCountBtn: (n) => `Appliquer à ${n} postes`,
    confirmBulkTitle: (n) => `Supprimer ${n} postes`,
    confirmSingleTitle: 'Supprimer le poste',
    confirmBulkMsg: (n) => `Voulez-vous vraiment supprimer les ${n} postes sélectionnés ? Cette action est irréversible.`,
    confirmSingleMsg: 'Voulez-vous vraiment supprimer ce poste ? Cette action est irréversible.',
    confirmBulkBtn: (n) => `Supprimer ${n} postes`,
    confirmSingleBtn: 'Supprimer le poste',
    dupModalTitle: 'Dupliquer le poste',
    dupModalDescPre: 'Le poste du',
    dupModalDescMid: 'avec',
    dupModalDescEnd: 'sera copié à une nouvelle date.',
    chooseNewDateLbl: 'Choisir la nouvelle date',
    duplicatingBtn: 'Duplication...',
    duplicateBtn: 'Dupliquer le poste'
  },
  nl: {
    locale: 'nl-BE',
    loadErr: 'Fout bij het laden van de diensten',
    delRemovedErr: 'Fout bij verwijderen van werknemers uit de dienst.',
    updateErr: 'Fout bij het bijwerken van de dienst.',
    saveOk: 'Dienst succesvol opgeslagen!',
    bulkUpdateErr: 'Fout bij het in bulk bijwerken van diensten',
    bulkUpdateOk: (sCount, gCount) => `${sCount} individuele diensten (uit ${gCount} groepen) bijgewerkt!`,
    dupErr: 'Fout bij het dupliceren van diensten',
    dupOk: (dateStr, count) => `Dienst gedupliceerd naar ${dateStr} voor ${count} medewerkers.`,
    delErr: 'Fout bij het verwijderen van diensten',
    delOk: (n) => `${n} diensten succesvol verwijderd.`,
    excelNum: 'Nr.',
    excelDate: 'Datum',
    excelRange: 'Tijdslot',
    excelType: 'Type',
    excelCount: 'Aantal medew.',
    excelEmployees: 'Medewerkers',
    excelNotes: 'Opmerkingen',
    excelSheet: 'Dienstentabel',
    excelFilePrefix: 'Dienstentabel',
    excelOk: 'Excel-bestand succesvol gedownload!',
    title: 'Tabel geplande diensten',
    subtitle: 'Bekijk, bewerk of verwijder diensten individueel of in bulk.',
    periodToday: 'Vandaag',
    periodWeek: 'Deze week',
    periodMonth: 'Deze maand',
    periodCustom: 'Aangepast bereik',
    toSeparator: 'tot',
    selectedGroupsCount: (n) => `${n} ${n === 1 ? 'dienst geselecteerd' : 'diensten geselecteerd'}`,
    selectedGroupsHint: 'Pas tijden in bulk aan of verwijder geselecteerde diensten met één klik.',
    bulkEditBtn: 'Uren in bulk wijzigen',
    deleteCountBtn: (n) => `Verwijderen (${n})`,
    cancelBtn: 'Annuleren',
    searchPh: 'Zoek op naam, rijksregister of notitie...',
    ofTotal: (f, t) => `${f} van ${t}`,
    allEmpsOpt: (n) => `Alle medewerkers (${n})`,
    allRolesOpt: (n) => `Alle functies (${n})`,
    exportExcelBtn: 'Exporteer Excel',
    loadingShifts: 'Diensten laden...',
    emptyShifts: 'Geen diensten gevonden voor de geselecteerde filters.',
    emptyHint: 'Pas de periode of zoekfilters aan.',
    selectAllTitle: 'Alles selecteren',
    deselectAllTitle: 'Alles deselecteren',
    thNum: 'Nr.',
    thDate: 'Datum',
    thRange: 'Tijdslot',
    thType: 'Type dienst',
    thEmps: 'Medewerkers',
    thNotes: 'Notities',
    thActions: 'Acties',
    autoBadgeTitle: 'Automatisch sluiten op eindtijd',
    autoBadge: 'Auto',
    dayLabel: 'Dag',
    nightLabel: 'Nacht',
    empSingular: 'Werknemer',
    empPlural: 'Werknemers',
    editShiftTitle: 'Dienst bewerken',
    dupShiftTitle: 'Dienst dupliceren',
    delShiftTitle: 'Dienst verwijderen',
    rowsPerPageLbl: 'Rijen per pagina:',
    showingRange: (s, e, t) => `${s}–${e} van ${t} weergegeven`,
    prevPageTitle: 'Vorige pagina',
    nextPageTitle: 'Volgende pagina',
    modalEditTitle: (d) => `Dienst bewerken (${d})`,
    startTimeLbl: 'Begintijd',
    endTimeLbl: 'Eindtijd',
    shiftTypeLbl: 'Type dienst',
    dayShiftBtn: 'Dagdienst',
    nightShiftBtn: 'Nachtdienst',
    autoCloseTitle: 'Automatisch sluiten op eindtijd',
    autoCloseDescSingle: (t) => `Registreert automatisch uitklokken om ${t} als de medewerker niet gescand heeft.`,
    yes: 'Ja',
    no: 'Nee',
    notesOptLbl: 'Opmerkingen (Optioneel)',
    empsInShiftLbl: 'Medewerkers in deze dienst',
    empNumFallback: (id) => `Werknemer #${id}`,
    removeEmpTitle: 'Medewerker verwijderen uit dienst',
    allRemovedWarn: 'Alle medewerkers verwijderd. Deze dienst wordt gewist.',
    savingBtn: 'Opslaan...',
    saveBtn: 'Opslaan',
    bulkModalTitle: (n) => `Tijden wijzigen voor ${n} diensten`,
    newStartLbl: 'Nieuwe begintijd',
    newEndLbl: 'Nieuwe eindtijd',
    autoCloseDescBulk: (t, n) => `Registreert uitklokken om ${t} voor alle ${n} geselecteerde diensten.`,
    newNotesLbl: 'Nieuwe notities (Optioneel)',
    newNotesPh: 'Wordt toegepast op alle geselecteerde diensten',
    applyingBtn: 'Toepassen...',
    applyToCountBtn: (n) => `Toepassen op ${n} diensten`,
    confirmBulkTitle: (n) => `${n} diensten verwijderen`,
    confirmSingleTitle: 'Dienst verwijderen',
    confirmBulkMsg: (n) => `Weet u zeker dat u alle ${n} geselecteerde diensten wilt verwijderen? Dit is onomkeerbaar.`,
    confirmSingleMsg: 'Weet u zeker dat u deze dienst wilt verwijderen? Dit is onomkeerbaar.',
    confirmBulkBtn: (n) => `${n} diensten verwijderen`,
    confirmSingleBtn: 'Dienst verwijderen',
    dupModalTitle: 'Dienst dupliceren',
    dupModalDescPre: 'De dienst van',
    dupModalDescMid: 'met',
    dupModalDescEnd: 'wordt gekopieerd naar een nieuwe datum.',
    chooseNewDateLbl: 'Kies nieuwe datum',
    duplicatingBtn: 'Dupliceren...',
    duplicateBtn: 'Dienst dupliceren'
  },
  en: {
    locale: 'en-GB',
    loadErr: 'Error loading shifts',
    delRemovedErr: 'Error removing employees from shift.',
    updateErr: 'Error updating shift.',
    saveOk: 'Shift saved successfully!',
    bulkUpdateErr: 'Error bulk updating shifts',
    bulkUpdateOk: (sCount, gCount) => `${sCount} individual shifts (from ${gCount} groups) updated!`,
    dupErr: 'Error duplicating shift',
    dupOk: (dateStr, count) => `Shift duplicated to ${dateStr} for ${count} employees.`,
    delErr: 'Error deleting shifts',
    delOk: (n) => `${n} shifts deleted successfully.`,
    excelNum: 'No.',
    excelDate: 'Shift Date',
    excelRange: 'Time Slot',
    excelType: 'Shift Type',
    excelCount: 'Staff Count',
    excelEmployees: 'Employees',
    excelNotes: 'Notes',
    excelSheet: 'Scheduled Shifts',
    excelFilePrefix: 'Scheduled_Shifts',
    excelOk: 'Excel file downloaded successfully!',
    title: 'Scheduled Shifts Table',
    subtitle: 'View, bulk-edit, duplicate, or delete shift schedules.',
    periodToday: 'Today',
    periodWeek: 'This Week',
    periodMonth: 'This Month',
    periodCustom: 'Custom Range',
    toSeparator: 'to',
    selectedGroupsCount: (n) => `${n} ${n === 1 ? 'shift selected' : 'shifts selected'}`,
    selectedGroupsHint: 'Edit hours in bulk or delete selected shifts in one click.',
    bulkEditBtn: 'Bulk Edit Hours',
    deleteCountBtn: (n) => `Delete (${n})`,
    cancelBtn: 'Cancel',
    searchPh: 'Search by name, ID, or notes...',
    ofTotal: (f, t) => `${f} of ${t}`,
    allEmpsOpt: (n) => `All Employees (${n})`,
    allRolesOpt: (n) => `All Roles (${n})`,
    exportExcelBtn: 'Export Excel',
    loadingShifts: 'Loading shifts...',
    emptyShifts: 'No shifts found matching selected filters.',
    emptyHint: 'Try changing the date period or resetting search.',
    selectAllTitle: 'Select all',
    deselectAllTitle: 'Deselect all',
    thNum: 'No.',
    thDate: 'Date',
    thRange: 'Schedule',
    thType: 'Type',
    thEmps: 'Employees',
    thNotes: 'Notes',
    thActions: 'Actions',
    autoBadgeTitle: 'Shift auto-closes at end time',
    autoBadge: 'Auto',
    dayLabel: 'Day',
    nightLabel: 'Night',
    empSingular: 'Employee',
    empPlural: 'Employees',
    editShiftTitle: 'Edit shift',
    dupShiftTitle: 'Duplicate shift',
    delShiftTitle: 'Delete shift',
    rowsPerPageLbl: 'Rows per page:',
    showingRange: (s, e, t) => `Showing ${s}–${e} of ${t}`,
    prevPageTitle: 'Previous page',
    nextPageTitle: 'Next page',
    modalEditTitle: (d) => `Edit Shift (${d})`,
    startTimeLbl: 'Start Time',
    endTimeLbl: 'End Time',
    shiftTypeLbl: 'Shift Type',
    dayShiftBtn: 'Day Shift',
    nightShiftBtn: 'Night Shift',
    autoCloseTitle: 'Auto-close at shift end',
    autoCloseDescSingle: (t) => `Automatically logs clock-out at ${t} if the employee forgets to scan out.`,
    yes: 'Yes',
    no: 'No',
    notesOptLbl: 'Notes (Optional)',
    empsInShiftLbl: 'Employees in this shift',
    empNumFallback: (id) => `Employee #${id}`,
    removeEmpTitle: 'Remove employee from shift',
    allRemovedWarn: 'All employees removed. This shift will be deleted.',
    savingBtn: 'Saving...',
    saveBtn: 'Save',
    bulkModalTitle: (n) => `Update Hours for ${n} Shifts`,
    newStartLbl: 'New Start Time',
    newEndLbl: 'New End Time',
    autoCloseDescBulk: (t, n) => `Auto-logs clock-out at ${t} for all ${n} selected shifts.`,
    newNotesLbl: 'New Notes (Optional)',
    newNotesPh: 'Applied to all selected shifts',
    applyingBtn: 'Applying...',
    applyToCountBtn: (n) => `Apply to ${n} Shifts`,
    confirmBulkTitle: (n) => `Delete ${n} Shifts`,
    confirmSingleTitle: 'Delete Shift',
    confirmBulkMsg: (n) => `Are you sure you want to delete all ${n} selected shifts? This action cannot be undone.`,
    confirmSingleMsg: 'Are you sure you want to delete this shift? This action cannot be undone.',
    confirmBulkBtn: (n) => `Delete ${n} Shifts`,
    confirmSingleBtn: 'Delete Shift',
    dupModalTitle: 'Duplicate Shift',
    dupModalDescPre: 'The shift on',
    dupModalDescMid: 'with',
    dupModalDescEnd: 'will be copied to a new date.',
    chooseNewDateLbl: 'Choose New Date',
    duplicatingBtn: 'Duplicating...',
    duplicateBtn: 'Duplicate Shift'
  }
};

export default function ShiftsTable({ tenant, themeColor }) {
  const { language, t } = useTranslation();
  const c = SHIFTS_TBL_COPY[language] || SHIFTS_TBL_COPY.fr;

  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const [periodType, setPeriodType] = useState('THIS_MONTH');
  const getTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const getStartOfMonthStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  };

  const getEndOfMonthStr = () => {
    const d = new Date();
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  };

  const [customStartDate, setCustomStartDate] = useState(getStartOfMonthStr());
  const [customEndDate, setCustomEndDate] = useState(getEndOfMonthStr());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('ALL');
  const [selectedRole, setSelectedRole] = useState('ALL');

  const [selectedGroupIds, setSelectedGroupIds] = useState([]);

  const [editingGroup, setEditingGroup] = useState(null);
  const [editStartTime, setEditStartTime] = useState('09:00');
  const [editEndTime, setEditEndTime] = useState('17:30');
  const [editShiftType, setEditShiftType] = useState('DAY');
  const [editAutoClose, setEditAutoClose] = useState(false);
  const [editNotes, setEditNotes] = useState('');
  const [editShiftIdsToKeep, setEditShiftIdsToKeep] = useState([]);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [duplicateGroup, setDuplicateGroup] = useState(null);
  const [duplicateDate, setDuplicateDate] = useState('');
  const [isSavingDuplicate, setIsSavingDuplicate] = useState(false);

  const [bulkEditModalOpen, setBulkEditModalOpen] = useState(false);
  const [bulkStartTime, setBulkStartTime] = useState('09:00');
  const [bulkEndTime, setBulkEndTime] = useState('17:30');
  const [bulkShiftType, setBulkShiftType] = useState('DAY');
  const [bulkAutoClose, setBulkAutoClose] = useState(false);
  const [bulkNotes, setBulkNotes] = useState('');
  const [isSavingBulk, setIsSavingBulk] = useState(false);

  const [groupToDelete, setGroupToDelete] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const getDateRange = () => {
    const today = new Date();
    if (periodType === 'TODAY') {
      const str = getTodayStr();
      return { start: str, end: str };
    }
    if (periodType === 'THIS_WEEK') {
      const d = new Date(today);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const mon = new Date(d.setDate(diff));
      const sun = new Date(mon);
      sun.setDate(mon.getDate() + 6);
      const sY = mon.getFullYear();
      const sM = String(mon.getMonth() + 1).padStart(2, '0');
      const sD = String(mon.getDate()).padStart(2, '0');
      const eY = sun.getFullYear();
      const eM = String(sun.getMonth() + 1).padStart(2, '0');
      const eD = String(sun.getDate()).padStart(2, '0');
      return { start: `${sY}-${sM}-${sD}`, end: `${eY}-${eM}-${eD}` };
    }
    if (periodType === 'THIS_MONTH') {
      return { start: getStartOfMonthStr(), end: getEndOfMonthStr() };
    }
    return { start: customStartDate, end: customEndDate };
  };

  const fetchShiftsAndEmployees = async () => {
    setLoading(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const { start, end } = getDateRange();

      const [empRes, shiftsRes] = await Promise.all([
        fetch(`${baseUrl}/api/tenants/${tenant.id}/employees`),
        fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts?start_date=${start}&end_date=${end}`)
      ]);

      if (empRes.ok) {
        setEmployees(await empRes.json());
      }
      if (shiftsRes.ok) {
        setShifts(await shiftsRes.json());
      }
    } catch (err) {
      console.error('Error loading shifts:', err);
      showToast(c.loadErr, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShiftsAndEmployees();
    setSelectedGroupIds([]);
    setCurrentPage(1);
  }, [periodType, customStartDate, customEndDate, tenant.id]);

  useEffect(() => {
    if ((!editingGroup && !duplicateGroup && !bulkEditModalOpen) || confirmModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (editingGroup) setEditingGroup(null);
        if (duplicateGroup) setDuplicateGroup(null);
        if (bulkEditModalOpen) setBulkEditModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editingGroup, duplicateGroup, bulkEditModalOpen, confirmModalOpen]);

  const employeeMap = useMemo(() => {
    const map = new Map();
    employees.forEach(e => map.set(e.id, e));
    return map;
  }, [employees]);

  const availableRoles = useMemo(() => {
    const roles = new Set();
    employees.forEach(e => {
      if (e.job_title && e.job_title.trim() !== '') {
        roles.add(e.job_title.trim());
      }
    });
    return Array.from(roles).sort();
  }, [employees]);

  const filteredGroups = useMemo(() => {
    const groupsMap = new Map();
    shifts.forEach(s => {
      const emp = employeeMap.get(s.employee_id) || {};
      const key = `${s.date}_${s.start_time}_${s.end_time}_${s.shift_type}`;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, {
          id: key,
          date: s.date,
          start_time: s.start_time,
          end_time: s.end_time,
          shift_type: s.shift_type,
          auto_close: s.auto_close === true,
          notes: s.notes,
          shift_ids: [],
          employees: []
        });
      }
      const group = groupsMap.get(key);
      group.shift_ids.push(s.id);
      group.employees.push({
        shift_id: s.id,
        employee_id: s.employee_id,
        emp,
        seen_at: s.seen_at
      });
    });

    let result = Array.from(groupsMap.values()).filter(group => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = query === '' || group.employees.some(e =>
        `${e.emp.first_name || ''} ${e.emp.last_name || ''}`.toLowerCase().includes(query) ||
        (e.emp.cnp || '').toLowerCase().includes(query)
      ) || (group.notes || '').toLowerCase().includes(query);

      const matchesEmp = selectedEmployeeId === 'ALL' || group.employees.some(e => String(e.employee_id) === String(selectedEmployeeId));
      const matchesRole = selectedRole === 'ALL' || group.employees.some(e => (e.emp.job_title || '').trim() === selectedRole);

      return matchesSearch && matchesEmp && matchesRole;
    });

    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortField === 'hours') {
        comparison = (a.start_time || '').localeCompare(b.start_time || '');
      } else if (sortField === 'count') {
        comparison = a.employees.length - b.employees.length;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [shifts, employeeMap, searchQuery, selectedEmployeeId, selectedRole, sortField, sortDirection]);

  const totalRecords = filteredGroups.length;
  const totalPages = Math.ceil(totalRecords / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * rowsPerPage;
  const currentGroups = filteredGroups.slice(startIndex, startIndex + rowsPerPage);

  const handleToggleSelectAll = () => {
    if (selectedGroupIds.length === filteredGroups.length && filteredGroups.length > 0) {
      setSelectedGroupIds([]);
    } else {
      setSelectedGroupIds(filteredGroups.map(g => g.id));
    }
  };

  const handleToggleGroup = (groupId) => {
    setSelectedGroupIds(prev =>
      prev.includes(groupId) ? prev.filter(id => id !== groupId) : [...prev, groupId]
    );
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const openEditModal = (group) => {
    setEditingGroup(group);
    setEditStartTime(group.start_time?.substring(0, 5) || '09:00');
    setEditEndTime(group.end_time?.substring(0, 5) || '17:30');
    setEditShiftType(group.shift_type || 'DAY');
    setEditAutoClose(group.auto_close === true);
    setEditNotes(group.notes || '');
    setEditShiftIdsToKeep(group.shift_ids);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingGroup) return;
    setIsSavingEdit(true);

    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const removedIds = editingGroup.shift_ids.filter(id => !editShiftIdsToKeep.includes(id));

      if (removedIds.length > 0) {
        const delResponse = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/bulk-delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shift_ids: removedIds })
        });
        if (!delResponse.ok) throw new Error(c.delRemovedErr);
      }

      if (editShiftIdsToKeep.length > 0) {
        const updateResponse = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/bulk-update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shift_ids: editShiftIdsToKeep,
            start_time: editStartTime,
            end_time: editEndTime,
            shift_type: editShiftType,
            auto_close: editAutoClose,
            notes: editNotes || null
          })
        });
        if (!updateResponse.ok) throw new Error(c.updateErr);
      }

      showToast(c.saveOk);
      setEditingGroup(null);
      await fetchShiftsAndEmployees();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleSaveBulkUpdate = async (e) => {
    e.preventDefault();
    if (selectedGroupIds.length === 0) return;
    setIsSavingBulk(true);

    const shiftIdsToUpdate = filteredGroups
      .filter(g => selectedGroupIds.includes(g.id))
      .flatMap(g => g.shift_ids);

    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const response = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/bulk-update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shift_ids: shiftIdsToUpdate,
          start_time: bulkStartTime,
          end_time: bulkEndTime,
          shift_type: bulkShiftType,
          auto_close: bulkAutoClose,
          notes: bulkNotes || null
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || c.bulkUpdateErr);
      }

      showToast(c.bulkUpdateOk(shiftIdsToUpdate.length, selectedGroupIds.length));
      setBulkEditModalOpen(false);
      setSelectedGroupIds([]);
      await fetchShiftsAndEmployees();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSavingBulk(false);
    }
  };

  const handleSaveDuplicate = async (e) => {
    e.preventDefault();
    if (!duplicateGroup || !duplicateDate) return;
    setIsSavingDuplicate(true);

    const employee_ids = duplicateGroup.employees.map(e => e.employee_id);

    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const response = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_ids,
          date: duplicateDate,
          start_time: duplicateGroup.start_time,
          end_time: duplicateGroup.end_time,
          shift_type: duplicateGroup.shift_type,
          notes: duplicateGroup.notes || null
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || c.dupErr);
      }

      showToast(c.dupOk(duplicateDate, employee_ids.length));
      setDuplicateGroup(null);
      setDuplicateDate('');
      await fetchShiftsAndEmployees();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSavingDuplicate(false);
    }
  };

  const executeDelete = async () => {
    const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');

    let shiftIdsToDelete = [];
    if (groupToDelete === 'BULK') {
      shiftIdsToDelete = filteredGroups
        .filter(g => selectedGroupIds.includes(g.id))
        .flatMap(g => g.shift_ids);
    } else if (groupToDelete) {
      shiftIdsToDelete = groupToDelete.shift_ids;
    }

    if (shiftIdsToDelete.length === 0) return;

    try {
      const response = await fetch(`${baseUrl}/api/tenants/${tenant.id}/shifts/bulk-delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shift_ids: shiftIdsToDelete })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || c.delErr);
      }

      showToast(c.delOk(shiftIdsToDelete.length));

      if (groupToDelete === 'BULK') {
        setSelectedGroupIds([]);
      }
      await fetchShiftsAndEmployees();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setGroupToDelete(null);
      setConfirmModalOpen(false);
    }
  };

  const handleExportExcel = () => {
    const exportRows = filteredGroups.map((g, idx) => {
      const d = new Date(g.date);
      const dateFormatted = d.toLocaleDateString(c.locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
      const staffNames = g.employees.map(e => `${e.emp.first_name || ''} ${e.emp.last_name || ''}`.trim()).join(', ');

      return {
        [c.excelNum]: idx + 1,
        [c.excelDate]: dateFormatted,
        [c.excelRange]: `${g.start_time?.substring(0, 5)} - ${g.end_time?.substring(0, 5)}`,
        [c.excelType]: g.shift_type === 'DAY' ? c.dayLabel : c.nightLabel,
        [c.excelCount]: g.employees.length,
        [c.excelEmployees]: staffNames,
        [c.excelNotes]: g.notes || ''
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, c.excelSheet);
    XLSX.writeFile(workbook, `${c.excelFilePrefix}_${getTodayStr()}.xlsx`);
    showToast(c.excelOk);
  };

  const formatDateCell = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    const dayName = d.toLocaleDateString(c.locale, { weekday: 'short' });
    const formatted = d.toLocaleDateString(c.locale, { day: '2-digit', month: 'short', year: 'numeric' });
    return `${dayName}, ${formatted}`;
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

      <div className="ui-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 w-full justify-between">
            <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 shadow-inner flex-wrap">
              <button
                type="button"
                onClick={() => setPeriodType('TODAY')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  periodType === 'TODAY'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {c.periodToday}
              </button>
              <button
                type="button"
                onClick={() => setPeriodType('THIS_WEEK')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  periodType === 'THIS_WEEK'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {c.periodWeek}
              </button>
              <button
                type="button"
                onClick={() => setPeriodType('THIS_MONTH')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  periodType === 'THIS_MONTH'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {c.periodMonth}
              </button>
              <button
                type="button"
                onClick={() => setPeriodType('CUSTOM')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  periodType === 'CUSTOM'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {c.periodCustom}
              </button>
            </div>

            {periodType === 'CUSTOM' && (
              <div className="flex items-center gap-2 mt-2 sm:mt-0">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="px-3 h-9 text-base sm:text-xs font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-1 focus:ring-primary-500 outline-none"
                />
                <span className="text-slate-400 text-xs font-bold">{c.toSeparator}</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="px-3 h-9 text-base sm:text-xs font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-1 focus:ring-primary-500 outline-none"
                />
              </div>
            )}
          </div>
      </div>

      {selectedGroupIds.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border-2 border-primary-500/40 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center gap-3">
            <div className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center font-black text-sm tabular-nums shrink-0">
              {selectedGroupIds.length}
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                {c.selectedGroupsCount(selectedGroupIds.length)}
              </div>
              <div className="text-xs text-slate-500">
                {c.selectedGroupsHint}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <button
              type="button"
              onClick={() => setBulkEditModalOpen(true)}
              className="ui-btn-primary flex-1 sm:flex-initial h-10 px-5 text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Clock size={15} />
              <span>{c.bulkEditBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setGroupToDelete('BULK');
                setConfirmModalOpen(true);
              }}
              className="flex-1 sm:flex-initial h-10 px-4 rounded-full bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 text-xs font-bold border border-red-200 dark:border-red-900 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 size={15} />
              <span>{c.deleteCountBtn(selectedGroupIds.length)}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedGroupIds([])}
              className="h-10 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {c.cancelBtn}
            </button>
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
                {c.ofTotal(filteredGroups.length, shifts.length)}
              </span>
            )}
          </div>

          <div className="relative">
            <select
              value={selectedEmployeeId}
              onChange={(e) => {
                setSelectedEmployeeId(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 pr-8 h-10 text-base sm:text-sm font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-xs cursor-pointer appearance-none"
            >
              <option value="ALL">{c.allEmpsOpt(employees.length)}</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.first_name} {emp.last_name}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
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
            <div className="text-sm font-bold animate-pulse">{c.loadingShifts}</div>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <Clock size={36} className="mx-auto mb-3 text-slate-400 opacity-60" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{c.emptyShifts}</p>
            <p className="text-xs mt-1 text-slate-400">{c.emptyHint}</p>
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
                      aria-label={selectedGroupIds.length === filteredGroups.length && filteredGroups.length > 0 ? c.deselectAllTitle : c.selectAllTitle}
                      className="p-1 hover:text-primary-600 transition-colors text-slate-400 flex items-center justify-center cursor-pointer"
                      title={selectedGroupIds.length === filteredGroups.length && filteredGroups.length > 0 ? c.deselectAllTitle : c.selectAllTitle}
                    >
                      {selectedGroupIds.length > 0 && selectedGroupIds.length === filteredGroups.length ? (
                        <CheckSquare size={18} className="text-primary-600" />
                      ) : (
                        <Square size={18} />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-3 w-16 text-center">{c.thNum}</th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{c.thDate}</span>
                      <ArrowUpDown size={12} className={sortField === 'date' ? 'text-primary-600' : 'opacity-40'} />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors"
                    onClick={() => handleSort('hours')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{c.thRange}</span>
                      <ArrowUpDown size={12} className={sortField === 'hours' ? 'text-primary-600' : 'opacity-40'} />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-center">{c.thType}</th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors"
                    onClick={() => handleSort('count')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{c.thEmps}</span>
                      <ArrowUpDown size={12} className={sortField === 'count' ? 'text-primary-600' : 'opacity-40'} />
                    </div>
                  </th>
                  <th className="py-3 px-4">{c.thNotes}</th>
                  <th className="py-3 px-4 text-right">{c.thActions}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {currentGroups.map((group, idx) => {
                  const isSelected = selectedGroupIds.includes(group.id);
                  const rowNumber = startIndex + idx + 1;

                  return (
                    <tr
                      key={group.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group ${
                        isSelected ? 'bg-[var(--tenant-accent-soft)]' : ''
                      }`}
                    >
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleGroup(group.id)}
                          aria-label={group.id}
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
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {formatDateCell(group.date)}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-black text-slate-800 dark:text-white whitespace-nowrap shrink-0 tabular-nums">
                          <Clock size={12} className="text-slate-400" />
                          <span>{group.start_time?.substring(0, 5)} - {group.end_time?.substring(0, 5)}</span>
                          {group.auto_close && (
                            <span
                              className="ui-accent-badge text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0"
                              title={c.autoBadgeTitle}
                            >
                              {c.autoBadge}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {group.shift_type === 'DAY' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                            <Sun size={14} /> {c.dayLabel}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                            <Moon size={14} /> {c.nightLabel}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 group-hover/tooltip cursor-pointer relative" title={group.employees.map(e => `${e.emp.first_name} ${e.emp.last_name}`).join('\n')}>
                          <div className="flex -space-x-2 shrink-0">
                            {group.employees.slice(0, 3).map((e, i) => (
                              <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[9px] font-black overflow-hidden">
                                {e.emp.avatar_path && !e.emp.avatar_path.includes('default-avatar') ? (
                                  <img
                                    src={e.emp.avatar_path.startsWith('http') ? e.emp.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${e.emp.avatar_path}`}
                                    alt=""
                                    className="w-full h-full object-cover"
                                    onError={(evt) => {
                                      evt.target.style.display = 'none';
                                      if (evt.target.nextElementSibling) evt.target.nextElementSibling.style.display = 'inline';
                                    }}
                                  />
                                ) : null}
                                <span style={e.emp.avatar_path && !e.emp.avatar_path.includes('default-avatar') ? { display: 'none' } : {}}>
                                  {`${e.emp.first_name?.[0] || '?'}${e.emp.last_name?.[0] || ''}`.toUpperCase()}
                                </span>
                              </div>
                            ))}
                            {group.employees.length > 3 && (
                              <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500 tabular-nums">
                                +{group.employees.length - 3}
                              </div>
                            )}
                          </div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-2 whitespace-nowrap shrink-0 tabular-nums">
                            {group.employees.length} {group.employees.length === 1 ? c.empSingular : c.empPlural}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[150px] block" title={group.notes}>
                          {group.notes || '-'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(group)}
                            aria-label={c.editShiftTitle}
                            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary-600 transition-colors cursor-pointer"
                            title={c.editShiftTitle}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDuplicateGroup(group)}
                            aria-label={c.dupShiftTitle}
                            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-[var(--tenant-accent-text)] transition-colors cursor-pointer"
                            title={c.dupShiftTitle}
                          >
                            <FileSpreadsheet size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setGroupToDelete(group);
                              setConfirmModalOpen(true);
                            }}
                            aria-label={c.delShiftTitle}
                            className="p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                            title={c.delShiftTitle}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredGroups.length > 0 && (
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

      {editingGroup && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setEditingGroup(null); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150 overscroll-contain">
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Edit3 size={18} className="ui-accent-text shrink-0" />
                <span>{c.modalEditTitle(formatDateCell(editingGroup.date))}</span>
              </h3>
              <button
                type="button"
                aria-label={t('close')}
                onClick={() => setEditingGroup(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {c.startTimeLbl}
                  </label>
                  <input
                    type="time"
                    required
                    value={editStartTime}
                    onChange={(e) => setEditStartTime(e.target.value)}
                    className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {c.endTimeLbl}
                  </label>
                  <input
                    type="time"
                    required
                    value={editEndTime}
                    onChange={(e) => setEditEndTime(e.target.value)}
                    className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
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
                    onClick={() => setEditShiftType('DAY')}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      editShiftType === 'DAY' ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sun size={14} /> <span>{c.dayShiftBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditShiftType('NIGHT')}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      editShiftType === 'NIGHT' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Moon size={14} /> <span>{c.nightShiftBtn}</span>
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
                      {c.autoCloseDescSingle(editEndTime || '--:--')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {editAutoClose ? c.yes : c.no}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={editAutoClose}
                      onClick={() => setEditAutoClose(prev => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        editAutoClose ? '' : 'bg-slate-300 dark:bg-slate-600'
                      }`}
                      style={editAutoClose ? { backgroundColor: 'var(--tenant-accent)' } : undefined}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          editAutoClose ? 'translate-x-5' : 'translate-x-0'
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
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.empsInShiftLbl}
                </label>
                <div className="max-h-32 overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 space-y-1">
                  {editingGroup.employees?.map(e => {
                    const isKept = editShiftIdsToKeep.includes(e.shift_id);
                    if (!isKept) return null;
                    const empName = (e.emp?.first_name || e.emp?.last_name)
                      ? `${e.emp?.first_name || ''} ${e.emp?.last_name || ''}`.trim()
                      : c.empNumFallback(e.employee_id || e.shift_id);
                    return (
                      <div key={e.shift_id} className="flex justify-between items-center bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl shadow-xs border border-slate-100 dark:border-slate-700">
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                          {empName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditShiftIdsToKeep(prev => prev.filter(id => id !== e.shift_id))}
                          aria-label={c.removeEmpTitle}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                          title={c.removeEmpTitle}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })}
                  {editShiftIdsToKeep.length === 0 && (
                    <div className="text-xs text-red-500 font-bold p-2 text-center">{c.allRemovedWarn}</div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingGroup(null)}
                  className="flex-1 h-10 px-4 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="ui-btn-primary flex-1 h-10 px-5 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check size={16} />
                  <span>{isSavingEdit ? c.savingBtn : c.saveBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {bulkEditModalOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setBulkEditModalOpen(false); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150 overscroll-contain">
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Clock size={18} className="ui-accent-text shrink-0" />
                <span>{c.bulkModalTitle(selectedGroupIds.length)}</span>
              </h3>
              <button
                type="button"
                aria-label={t('close')}
                onClick={() => setBulkEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBulkUpdate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {c.newStartLbl}
                  </label>
                  <input
                    type="time"
                    required
                    value={bulkStartTime}
                    onChange={(e) => setBulkStartTime(e.target.value)}
                    className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {c.newEndLbl}
                  </label>
                  <input
                    type="time"
                    required
                    value={bulkEndTime}
                    onChange={(e) => setBulkEndTime(e.target.value)}
                    className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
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
                    onClick={() => setBulkShiftType('DAY')}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      bulkShiftType === 'DAY' ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sun size={14} /> <span>{c.dayShiftBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkShiftType('NIGHT')}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      bulkShiftType === 'NIGHT' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Moon size={14} /> <span>{c.nightShiftBtn}</span>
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
                      {c.autoCloseDescBulk(bulkEndTime || '--:--', selectedGroupIds.length)}
                    </p>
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
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.newNotesLbl}
                </label>
                <input
                  type="text"
                  value={bulkNotes}
                  onChange={(e) => setBulkNotes(e.target.value)}
                  placeholder={c.newNotesPh}
                  className="w-full px-4 h-10 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setBulkEditModalOpen(false)}
                  className="flex-1 h-10 px-4 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSavingBulk}
                  className="ui-btn-primary flex-1 h-10 px-5 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check size={16} />
                  <span>{isSavingBulk ? c.applyingBtn : c.applyToCountBtn(selectedGroupIds.length)}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmModalOpen}
        onClose={() => {
          setConfirmModalOpen(false);
          setGroupToDelete(null);
        }}
        onConfirm={executeDelete}
        title={groupToDelete === 'BULK' ? c.confirmBulkTitle(selectedGroupIds.length) : c.confirmSingleTitle}
        message={
          groupToDelete === 'BULK'
            ? c.confirmBulkMsg(selectedGroupIds.length)
            : c.confirmSingleMsg
        }
        confirmText={groupToDelete === 'BULK' ? c.confirmBulkBtn(selectedGroupIds.length) : c.confirmSingleBtn}
        isDanger={true}
      />

      {duplicateGroup && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setDuplicateGroup(null); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150 overscroll-contain">
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <FileSpreadsheet size={18} className="ui-accent-text shrink-0" />
                <span>{c.dupModalTitle}</span>
              </h3>
              <button
                type="button"
                aria-label={t('close')}
                onClick={() => setDuplicateGroup(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveDuplicate} className="p-6 space-y-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {c.dupModalDescPre} <strong>{formatDateCell(duplicateGroup.date)}</strong> ({duplicateGroup.start_time?.substring(0, 5)} - {duplicateGroup.end_time?.substring(0, 5)}) {c.dupModalDescMid} <strong>{duplicateGroup.employees.length} {duplicateGroup.employees.length === 1 ? c.empSingular : c.empPlural}</strong> {c.dupModalDescEnd}
              </p>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  {c.chooseNewDateLbl}
                </label>
                <input
                  type="date"
                  required
                  value={duplicateDate}
                  onChange={(e) => setDuplicateDate(e.target.value)}
                  className="w-full px-4 h-10 text-base sm:text-sm font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setDuplicateGroup(null)}
                  className="flex-1 h-10 px-4 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSavingDuplicate}
                  className="ui-btn-primary flex-1 h-10 px-5 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check size={16} />
                  <span>{isSavingDuplicate ? c.duplicatingBtn : c.duplicateBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
