import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { CalendarDays, CheckCircle, XCircle, Plus, Clock, Search, ChevronLeft, ChevronRight, AlertCircle, Download } from 'lucide-react';
import { useTranslation } from '../../../utils/i18n.jsx';

const LEAVES_COPY = {
  fr: {
    locale: 'fr-BE',
    loadErr: 'Une erreur est survenue lors du chargement des données.',
    saveErr: 'Erreur lors de l’enregistrement',
    connErr: 'Erreur de connexion lors de l’enregistrement.',
    csvHeaders: 'ID,Employé,Type,Du,Au,Statut,Motif',
    csvFilePrefix: 'Conges',
    typeCo: 'Congé payé (CO)',
    typeCm: 'Maladie (CM)',
    typeShiftChange: 'Changement de poste',
    typePermission: 'Absence autorisée',
    stPending: 'En attente',
    stApproved: 'Approuvé',
    stRejected: 'Refusé',
    processedTag: 'Traité',
    title: 'Congés & Absences (CO/CM)',
    subtitle: 'Gérez les demandes de congés payés et arrêts maladie des employés.',
    addBtn: 'Ajouter un congé',
    searchPh: 'Rechercher une demande...',
    ofTotal: (f, t) => `${f} sur ${t}`,
    exportBtn: 'Exporter',
    thNum: 'N°',
    thEmployee: 'Employé',
    thType: 'Type',
    thPeriod: 'Période',
    thStatus: 'Statut',
    thActions: 'Actions',
    loading: 'Chargement des données...',
    empty: 'Aucune demande trouvée.',
    approveTitle: 'Approuver',
    rejectTitle: 'Refuser',
    showLbl: 'Afficher',
    allOpt: 'Tous',
    totalRecordsLbl: 'Total enregistrements :',
    pageOf: (p, t) => `Page ${p} sur ${t}`,
    modalTitle: 'Ajouter un congé',
    empLbl: 'Employé',
    chooseEmpPh: '- Sélectionner un employé -',
    searchEmpPh: 'Rechercher nom ou prénom...',
    noEmpFound: 'Aucun employé trouvé',
    fromLbl: 'Du',
    toLbl: 'Au',
    leaveTypeLbl: 'Type de congé',
    optCo: 'Congé payé (CO)',
    optCm: 'Congé maladie (CM)',
    optPerm: 'Absence autorisée',
    reasonOptLbl: 'Motif / Notes (Optionnel)',
    reasonPh: 'Certificat médical, congé sans solde, etc.',
    cancelBtn: 'Annuler',
    saveBtn: 'Enregistrer'
  },
  nl: {
    locale: 'nl-BE',
    loadErr: 'Fout bij het laden van de gegevens.',
    saveErr: 'Fout bij het opslaan',
    connErr: 'Verbindingsfout bij het opslaan.',
    csvHeaders: 'ID,Werknemer,Type,Van,Tot,Status,Reden',
    csvFilePrefix: 'Verlof',
    typeCo: 'Vakantieverlof (CO)',
    typeCm: 'Ziekteverlof (CM)',
    typeShiftChange: 'Dienstwijziging',
    typePermission: 'Toegestane afwezigheid',
    stPending: 'In afwachting',
    stApproved: 'Goedgekeurd',
    stRejected: 'Afgewezen',
    processedTag: 'Verwerkt',
    title: 'Verlof & Afwezigheden (CO/CM)',
    subtitle: 'Beheer vakantieverlof en ziekteverlofaanvragen van medewerkers.',
    addBtn: 'Verlof toevoegen',
    searchPh: 'Zoek aanvragen...',
    ofTotal: (f, t) => `${f} van ${t}`,
    exportBtn: 'Exporteren',
    thNum: 'Nr.',
    thEmployee: 'Werknemer',
    thType: 'Type verlof',
    thPeriod: 'Periode',
    thStatus: 'Status',
    thActions: 'Acties',
    loading: 'Gegevens laden...',
    empty: 'Geen aanvragen gevonden.',
    approveTitle: 'Goedkeuren',
    rejectTitle: 'Afwijzen',
    showLbl: 'Toon',
    allOpt: 'Alle',
    totalRecordsLbl: 'Totaal registraties:',
    pageOf: (p, t) => `Pagina ${p} van ${t}`,
    modalTitle: 'Nieuw verlof toevoegen',
    empLbl: 'Werknemer',
    chooseEmpPh: '- Kies een medewerker -',
    searchEmpPh: 'Zoek voor- of achternaam...',
    noEmpFound: 'Geen medewerker gevonden',
    fromLbl: 'Van',
    toLbl: 'Tot',
    leaveTypeLbl: 'Type verlof',
    optCo: 'Vakantieverlof (CO)',
    optCm: 'Ziekteverlof (CM)',
    optPerm: 'Toegestane afwezigheid',
    reasonOptLbl: 'Reden / Opmerkingen (Optioneel)',
    reasonPh: 'Medisch attest, onbetaald verlof, enz.',
    cancelBtn: 'Annuleren',
    saveBtn: 'Opslaan'
  },
  en: {
    locale: 'en-GB',
    loadErr: 'An error occurred while loading leave data.',
    saveErr: 'Error saving leave entry',
    connErr: 'Connection error while saving.',
    csvHeaders: 'ID,Employee,Leave Type,From,To,Status,Reason',
    csvFilePrefix: 'Leaves',
    typeCo: 'Annual Leave (CO)',
    typeCm: 'Sick Leave (CM)',
    typeShiftChange: 'Shift Change',
    typePermission: 'Authorized Absence',
    stPending: 'Pending',
    stApproved: 'Approved',
    stRejected: 'Rejected',
    processedTag: 'Processed',
    title: 'Leave & Time Off (CO/CM)',
    subtitle: 'Manage employee annual vacation and medical leave requests.',
    addBtn: 'Add Leave',
    searchPh: 'Search requests...',
    ofTotal: (f, t) => `${f} of ${t}`,
    exportBtn: 'Export',
    thNum: 'No.',
    thEmployee: 'Employee',
    thType: 'Leave Type',
    thPeriod: 'Period',
    thStatus: 'Status',
    thActions: 'Actions',
    loading: 'Loading data...',
    empty: 'No leave requests found.',
    approveTitle: 'Approve',
    rejectTitle: 'Decline',
    showLbl: 'Show',
    allOpt: 'All',
    totalRecordsLbl: 'Total records:',
    pageOf: (p, t) => `Page ${p} of ${t}`,
    modalTitle: 'Add Leave Entry',
    empLbl: 'Employee',
    chooseEmpPh: '- Select Employee -',
    searchEmpPh: 'Search first or last name...',
    noEmpFound: 'No employee found',
    fromLbl: 'From',
    toLbl: 'To',
    leaveTypeLbl: 'Leave Type',
    optCo: 'Annual Leave (CO)',
    optCm: 'Medical Leave (CM)',
    optPerm: 'Authorized Absence',
    reasonOptLbl: 'Reason / Notes (Optional)',
    reasonPh: 'Medical note, unpaid leave, etc.',
    cancelBtn: 'Cancel',
    saveBtn: 'Save'
  }
};

