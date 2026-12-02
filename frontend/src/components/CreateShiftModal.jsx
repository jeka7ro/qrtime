import React, { useState, useEffect } from 'react';
import { X, Clock, Calendar as CalendarIcon, User, Check } from 'lucide-react';
import { useTranslation } from '../utils/i18n.jsx';
import ConfirmModal from './ConfirmModal';

const SHIFT_MODAL_LABELS = {
  fr: {
    errSave: 'Erreur lors de l’enregistrement du service',
    editTitle: 'Modifier le service',
    duplicateTitle: 'Dupliquer le service',
    addTitle: 'Ajouter un nouveau service',
    close: 'Fermer',
    changeReqTitle: 'Demande de modification de service de l’employé :',
    changeReqMoveTo: 'L’employé souhaite déplacer vers le :',
    approveAndMove: 'Approuver et déplacer le service',
    approveAndMoveOn: 'Approuver et déplacer au {date}',
    rejectTitle: 'Rejeter la demande',
    rejectMsg: 'Êtes-vous sûr de vouloir rejeter cette demande de modification ?',
    rejectBtn: 'Rejeter la demande',
    employeeLabel: 'Employé',
    selectEmployee: '— Sélectionner un employé —',
    searchEmployee: 'Rechercher un employé…',
    noEmployeeFound: 'Aucun employé trouvé',
    shiftDate: 'Date du service',
    startTime: 'Heure de début',
    endTime: 'Heure de fin',
    shiftType: 'Type de service',
    day: 'Jour',
    night: 'Nuit',
    autoCloseTitle: 'Clôture automatique en fin de service',
    autoCloseDesc: 'Enregistre automatiquement le pointage de sortie à l’heure de fin ({time}) si l’employé n’a pas scanné au départ.',
    yes: 'Oui',
    no: 'Non',
    notesLabel: 'Remarques (optionnel)',
    notesPlaceholder: 'Ex : Service de week-end',
    cancel: 'Annuler',
    saving: 'Enregistrement…',
    saveShift: 'Enregistrer le service'
  },
  nl: {
    errSave: 'Fout bij het opslaan van de dienst',
    editTitle: 'Dienst bewerken',
    duplicateTitle: 'Dienst dupliceren',
    addTitle: 'Nieuwe dienst toevoegen',
    close: 'Sluiten',
    changeReqTitle: 'Aanvraag dienstwiziging van medewerker:',
    changeReqMoveTo: 'De medewerker wil verplaatsen naar:',
    approveAndMove: 'Goedkeuren en dienst verplaatsen',
    approveAndMoveOn: 'Goedkeuren en verplaatsen op {date}',
    rejectTitle: 'Aanvraag afwijzen',
    rejectMsg: 'Weet u zeker dat u deze wijzigingsaanvraag wilt afwijzen?',
    rejectBtn: 'Aanvraag afwijzen',
    employeeLabel: 'Medewerker',
    selectEmployee: '— Selecteer medewerker —',
    searchEmployee: 'Zoek medewerker…',
    noEmployeeFound: 'Geen medewerker gevonden',
    shiftDate: 'Datum van dienst',
    startTime: 'Begintijd',
    endTime: 'Eindtijd',
    shiftType: 'Type dienst',
    day: 'Dag',
    night: 'Nacht',
    autoCloseTitle: 'Automatisch sluiten op einde dienst',
    autoCloseDesc: 'Registreert automatisch een uitklokking om ({time}) als de medewerker bij vertrek niet heeft gescand.',
    yes: 'Ja',
    no: 'Nee',
    notesLabel: 'Opmerkingen (optioneel)',
    notesPlaceholder: 'Bijv.: Weekenddienst',
    cancel: 'Annuleren',
    saving: 'Opslaan…',
    saveShift: 'Dienst opslaan'
  },
  en: {
    errSave: 'Error saving shift',
    editTitle: 'Edit Shift',
    duplicateTitle: 'Duplicate Shift',
    addTitle: 'Add New Shift',
    close: 'Close',
    changeReqTitle: 'Employee Shift Change Request:',
    changeReqMoveTo: 'Employee requested moving to:',
    approveAndMove: 'Approve & Move Shift',
    approveAndMoveOn: 'Approve & Move to {date}',
    rejectTitle: 'Reject Request',
    rejectMsg: 'Are you sure you want to reject this change request?',
    rejectBtn: 'Reject Request',
    employeeLabel: 'Employee',
    selectEmployee: '— Select Employee —',
    searchEmployee: 'Search employee…',
    noEmployeeFound: 'No employee found',
    shiftDate: 'Shift Date',
    startTime: 'Start Time',
    endTime: 'End Time',
    shiftType: 'Shift Type',
    day: 'Day',
    night: 'Night',
    autoCloseTitle: 'Auto-close at end of shift',
    autoCloseDesc: 'Automatically records clock-out at end time ({time}) if the employee forgot to scan when leaving.',
    yes: 'Yes',
    no: 'No',
    notesLabel: 'Notes (Optional)',
    notesPlaceholder: 'e.g. Weekend shift',
    cancel: 'Cancel',
    saving: 'Saving…',
    saveShift: 'Save Shift'
  }
};

export default function CreateShiftModal({ onClose, onShiftCreated, tenantId, employees, selectedDate, themeColor, initialData, isEdit, pendingChangeRequest }) {
  const { language, locale } = useTranslation();
  const L = SHIFT_MODAL_LABELS[language] || SHIFT_MODAL_LABELS.fr;
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !confirmRejectOpen) onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, confirmRejectOpen]);
  const [formData, setFormData] = useState({
    employee_id: initialData?.employee_id || '',
    date: selectedDate ? new Date(selectedDate.getTime() - selectedDate.getTimezoneOffset() * 60000).toISOString().split('T')[0] : new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0],
    start_time: initialData?.start_time?.substring(0, 5) || '09:00',
    end_time: initialData?.end_time?.substring(0, 5) || '17:00',
    shift_type: initialData?.shift_type || 'DAY',
    auto_close: initialData?.auto_close === true,
    notes: initialData?.notes || ''
  });
  
  // Dacă este edit, suprascriem data dacă a venit din initialData (ca să nu mai ținem cont de timezone offset care schimbă ziua la editare)
  const getTargetDate = () => {
    if (!pendingChangeRequest) return null;
    if (pendingChangeRequest.end_date) {
      const d = new Date(pendingChangeRequest.end_date);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const formatted = `${yyyy}-${mm}-${dd}`;
      // Verify it's valid
      if (!isNaN(d.getTime())) return formatted;
    }
    if (pendingChangeRequest.reason) {
      const isoMatch = pendingChangeRequest.reason.match(/\b(\d{4}-\d{2}-\d{2})\b/);
      if (isoMatch) return isoMatch[1];
      const roMatch = pendingChangeRequest.reason.match(/\b(\d{2})[./-](\d{2})[./-](\d{4})\b/);
      if (roMatch) return `${roMatch[3]}-${roMatch[2]}-${roMatch[1]}`;
    }
    return null;
  };
  const targetDate = getTargetDate();

  // Dacă este edit, suprascriem data dacă a venit din initialData sau din cererea de schimbare
  useEffect(() => {
    if (isEdit && initialData?.date) {
      if (targetDate) {
        setFormData(prev => ({ ...prev, date: targetDate, auto_close: initialData.auto_close === true }));
      } else {
        const dateObj = new Date(initialData.date);
        const yyyy = dateObj.getFullYear();
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dd = String(dateObj.getDate()).padStart(2, '0');
        setFormData(prev => ({ ...prev, date: `${yyyy}-${mm}-${dd}`, auto_close: initialData.auto_close === true }));
      }
    }
  }, [isEdit, initialData, targetDate]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Custom dropdown states
  const [searchEmp, setSearchEmp] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const saveShiftWithDate = async (finalDate) => {
    setLoading(true);
    setError(null);

    try {
      const payload = { ...formData, date: finalDate };
      const url = isEdit 
        ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenantId}/shifts/${initialData.id}`
        : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenantId}/shifts`;
        
      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || L.errSave);
      }

      // Approve pending change request if present
      if (pendingChangeRequest) {
        const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
        const token = localStorage.getItem('token');
        await fetch(`${baseUrl}/api/tenants/${tenantId}/leaves/${pendingChangeRequest.id}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ status: 'APPROVED' })
        }).catch(err => console.error('Error approving shift change request:', err));
      }

      onShiftCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveShiftWithDate(formData.date);
  };

  const handleRejectConfirm = async () => {
    try {
      setLoading(true);
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const token = localStorage.getItem('token');
      await fetch(`${baseUrl}/api/tenants/${tenantId}/leaves/${pendingChangeRequest.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: 'REJECTED' })
      });
      onShiftCreated();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div
      className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="ui-sheet rounded-2xl w-full max-w-md overflow-hidden my-auto overscroll-contain">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center gap-3 bg-slate-50/50 dark:bg-slate-800/50">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 min-w-0">
            <Clock size={20} className="ui-accent-text shrink-0" />
            <span className="truncate">{isEdit ? L.editTitle : initialData ? L.duplicateTitle : L.addTitle}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={L.close}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-6 max-h-[85vh] overflow-y-auto overscroll-contain">
          {pendingChangeRequest && (
            <div className="mb-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-2xl flex flex-col gap-3 shadow-sm">
              <div className="text-amber-900 dark:text-amber-200 text-sm">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
                  <span>{L.changeReqTitle}</span>
                </div>
                {targetDate && (
                  <div className="mt-1 font-semibold text-amber-800 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-800/40 px-3 py-1.5 rounded-xl border border-amber-300/60 flex items-center gap-1.5 flex-wrap">
                    <CalendarIcon size={14} className="shrink-0" />
                    <span>{L.changeReqMoveTo}</span>
                    <span className="font-black underline text-amber-950 dark:text-white">{new Date(targetDate + 'T00:00:00').toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                )}
                {pendingChangeRequest.reason && (
                  <p className="text-xs italic text-slate-600 dark:text-slate-300 mt-1.5 bg-white/70 dark:bg-slate-800/70 p-2 rounded-xl border border-amber-200/50">
                    "{pendingChangeRequest.reason}"
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-amber-200/60">
                <button 
                  type="button"
                  disabled={loading}
                  onClick={async (e) => {
                    e.preventDefault();
                    const finalDate = targetDate || formData.date;
                    await saveShiftWithDate(finalDate);
                  }}
                  className="px-4 h-10 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-bold rounded-full transition-colors shadow flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check size={14} className="shrink-0" />
                  <span>{targetDate ? L.approveAndMoveOn.replace('{date}', new Date(targetDate + 'T00:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short' })) : L.approveAndMove}</span>
                </button>
                <button 
                  type="button"
                  disabled={loading}
                  onClick={(e) => {
                    e.preventDefault();
                    setConfirmRejectOpen(true);
                  }}
                  className="px-4 h-10 bg-red-100 hover:bg-red-200 active:scale-95 text-red-700 text-xs font-bold rounded-full transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X size={14} className="shrink-0" />
                  <span>{L.rejectBtn}</span>
                </button>
              </div>
            </div>
          )}
          {error && (
            <div className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-2xl border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <User size={14} className="text-slate-400" />
                {L.employeeLabel}
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className={`w-full px-3 py-2 bg-white dark:bg-slate-800 border rounded-full text-sm cursor-pointer flex justify-between items-center dark:text-white transition-colors text-left ${isDropdownOpen ? 'border-[var(--tenant-accent)] ring-2 ring-[var(--tenant-accent-border)]' : 'border-slate-200 dark:border-slate-700'}`}
                >
                  <span className={formData.employee_id ? "text-slate-800 dark:text-white truncate" : "text-slate-400 truncate"}>
                    {formData.employee_id 
                      ? employees.find(e => e.id == formData.employee_id)?.first_name + ' ' + employees.find(e => e.id == formData.employee_id)?.last_name 
                      : L.selectEmployee}
                  </span>
                  <span className="text-slate-400 text-[10px] shrink-0 ml-2">▼</span>
                </button>

                {isDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)}></div>
                    <div className="absolute z-20 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden">
                      <div className="p-2 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                        <input 
                          type="text" 
                          autoFocus
                          placeholder={L.searchEmployee}
                          value={searchEmp}
                          onChange={(e) => setSearchEmp(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent)] dark:text-white"
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto overscroll-contain">
                        {employees.filter(emp => (emp.first_name + ' ' + emp.last_name).toLowerCase().includes(searchEmp.toLowerCase())).map(emp => (
                          <div 
                            key={emp.id} 
                            onClick={() => {
                              setFormData({ ...formData, employee_id: emp.id });
                              setIsDropdownOpen(false);
                              setSearchEmp('');
                            }}
                            className={`px-3 py-2 text-sm cursor-pointer flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${formData.employee_id == emp.id ? 'bg-slate-50 dark:bg-slate-700/50 font-bold text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}
                          >
                            <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold overflow-hidden shrink-0">
                              {emp.avatar_path ? (
                                <img src={( emp.avatar_path?.startsWith('http') ? emp.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${emp.avatar_path}` )} className="w-full h-full object-cover" alt="" />
                              ) : (
                                (emp.first_name + ' ' + emp.last_name).substring(0, 2).toUpperCase()
                              )}
                            </div>
                            <span className="truncate">{emp.first_name} {emp.last_name}</span>
                          </div>
                        ))}
                        {employees.filter(emp => (emp.first_name + ' ' + emp.last_name).toLowerCase().includes(searchEmp.toLowerCase())).length === 0 && (
                          <div className="px-3 py-4 text-center text-sm text-slate-400">{L.noEmployeeFound}</div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <CalendarIcon size={14} className="text-slate-400" />
                {L.shiftDate}
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:ring-2 focus:outline-none dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{L.startTime}</label>
                <input
                  type="time"
                  required
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:ring-2 focus:outline-none dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{L.endTime}</label>
                <input
                  type="time"
                  required
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:ring-2 focus:outline-none dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{L.shiftType}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, shift_type: 'DAY' })}
                  className={`flex-1 py-2 px-3 rounded-full text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${formData.shift_type === 'DAY' ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}
                >
                  {L.day}
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, shift_type: 'NIGHT' })}
                  className={`flex-1 py-2 px-3 rounded-full text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${formData.shift_type === 'NIGHT' ? 'bg-slate-800 dark:bg-slate-100 border-slate-800 dark:border-slate-100 text-white dark:text-slate-900' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}
                >
                  {L.night}
                </button>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <label className="text-xs font-bold text-slate-800 dark:text-white block">
                    {L.autoCloseTitle}
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {L.autoCloseDesc.replace('{time}', formData.end_time || '--:--')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {formData.auto_close ? L.yes : L.no}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.auto_close}
                    onClick={() => setFormData(prev => ({ ...prev, auto_close: !prev.auto_close }))}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.auto_close ? '' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                    style={formData.auto_close ? { backgroundColor: 'var(--tenant-accent)' } : undefined}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        formData.auto_close ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{L.notesLabel}</label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder={L.notesPlaceholder}
                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:ring-2 focus:outline-none dark:text-white"
              />
            </div>

            <div className="pt-4 flex flex-col-reverse sm:flex-row gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-10 px-5 text-sm flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {L.cancel}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="ui-btn-primary flex-1 h-10 px-5 text-sm flex items-center justify-center font-bold disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? L.saving : L.saveShift}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmRejectOpen}
        onClose={() => setConfirmRejectOpen(false)}
        onConfirm={handleRejectConfirm}
        title={L.rejectTitle}
        message={L.rejectMsg}
        confirmText={L.rejectBtn}
        cancelText={L.cancel}
        isDanger
      />
    </div>
  );
}