export default function LeavesModule({ tenant, themeColor }) {
  const { language } = useTranslation();
  const c = LEAVES_COPY[language] || LEAVES_COPY.fr;

  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [errorMsg, setErrorMsg] = useState(null);

  const [empSearch, setEmpSearch] = useState('');
  const [showEmpDropdown, setShowEmpDropdown] = useState(false);

  const getTodayString = () => new Date().toISOString().split('T')[0];
  const getTomorrowString = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    employee_id: '',
    start_date: getTodayString(),
    end_date: getTomorrowString(),
    leave_type: 'CO',
    reason: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, leavesRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/employees`),
        fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/leaves`)
      ]);
      if (empRes.ok) setEmployees(await empRes.json());
      if (leavesRes.ok) setLeaves(await leavesRes.json());
    } catch (err) {
      console.error(err);
      setErrorMsg(c.loadErr);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenant.id]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setFormData({ employee_id: '', start_date: getTodayString(), end_date: getTomorrowString(), leave_type: 'CO', reason: '' });
        fetchData();
      } else {
        const err = await res.json();
        setErrorMsg(err.error || c.saveErr);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(c.connErr);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/leaves/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredLeaves = leaves.filter(leave => {
    if (leave.leave_type === 'SHIFT_CHANGE') return false;

    let matches = true;
    if (search) {
      const s = search.toLowerCase();
      matches = matches && (
        leave.employee_name?.toLowerCase().includes(s) ||
        leave.leave_type?.toLowerCase().includes(s) ||
        leave.status?.toLowerCase().includes(s)
      );
    }
    if (filterStart) {
      matches = matches && (new Date(leave.start_date) >= new Date(filterStart));
    }
    if (filterEnd) {
      matches = matches && (new Date(leave.end_date) <= new Date(filterEnd));
    }
    return matches;
  });

  const handleExport = () => {
    let csv = `${c.csvHeaders}\n`;
    filteredLeaves.forEach(l => {
      const type = l.leave_type === 'CO' ? c.typeCo : l.leave_type === 'CM' ? c.typeCm : l.leave_type === 'SHIFT_CHANGE' ? c.typeShiftChange : c.typePermission;
      const status = l.status === 'PENDING' ? c.stPending : l.status === 'APPROVED' ? c.stApproved : c.stRejected;
      csv += `${l.id},"${l.employee_name || ''}",${type},${new Date(l.start_date).toLocaleDateString(c.locale)},${new Date(l.end_date).toLocaleDateString(c.locale)},${status},"${l.reason || ''}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.csvFilePrefix}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const total = filteredLeaves.length;
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [total, rowsPerPage, page, safePage]);

  const currentRows = filteredLeaves.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  return (
    <div className="space-y-6">
      {!isModalOpen && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="ui-btn-primary flex items-center gap-2 px-5 h-10 text-sm justify-center font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus size={18} className="shrink-0" /> <span>{c.addBtn}</span>
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-2xl flex items-start gap-3">
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
          <p className="text-sm font-bold text-red-800">{errorMsg}</p>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 z-10" />
              <input
                type="text"
                className="w-full h-10 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all rounded-full pl-10 shadow-sm"
                style={{ paddingRight: search ? 78 : 16 }}
                placeholder={c.searchPh}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 whitespace-nowrap pointer-events-none tabular-nums">
                  {c.ofTotal(filteredLeaves.length, total)}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <input
                type="date"
                value={filterStart}
                onChange={e => setFilterStart(e.target.value)}
                className="w-full md:w-auto h-10 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-base sm:text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
              />
              <span className="text-slate-400 font-medium text-sm">-</span>
              <input
                type="date"
                value={filterEnd}
                onChange={e => setFilterEnd(e.target.value)}
                className="w-full md:w-auto h-10 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-base sm:text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
              />
            </div>
          </div>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-5 h-10 text-sm bg-green-600 hover:bg-green-700 text-white rounded-full font-bold transition-colors shadow-sm w-full md:w-auto justify-center whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download size={16} /> <span>{c.exportBtn}</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <th className="py-4 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-16 text-center">{c.thNum}</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thEmployee}</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thType}</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thPeriod}</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">{c.thStatus}</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">{c.thActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="6" className="py-8 text-center text-slate-400 font-medium">{c.loading}</td></tr>
              ) : currentRows.length === 0 ? (
                <tr><td colSpan="6" className="py-12 text-center text-slate-400 font-medium bg-slate-50/50 dark:bg-slate-900/50">{c.empty}</td></tr>
              ) : (
                currentRows.map((leave, index) => (
                  <tr key={leave.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="py-3 px-4 text-center text-slate-500 dark:text-slate-400 font-medium text-sm tabular-nums">
                      {(safePage - 1) * rowsPerPage + index + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {leave.avatar_path ? (
                          <img src={(leave.avatar_path?.startsWith('http') ? leave.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${leave.avatar_path}`)} className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700" alt="avatar" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            {leave.employee_name?.[0] || 'U'}
                          </div>
                        )}
                        <span className="font-bold text-slate-800 dark:text-white text-sm">{leave.employee_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-sm font-bold ${leave.leave_type === 'SHIFT_CHANGE' ? 'ui-accent-text' : 'text-slate-700 dark:text-slate-300'}`}>
                        {leave.leave_type === 'CO' ? c.typeCo : leave.leave_type === 'CM' ? c.typeCm : leave.leave_type === 'SHIFT_CHANGE' ? c.typeShiftChange : c.typePermission}
                      </span>
                      {leave.reason && (
                        <p className="text-xs text-slate-500 mt-1 max-w-[200px] truncate" title={leave.reason}>
                          {leave.reason}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5 tabular-nums whitespace-nowrap">
                        <Clock size={14} className="text-slate-400" />
                        {new Date(leave.start_date).toLocaleDateString(c.locale)} - {new Date(leave.end_date).toLocaleDateString(c.locale)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {leave.status === 'PENDING' && <span className="text-sm font-bold text-amber-600 dark:text-amber-500 whitespace-nowrap">{c.stPending}</span>}
                      {leave.status === 'APPROVED' && <span className="text-sm font-bold text-green-600 dark:text-green-500 whitespace-nowrap">{c.stApproved}</span>}
                      {leave.status === 'REJECTED' && <span className="text-sm font-bold text-slate-400 dark:text-slate-500 line-through whitespace-nowrap">{c.stRejected}</span>}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {leave.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => updateStatus(leave.id, 'APPROVED')}
                            aria-label={c.approveTitle}
                            className="p-1.5 bg-green-50 text-green-600 hover:bg-green-500 hover:text-white rounded-full transition-colors cursor-pointer"
                            title={c.approveTitle}
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            onClick={() => updateStatus(leave.id, 'REJECTED')}
                            aria-label={c.rejectTitle}
                            className="p-1.5 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white rounded-full transition-colors cursor-pointer"
                            title={c.rejectTitle}
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 font-medium">{c.processedTag}</span>
                      )}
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
            <span className="whitespace-nowrap">{c.totalRecordsLbl} <strong className="text-slate-700 dark:text-white tabular-nums">{filteredLeaves.length}</strong></span>
          </div>
          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap tabular-nums">{c.pageOf(page, totalPages || 1)}</span>
            <button
              aria-label="Previous"
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              onClick={() => setPage(p => p - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              aria-label="Next"
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              onClick={() => setPage(p => p + 1)}
              disabled={page === totalPages}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="ui-sheet rounded-2xl p-6 w-full max-w-md overscroll-contain">
            <h3 className="text-xl font-black text-slate-800 dark:text-white mb-6">{c.modalTitle}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{c.empLbl}</label>

                <div
                  className="relative"
                  tabIndex={-1}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                      setShowEmpDropdown(false);
                    }
                  }}
                >
                  <div
                    className="w-full px-4 h-10 border border-slate-200 dark:border-slate-700 rounded-full dark:bg-slate-800 dark:text-white text-sm font-medium flex items-center justify-between cursor-pointer focus-within:ring-2 focus-within:ring-[var(--tenant-accent-border)]"
                    onClick={() => setShowEmpDropdown(!showEmpDropdown)}
                  >
                    <span className={formData.employee_id ? 'text-slate-900 dark:text-white' : 'text-slate-400'}>
                      {formData.employee_id
                        ? employees.find(e => e.id == formData.employee_id)?.first_name + ' ' + employees.find(e => e.id == formData.employee_id)?.last_name
                        : c.chooseEmpPh}
                    </span>
                    <Search size={16} className="text-slate-400" />
                  </div>

                  {showEmpDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden">
                      <div className="p-2 border-b border-slate-100 dark:border-slate-700">
                        <input
                          type="text"
                          autoFocus
                          placeholder={c.searchEmpPh}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm outline-none focus:border-[var(--tenant-accent)] text-slate-900 dark:text-white"
                          value={empSearch}
                          onChange={e => setEmpSearch(e.target.value)}
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {employees
                          .filter(e => (e.first_name + ' ' + e.last_name).toLowerCase().includes(empSearch.toLowerCase()))
                          .map(e => (
                            <div
                              key={e.id}
                              className={`px-4 py-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${formData.employee_id == e.id ? 'bg-[var(--tenant-accent-soft)] ui-accent-text font-bold' : 'text-slate-700 dark:text-slate-300'}`}
                              onClick={() => {
                                setFormData({ ...formData, employee_id: e.id });
                                setShowEmpDropdown(false);
                                setEmpSearch('');
                              }}
                            >
                              {e.first_name} {e.last_name}
                            </div>
                          ))}
                        {employees.filter(e => (e.first_name + ' ' + e.last_name).toLowerCase().includes(empSearch.toLowerCase())).length === 0 && (
                          <div className="px-4 py-3 text-sm text-slate-400 text-center">{c.noEmpFound}</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{c.fromLbl}</label>
                  <input
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-4 h-10 border border-slate-200 dark:border-slate-700 rounded-full dark:bg-slate-800 dark:text-white text-base sm:text-sm font-medium focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{c.toLbl}</label>
                  <input
                    type="date"
                    required
                    value={formData.end_date}
                    onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full px-4 h-10 border border-slate-200 dark:border-slate-700 rounded-full dark:bg-slate-800 dark:text-white text-base sm:text-sm font-medium focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{c.leaveTypeLbl}</label>
                <select
                  required
                  value={formData.leave_type}
                  onChange={e => setFormData({ ...formData, leave_type: e.target.value })}
                  className="w-full px-4 h-10 border border-slate-200 dark:border-slate-700 rounded-full dark:bg-slate-800 dark:text-white text-base sm:text-sm font-medium focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none"
                >
                  <option value="CO">{c.optCo}</option>
                  <option value="CM">{c.optCm}</option>
                  <option value="INVOIRE">{c.optPerm}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{c.reasonOptLbl}</label>
                <textarea
                  value={formData.reason}
                  placeholder={c.reasonPh}
                  onChange={e => setFormData({ ...formData, reason: e.target.value })}
                  rows="2"
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-2xl dark:bg-slate-800 dark:text-white text-base sm:text-sm font-medium focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none resize-none"
                />
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-10 px-5 text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                  {c.cancelBtn}
                </button>
                <button type="submit" className="ui-btn-primary flex-1 h-10 px-5 text-sm flex items-center justify-center font-bold whitespace-nowrap shrink-0 cursor-pointer">
                  {c.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
