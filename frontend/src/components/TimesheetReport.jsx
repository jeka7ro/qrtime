import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Clock, LogIn, LogOut, Eye, X, AlertTriangle, Users, Calendar, TrendingUp, CheckCircle2, PieChart, BarChart3, Award, Download, ChevronDown, ShieldCheck } from 'lucide-react';
import * as XLSX from 'xlsx';
import ReactECharts from 'echarts-for-react';
import DataTable from './DataTable';
import { useTranslation } from '../utils/i18n.jsx';

export default function TimesheetReport({ tenant, themeColor, employeeId = null }) {
  const { t, language, locale } = useTranslation();
  const EX = {
    fr: {
      colNo: 'N°',
      colEmp: 'Employé',
      colFullEmp: 'Nom et Prénom Salarié',
      colCode: 'Code Employé',
      colRole: 'Fonction',
      colPost: 'Fonction / Poste',
      colPeriod: 'Période',
      colDays: 'Jours travaillés',
      colSessions: 'Total sessions',
      colSessionsShort: 'Sessions',
      colHours: 'Total heures',
      colHoursDec: 'Total heures (Décimal)',
      colHoursWorked: 'Total heures prestées',
      colAvgDay: 'Moyenne heures / jour',
      colDate: 'Date',
      colFirstIn: 'Première entrée',
      colLastOut: 'Dernière sortie',
      colStartProg: 'Heure de début (Entrée)',
      colEndProg: 'Heure de fin (Sortie)',
      colLegal: 'Base légale',
      colCert: 'Certification',
      colSign: 'Signature salarié',
      empUnit: 'employés',
      empDefault: 'Salarié',
      demoLegal: 'DÉMO (Sans valeur légale)',
      prodLegal: 'CJUE C-55/18 / SPF Emploi',
      demoCert: 'COMPTE DÉMO — SANS VALEUR LÉGALE (ABONNEMENT REQUIS)',
      prodCert: 'Enregistrement Électronique Certifié QR Time',
      sheetTotal: 'Total Employés',
      sheetDaily: 'Détail par jour',
      sheetReg: 'Registre Présence',
      fileTotal: 'Pointage_Total_Employes',
      fileDaily: 'Pointage_Detail_Jours',
      fileBoth: 'Pointage_Complet',
      fileReg: 'Registre_Presence_QRTime',
      payrollExportTitle: 'Secrétariat Social (BE)',
      payrollExportDesc: 'SD Worx, Liantis, Securex, Partena — NISS, nuit, dimanches, SHA-256',
      payrollSheet: 'Paie Secrétariat Social',
      payrollFile: 'Export_Sec_Social_QRTime',
      payrollColMat: 'Matricule',
      payrollColNiss: 'NISS / INSZ',
      payrollColCp: 'Commission paritaire',
      payrollColContract: 'Type contrat',
      payrollColDimStatus: 'Statut Dimona',
      payrollColDimRef: 'Réf. Dimona',
      payrollColReg: 'Heures régulières',
      payrollColOt: 'Heures supp. (>38h)',
      payrollColNight: 'Heures nuit (20h-06h)',
      payrollColSun: 'Dimanches / Fériés',
      payrollColBreak: 'Pauses déduites',
      payrollColHash: 'Empreinte SHA-256',
      auditTabLabel: 'Piste d’audit',
      auditTitle: 'Piste d’audit légale immuable (SPF Emploi / CJUE C-55/18)',
      auditSub: 'Traçabilité complète des interventions manuelles sur les feuilles de présence.',
      auditColDate: 'Date / Heure',
      auditColEmp: 'Employé',
      auditColAction: 'Intervention',
      auditColReason: 'Motif obligatoire',
      auditColActor: 'Modifié par',
      auditEmpty: 'Aucune modification manuelle enregistrée pour cette période.',
      auditLoading: 'Chargement de la piste d’audit...'
    },
    nl: {
      colNo: 'Nr.',
      colEmp: 'Medewerker',
      colFullEmp: 'Naam en voornaam werknemer',
      colCode: 'Werknemerscode',
      colRole: 'Functie',
      colPost: 'Functie / Rol',
      colPeriod: 'Periode',
      colDays: 'Gewerkte dagen',
      colSessions: 'Totaal sessies',
      colSessionsShort: 'Sessies',
      colHours: 'Totaal uren',
      colHoursDec: 'Totaal uren (Decimaal)',
      colHoursWorked: 'Totaal gewerkte uren',
      colAvgDay: 'Gem. uren / dag',
      colDate: 'Datum',
      colFirstIn: 'Eerste inklokking',
      colLastOut: 'Laatste uitklokking',
      colStartProg: 'Begintijd (In)',
      colEndProg: 'Eindtijd (Uit)',
      colLegal: 'Wettelijke basis',
      colCert: 'Certificering',
      colSign: 'Handtekening werknemer',
      empUnit: 'medewerkers',
      empDefault: 'Werknemer',
      demoLegal: 'DEMO (Geen juridische waarde)',
      prodLegal: 'HvJ C-55/18 / FOD WASO',
      demoCert: 'DEMO-ACCOUNT — GEEN JURIDISCHE WAARDE (ACTIEF ABONNEMENT VEREIST)',
      prodCert: 'Gecertificeerde Elektronische Registratie QR Time',
      sheetTotal: 'Totaal Medewerkers',
      sheetDaily: 'Detail per dag',
      sheetReg: 'Aanwezigheidsregister',
      fileTotal: 'Tijdregistratie_Totaal_Medewerkers',
      fileDaily: 'Tijdregistratie_Detail_Dagen',
      fileBoth: 'Tijdregistratie_Volledig',
      fileReg: 'Aanwezigheidsregister_QRTime',
      payrollExportTitle: 'Sociaal Secretariaat (BE)',
      payrollExportDesc: 'SD Worx, Liantis, Securex, Partena — INSZ, nacht, zondag, SHA-256',
      payrollSheet: 'Loonexport Sociaal Secretariaat',
      payrollFile: 'Export_Sociaal_Secretariaat_QRTime',
      payrollColMat: 'Personeelsnr.',
      payrollColNiss: 'INSZ / NISS',
      payrollColCp: 'Paritair comité',
      payrollColContract: 'Contracttype',
      payrollColDimStatus: 'Dimona-status',
      payrollColDimRef: 'Dimona-ref.',
      payrollColReg: 'Normale uren',
      payrollColOt: 'Overuren (>38u)',
      payrollColNight: 'Nachturen (20u-06u)',
      payrollColSun: 'Zondagen / Feestdagen',
      payrollColBreak: 'Afgetrokken pauzes',
      payrollColHash: 'SHA-256-hash',
      auditTabLabel: 'Auditspoor',
      auditTitle: 'Onvervalsbaar wettelijk auditspoor (FOD WASO / HvJ C-55/18)',
      auditSub: 'Volledige traceerbaarheid van handmatige correcties op aanwezigheidsgegevens.',
      auditColDate: 'Datum / Tijd',
      auditColEmp: 'Werknemer',
      auditColAction: 'Interventie',
      auditColReason: 'Verplichte reden',
      auditColActor: 'Gewijzigd door',
      auditEmpty: 'Geen handmatige wijzigingen geregistreerd in deze periode.',
      auditLoading: 'Auditspoor laden...'
    },
    en: {
      colNo: 'No.',
      colEmp: 'Employee',
      colFullEmp: 'Employee Full Name',
      colCode: 'Employee Code',
      colRole: 'Role',
      colPost: 'Role / Position',
      colPeriod: 'Period',
      colDays: 'Days Worked',
      colSessions: 'Total Sessions',
      colSessionsShort: 'Sessions',
      colHours: 'Total Hours',
      colHoursDec: 'Total Hours (Decimal)',
      colHoursWorked: 'Total Hours Worked',
      colAvgDay: 'Avg Hours / Day',
      colDate: 'Date',
      colFirstIn: 'First Clock-In',
      colLastOut: 'Last Clock-Out',
      colStartProg: 'Shift Start Time (In)',
      colEndProg: 'Shift End Time (Out)',
      colLegal: 'Legal Basis',
      colCert: 'Certification',
      colSign: 'Employee Signature',
      empUnit: 'employees',
      empDefault: 'Employee',
      demoLegal: 'DEMO (No Legal Value)',
      prodLegal: 'CJEU C-55/18 / Belgian Labor Law',
      demoCert: 'DEMO ACCOUNT — NO LEGAL VALUE (ACTIVE SUBSCRIPTION REQUIRED)',
      prodCert: 'QR Time Certified Electronic Time Record',
      sheetTotal: 'Total Employees',
      sheetDaily: 'Daily Breakdown',
      sheetReg: 'Attendance Register',
      fileTotal: 'Timesheet_Total_Employees',
      fileDaily: 'Timesheet_Daily_Breakdown',
      fileBoth: 'Timesheet_Complete',
      fileReg: 'Attendance_Register_QRTime',
      payrollExportTitle: 'Social Secretariat (BE)',
      payrollExportDesc: 'SD Worx, Liantis, Securex, Partena — NISS, night, Sunday, SHA-256',
      payrollSheet: 'Belgian Payroll Summary',
      payrollFile: 'Payroll_Sec_Social_QRTime',
      payrollColMat: 'Badge ID',
      payrollColNiss: 'NISS / INSZ',
      payrollColCp: 'Joint Committee (CP)',
      payrollColContract: 'Contract Type',
      payrollColDimStatus: 'Dimona Status',
      payrollColDimRef: 'Dimona Ref.',
      payrollColReg: 'Regular Hours',
      payrollColOt: 'Overtime (>38h)',
      payrollColNight: 'Night Hours (20h-06h)',
      payrollColSun: 'Sundays / Holidays',
      payrollColBreak: 'Deducted Breaks',
      payrollColHash: 'SHA-256 Digest',
      auditTabLabel: 'Audit Trail',
      auditTitle: 'Immutable Legal Audit Trail (SPF Emploi / CJEU C-55/18)',
      auditSub: 'Complete traceability of manual adjustments on employee time records.',
      auditColDate: 'Date / Time',
      auditColEmp: 'Employee',
      auditColAction: 'Action',
      auditColReason: 'Mandatory Reason',
      auditColActor: 'Modified By',
      auditEmpty: 'No manual adjustments recorded in this period.',
      auditLoading: 'Loading audit trail...'
    }
  }[language] || {
    colNo: 'N°',
    colEmp: 'Employé',
    colFullEmp: 'Nom et Prénom Salarié',
    colCode: 'Code Employé',
    colRole: 'Fonction',
    colPost: 'Fonction / Poste',
    colPeriod: 'Période',
    colDays: 'Jours travaillés',
    colSessions: 'Total sessions',
    colSessionsShort: 'Sessions',
    colHours: 'Total heures',
    colHoursDec: 'Total heures (Décimal)',
    colHoursWorked: 'Total heures prestées',
    colAvgDay: 'Moyenne heures / jour',
    colDate: 'Date',
    colFirstIn: 'Première entrée',
    colLastOut: 'Dernière sortie',
    colStartProg: 'Heure de début (Entrée)',
    colEndProg: 'Heure de fin (Sortie)',
    colLegal: 'Base légale',
    colCert: 'Certification',
    colSign: 'Signature salarié',
    empUnit: 'employés',
    empDefault: 'Salarié',
    demoLegal: 'DÉMO (Sans valeur légale)',
    prodLegal: 'CJUE C-55/18 / SPF Emploi',
    demoCert: 'COMPTE DÉMO — SANS VALEUR LÉGALE (ABONNEMENT REQUIS)',
    prodCert: 'Enregistrement Électronique Certifié QR Time',
    sheetTotal: 'Total Employés',
    sheetDaily: 'Détail par jour',
    sheetReg: 'Registre Présence',
    fileTotal: 'Pointage_Total_Employes',
    fileDaily: 'Pointage_Detail_Jours',
    fileBoth: 'Pointage_Complet',
    fileReg: 'Registre_Presence_QRTime',
    payrollExportTitle: 'Secrétariat Social (BE)',
    payrollExportDesc: 'SD Worx, Liantis, Securex, Partena — NISS, nuit, dimanches, SHA-256',
    payrollSheet: 'Paie Secrétariat Social',
    payrollFile: 'Export_Sec_Social_QRTime',
    payrollColMat: 'Matricule',
    payrollColNiss: 'NISS / INSZ',
    payrollColCp: 'Commission paritaire',
    payrollColContract: 'Type contrat',
    payrollColDimStatus: 'Statut Dimona',
    payrollColDimRef: 'Réf. Dimona',
    payrollColReg: 'Heures régulières',
    payrollColOt: 'Heures supp. (>38h)',
    payrollColNight: 'Heures nuit (20h-06h)',
    payrollColSun: 'Dimanches / Fériés',
    payrollColBreak: 'Pauses déduites',
    payrollColHash: 'Empreinte SHA-256',
    auditTabLabel: 'Piste d’audit',
    auditTitle: 'Piste d’audit légale immuable (SPF Emploi / CJUE C-55/18)',
    auditSub: 'Traçabilité complète des interventions manuelles sur les feuilles de présence.',
    auditColDate: 'Date / Heure',
    auditColEmp: 'Employé',
    auditColAction: 'Intervention',
    auditColReason: 'Motif obligatoire',
    auditColActor: 'Modifié par',
    auditEmpty: 'Aucune modification manuelle enregistrée pour cette période.',
    auditLoading: 'Chargement de la piste d’audit...'
  };
  const [timesheets, setTimesheets] = useState([]);
  const [audits, setAudits] = useState([]);
  const [auditsLoading, setAuditsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all'); // all, in, out
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState('all');
  const [viewMode, setViewMode] = useState('summary'); // 'summary' (Total per Angajat) | 'detailed' (Detaliat pe Zile)
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  
  const [closeShiftModal, setCloseShiftModal] = useState({ isOpen: false, rowData: null, date: '', time: '17:00' });

  // Utility function for formatting dates in local timezone to avoid UTC offset issues
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Date range filters (default to current month)
  const today = new Date();
  const firstDay = formatDate(new Date(today.getFullYear(), today.getMonth(), 1));
  const lastDay = formatDate(new Date(today.getFullYear(), today.getMonth() + 1, 0));
  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(lastDay);
  const [periodFilter, setPeriodFilter] = useState('this_month');

  // Cross-filtering state (Roluri/Plăcintă, Zile/Bare, Angajați/Top 5)
  const [crossFilter, setCrossFilter] = useState({
    type: null, // 'role' | 'day' | 'employee'
    value: null,
    label: null
  });

  const toggleCrossFilter = (type, value, label) => {
    setCrossFilter(prev => {
      if (prev.type === type && String(prev.value) === String(value)) {
        return { type: null, value: null, label: null };
      }
      return { type, value, label };
    });
  };

  const clearCrossFilter = () => {
    setCrossFilter({ type: null, value: null, label: null });
  };

  useEffect(() => {
    clearCrossFilter();
  }, [startDate, endDate, locationId, actionFilter]);

  useEffect(() => {
    if (!closeShiftModal.isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setCloseShiftModal(prev => ({ ...prev, isOpen: false }));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeShiftModal.isOpen]);

  const handlePeriodChange = (e) => {
    const val = e.target.value;
    setPeriodFilter(val);
    
    const now = new Date();
    let start, end;
    
    switch (val) {
      case 'today':
        start = end = formatDate(new Date());
        break;
      case 'yesterday':
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        start = end = formatDate(yesterday);
        break;
      case 'this_week':
        const day = now.getDay() || 7; // 1-7 (Monday-Sunday)
        const monday = new Date(now);
        monday.setDate(monday.getDate() - day + 1);
        const sunday = new Date(monday);
        sunday.setDate(sunday.getDate() + 6);
        start = formatDate(monday);
        end = formatDate(sunday);
        break;
      case 'this_month':
        start = formatDate(new Date(now.getFullYear(), now.getMonth(), 1));
        end = formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
        break;
      case 'last_month':
        start = formatDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
        end = formatDate(new Date(now.getFullYear(), now.getMonth(), 0));
        break;
      case 'this_year':
        start = formatDate(new Date(now.getFullYear(), 0, 1));
        end = formatDate(new Date(now.getFullYear(), 11, 31));
        break;
      case 'last_year':
        start = formatDate(new Date(now.getFullYear() - 1, 0, 1));
        end = formatDate(new Date(now.getFullYear() - 1, 11, 31));
        break;
      default:
        return; // custom - don't change dates automatically
    }
    setStartDate(start);
    setEndDate(end);
  };

  const handleDateManualChange = (setter) => (e) => {
    setter(e.target.value);
    setPeriodFilter('custom');
  };

  useEffect(() => {
    fetchLocations();
  }, [tenant.id]);

  useEffect(() => {
    if (viewMode !== 'audits' || !tenant?.id) return;
    let active = true;
    const fetchAudits = async () => {
      setAuditsLoading(true);
      try {
        const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
        const q = new URLSearchParams({
          start_date: `${startDate}T00:00:00Z`,
          end_date: `${endDate}T23:59:59Z`,
          ...(employeeId ? { employee_id: String(employeeId) } : {})
        });
        const res = await fetch(`${apiUrl}/api/tenants/${tenant.id}/audits?${q.toString()}`);
        if (res.ok && active) {
          const data = await res.json();
          setAudits(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error fetching audits:', err);
      } finally {
        if (active) setAuditsLoading(false);
      }
    };
    fetchAudits();
    return () => { active = false; };
  }, [viewMode, tenant?.id, startDate, endDate, employeeId]);

  useEffect(() => {
    fetchTimesheets();
  }, [tenant.id, startDate, endDate, locationId]);

  const handleCloseShift = async () => {
    if (!closeShiftModal.rowData || !closeShiftModal.time) return;
    
    try {
      const token = localStorage.getItem('token');
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      
      // Fix timezone shifting issue
      const localDateTime = new Date(`${closeShiftModal.date}T${closeShiftModal.time}:00`);
      
      const res = await fetch(`${apiUrl}/api/tenants/${tenant.id}/employees/${closeShiftModal.rowData.employee_id}/close-shift`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: JSON.stringify({
          timestamp: localDateTime.toISOString()
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || (language === 'nl' ? 'Fout bij het sluiten van de dienst' : language === 'en' ? 'Error closing shift' : 'Erreur lors de la clôture du service'));
      }

      setCloseShiftModal({ isOpen: false, rowData: null, date: '', time: '17:00' });
      fetchTimesheets();
    } catch (err) {
      console.error(err.message);
      setCloseShiftModal(prev => ({ ...prev, error: err.message }));
    }
  };

  const fetchLocations = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/locations`);
      if (res.ok) {
        const data = await res.json();
        setLocations(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTimesheets = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (locationId) params.append('locationId', locationId);

      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/timesheets?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTimesheets(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTimesheets = useMemo(() => {
    return timesheets.filter(ts => {
      if (employeeId && String(ts.employee_id) !== String(employeeId)) return false;
      if (locationId !== 'all' && String(ts.location_id) !== String(locationId)) return false;
      if (actionFilter === 'in' && ts.action_type !== 'IN') return false;
      if (actionFilter === 'out' && ts.action_type !== 'OUT') return false;
      return true;
    });
  }, [timesheets, locationId, actionFilter, employeeId]);

  const groupedTimesheets = useMemo(() => {
    // 1. Group strictly by employee_id first to pair IN and OUT chronologically
    const empGroups = {};
    filteredTimesheets.forEach(t => {
      if (!empGroups[t.employee_id]) {
        empGroups[t.employee_id] = {
          employee_id: t.employee_id,
          first_name: t.first_name,
          last_name: t.last_name,
          employee_code: t.employee_code,
          avatar_path: t.avatar_path,
          job_title: t.job_title,
          raw_logs: []
        };
      }
      empGroups[t.employee_id].raw_logs.push(t);
    });

    // 2. Pair scans into intervals for each employee
    const allIntervals = [];
    Object.values(empGroups).forEach(emp => {
      emp.raw_logs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      
      let lastIn = null;
      for (const log of emp.raw_logs) {
        if (log.action_type === 'IN') {
          if (lastIn) {
            // Missing out for previous IN
            allIntervals.push({
              employee: emp,
              in_log: lastIn,
              out_log: null
            });
          }
          lastIn = log;
        } else if (log.action_type === 'OUT') {
          if (lastIn) {
            // Paired
            allIntervals.push({
              employee: emp,
              in_log: lastIn,
              out_log: log
            });
            lastIn = null;
          } else {
            // Missing in
            allIntervals.push({
              employee: emp,
              in_log: null,
              out_log: log
            });
          }
        }
      }
      if (lastIn) {
        allIntervals.push({
          employee: emp,
          in_log: lastIn,
          out_log: null
        });
      }
    });

    // 3. Group intervals by Date (using the IN date, or OUT date if IN is missing)
    const dateGroups = {};
    allIntervals.forEach(interval => {
      const refLog = interval.in_log || interval.out_log;
      const date = new Date(refLog.timestamp).toLocaleDateString('en-CA');
      const key = `${interval.employee.employee_id}_${date}`;
      
      if (!dateGroups[key]) {
        dateGroups[key] = {
          id: key,
          employee_id: interval.employee.employee_id,
          first_name: interval.employee.first_name,
          last_name: interval.employee.last_name,
          employee_code: interval.employee.employee_code,
          avatar_path: interval.employee.avatar_path,
          job_title: interval.employee.job_title,
          date: date,
          intervals: [],
          ongoing_ms: 0,
          missing_out: false
        };
      }
      
      const inTime = interval.in_log ? new Date(interval.in_log.timestamp) : null;
      const outTime = interval.out_log ? new Date(interval.out_log.timestamp) : null;
      
      dateGroups[key].intervals.push({ 
        in: inTime, 
        out: outTime, 
        raw_in: interval.in_log, 
        raw_out: interval.out_log 
      });
    });

    // 4. Calculate totals for each date group
    return Object.values(dateGroups).map(group => {
      let totalMs = 0;
      
      group.intervals.forEach(inv => {
        if (inv.in && inv.out) {
          totalMs += (inv.out - inv.in);
        } else if (inv.in && !inv.out) {
          const isToday = new Date().toLocaleDateString('en-CA') === group.date;
          if (isToday) {
            group.ongoing_ms += (new Date() - inv.in);
          } else {
            group.missing_out = true;
          }
        }
      });
      
      const formatDuration = (ms) => {
        const h = Math.floor(ms / (1000 * 60 * 60));
        const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
        return `${h}h ${m}m`;
      };
      if (group.ongoing_ms > 0) {
        group.total_time_str = `${formatDuration(totalMs + group.ongoing_ms)}`;
        group.is_ongoing = true;
      } else {
        group.total_time_str = totalMs > 0 ? formatDuration(totalMs) : '-';
      }
      group.total_time_ms = totalMs + (group.ongoing_ms || 0);
      
      // Calculate first_in and last_out for Rapoarte Pontaje main page
      const validIns = group.intervals.map(i => i.raw_in).filter(Boolean).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      const validOuts = group.intervals.map(i => i.raw_out).filter(Boolean).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      group.first_in = validIns.length > 0 ? validIns[0] : null;
      group.last_out = validOuts.length > 0 ? validOuts[0] : null;

      return group;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredTimesheets]);

  // Agregare centralizatoare: TOTAL pe fiecare angajat pentru perioada selectată
  const employeeSummaryTotals = useMemo(() => {
    const map = {};

    groupedTimesheets.forEach(group => {
      const empId = group.employee_id;
      if (!map[empId]) {
        map[empId] = {
          id: `emp_${empId}`,
          employee_id: empId,
          first_name: group.first_name || '',
          last_name: group.last_name || '',
          name: `${group.first_name || ''} ${group.last_name || ''}`.trim(),
          employee_code: group.employee_code || '-',
          avatar_path: group.avatar_path || null,
          job_title: group.job_title || '-',
          days_set: new Set(),
          total_sessions: 0,
          total_time_ms: 0,
          has_ongoing: false,
          missing_out_count: 0
        };
      }

      const emp = map[empId];
      if (group.date) {
        emp.days_set.add(group.date);
      }
      if (group.intervals) {
        emp.total_sessions += group.intervals.length;
      }
      if (group.is_ongoing) {
        emp.has_ongoing = true;
      }
      if (group.missing_out) {
        emp.missing_out_count += 1;
      }
      emp.total_time_ms += (group.total_time_ms || 0);
    });

    const formatDuration = (ms) => {
      if (!ms || ms <= 0) return '0h 0m';
      const h = Math.floor(ms / (1000 * 60 * 60));
      const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
      return `${h}h ${m}m`;
    };

    return Object.values(map).map(emp => {
      const daysCount = emp.days_set.size;
      const totalHoursDecimal = Number((emp.total_time_ms / (1000 * 60 * 60)).toFixed(2));
      const avgDailyMs = daysCount > 0 ? Math.round(emp.total_time_ms / daysCount) : 0;

      return {
        ...emp,
        days_worked: daysCount,
        total_time_str: emp.total_time_ms > 0 ? formatDuration(emp.total_time_ms) : '0h 0m',
        total_hours_decimal: totalHoursDecimal,
        avg_daily_ms: avgDailyMs,
        avg_daily_str: avgDailyMs > 0 ? formatDuration(avgDailyMs) : '-'
      };
    }).sort((a, b) => a.name.localeCompare(b.name, language || 'fr'));
  }, [groupedTimesheets]);

  const formatDisplayDate = (dStr) => {
    if (!dStr) return '';
    const parts = dStr.split('-');
    if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
    return dStr;
  };

  const formatDurationHelper = (ms) => {
    if (!ms || ms <= 0) return '0h 0m';
    const h = Math.floor(ms / (1000 * 60 * 60));
    const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${h}h ${m}m`;
  };

  const crossFilteredGroupedTimesheets = useMemo(() => {
    if (!crossFilter.type || !crossFilter.value) {
      return groupedTimesheets;
    }
    if (crossFilter.type === 'role') {
      return groupedTimesheets.filter(g => g.job_title === crossFilter.value);
    }
    if (crossFilter.type === 'day') {
      return groupedTimesheets.filter(g => g.date === crossFilter.value);
    }
    if (crossFilter.type === 'employee') {
      return groupedTimesheets.filter(g => String(g.employee_id) === String(crossFilter.value));
    }
    return groupedTimesheets;
  }, [groupedTimesheets, crossFilter]);

  const crossFilteredEmployeeSummaryTotals = useMemo(() => {
    if (!crossFilter.type || !crossFilter.value) {
      return employeeSummaryTotals;
    }
    if (crossFilter.type === 'role') {
      return employeeSummaryTotals.filter(e => e.job_title === crossFilter.value);
    }
    if (crossFilter.type === 'employee') {
      return employeeSummaryTotals.filter(e => String(e.employee_id) === String(crossFilter.value));
    }
    if (crossFilter.type === 'day') {
      const map = {};
      crossFilteredGroupedTimesheets.forEach(group => {
        const empId = group.employee_id;
        if (!map[empId]) {
          map[empId] = {
            id: empId,
            employee_id: empId,
            name: `${group.first_name || ''} ${group.last_name || ''}`.trim(),
            first_name: group.first_name,
            last_name: group.last_name,
            employee_code: group.employee_code,
            job_title: group.job_title,
            avatar_path: group.avatar_path,
            days_set: new Set(),
            total_sessions: 0,
            has_ongoing: false,
            missing_out_count: 0,
            total_time_ms: 0
          };
        }
        const emp = map[empId];
        if (group.date) emp.days_set.add(group.date);
        if (group.intervals) emp.total_sessions += group.intervals.length;
        if (group.is_ongoing) emp.has_ongoing = true;
        if (group.missing_out) emp.missing_out_count += 1;
        emp.total_time_ms += (group.total_time_ms || 0);
      });

      return Object.values(map).map(emp => {
        const daysCount = emp.days_set.size;
        const totalHoursDecimal = Number((emp.total_time_ms / (1000 * 60 * 60)).toFixed(2));
        const avgDailyMs = daysCount > 0 ? Math.round(emp.total_time_ms / daysCount) : 0;
        return {
          ...emp,
          days_worked: daysCount,
          total_time_str: emp.total_time_ms > 0 ? formatDurationHelper(emp.total_time_ms) : '0h 0m',
          total_hours_decimal: totalHoursDecimal,
          avg_daily_ms: avgDailyMs,
          avg_daily_str: avgDailyMs > 0 ? formatDurationHelper(avgDailyMs) : '-'
        };
      }).sort((a, b) => b.total_time_ms - a.total_time_ms);
    }
    return employeeSummaryTotals;
  }, [employeeSummaryTotals, crossFilter, crossFilteredGroupedTimesheets]);

  const sortedDailyDates = useMemo(() => {
    const dailyMap = {};
    groupedTimesheets.forEach(g => {
      if (g.date) {
        dailyMap[g.date] = true;
      }
    });
    return Object.keys(dailyMap).sort();
  }, [groupedTimesheets]);

  const analyticsSummary = useMemo(() => {
    const totalMs = crossFilteredEmployeeSummaryTotals.reduce((sum, e) => sum + e.total_time_ms, 0);
    const totalHours = Math.floor(totalMs / 3600000);
    const totalMins = Math.floor((totalMs % 3600000) / 60000);
    const totalHoursDecimal = Number((totalMs / 3600000).toFixed(1));

    const totalDaysWorked = crossFilteredEmployeeSummaryTotals.reduce((sum, e) => sum + e.days_worked, 0);
    const totalSessions = crossFilteredEmployeeSummaryTotals.reduce((sum, e) => sum + e.total_sessions, 0);

    const activeEmployeesCount = crossFilteredEmployeeSummaryTotals.length;
    const avgPerEmployeeMs = activeEmployeesCount > 0 ? Math.round(totalMs / activeEmployeesCount) : 0;
    const avgPerEmployeeStr = formatDurationHelper(avgPerEmployeeMs);

    const avgDailyMs = totalDaysWorked > 0 ? Math.round(totalMs / totalDaysWorked) : 0;
    const avgDailyStr = formatDurationHelper(avgDailyMs);

    return {
      totalMs,
      totalHours,
      totalMins,
      totalHoursDecimal,
      totalDaysWorked,
      totalSessions,
      activeEmployeesCount,
      avgPerEmployeeStr,
      avgDailyStr
    };
  }, [crossFilteredEmployeeSummaryTotals]);

  const topEmployees = useMemo(() => {
    const dataset = crossFilter.type === 'role' || crossFilter.type === 'day'
      ? crossFilteredEmployeeSummaryTotals
      : employeeSummaryTotals;

    return [...dataset]
      .sort((a, b) => b.total_time_ms - a.total_time_ms)
      .slice(0, 5);
  }, [employeeSummaryTotals, crossFilteredEmployeeSummaryTotals, crossFilter]);

  const getDonutRoleOption = () => {
    const map = {};
    const dataset = crossFilter.type === 'day' || crossFilter.type === 'employee'
      ? crossFilteredEmployeeSummaryTotals
      : employeeSummaryTotals;

    dataset.forEach(emp => {
      const role = emp.job_title || ({ fr: 'Non spécifié', nl: 'Niet opgegeven', en: 'Unspecified' }[language] || 'Non spécifié');
      map[role] = (map[role] || 0) + emp.total_time_ms;
    });

    const palette = [
      '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', 
      '#ec4899', '#06b6d4', '#6366f1', '#14b8a6', 
      '#f97316', '#84cc16', '#a855f7'
    ];

    const isRoleActive = crossFilter.type === 'role';
    const activeRole = crossFilter.value;

    const data = Object.entries(map).map(([name, ms], i) => {
      const isSelected = isRoleActive && activeRole === name;
      return {
        name,
        value: Number((ms / 3600000).toFixed(1)),
        ms,
        itemStyle: { 
          color: palette[i % palette.length],
          opacity: isRoleActive ? (isSelected ? 1 : 0.25) : 1,
          borderColor: isSelected ? '#10b981' : '#ffffff',
          borderWidth: isSelected ? 3 : 2
        }
      };
    }).sort((a, b) => b.value - a.value);

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          const h = Math.floor(params.data.ms / 3600000);
          const m = Math.floor((params.data.ms % 3600000) / 60000);
          const isSel = isRoleActive && activeRole === params.name;
          return `
            <div style="font-weight:bold;margin-bottom:4px;">${params.name} ${isSel ? `(${t('activeFilter')})` : ''}</div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${params.color};"></span>
              <span>${h}h ${m}m (${params.percent}%)</span>
            </div>
            <div style="font-size:10px;color:rgba(235,235,245,0.65);margin-top:4px;">${isSel ? (language === 'nl' ? 'Klik om filter te wissen' : language === 'en' ? 'Click to clear filter' : 'Cliquez pour effacer le filtre') : (language === 'nl' ? 'Klik om hele pagina te filteren' : language === 'en' ? 'Click to filter the page' : 'Cliquez pour filtrer la page')}</div>
          `;
        },
        backgroundColor: 'rgba(28, 28, 30, 0.94)',
        borderColor: 'rgba(255, 255, 255, 0.14)',
        textStyle: { color: '#ffffff', fontSize: 12 }
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        left: '58%',
        right: '2%',
        top: 'middle',
        itemWidth: 8,
        itemHeight: 8,
        itemGap: 6,
        textStyle: {
          color: '#64748b',
          fontSize: 10.5,
          fontWeight: 600
        },
        formatter: (name) => {
          const item = data.find(d => d.name === name);
          const truncName = name.length > 12 ? name.substring(0, 10) + '..' : name;
          return `${truncName} (${item ? item.value : 0}h)`;
        }
      },
      series: [
        {
          name: t('hoursByRole'),
          type: 'pie',
          radius: ['48%', '70%'],
          center: ['30%', '50%'],
          avoidLabelOverlap: false,
          cursor: 'pointer',
          itemStyle: {
            borderRadius: 6,
            borderColor: '#ffffff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            scale: true,
            scaleSize: 5,
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.2)'
            }
          },
          labelLine: {
            show: false
          },
          data: data
        }
      ]
    };
  };

  const getDailyTrendOption = () => {
    const dailyMap = {};
    const dataset = crossFilter.type === 'role' || crossFilter.type === 'employee'
      ? crossFilteredGroupedTimesheets
      : groupedTimesheets;

    dataset.forEach(g => {
      if (g.date) {
        dailyMap[g.date] = (dailyMap[g.date] || 0) + (g.total_time_ms || 0);
      }
    });

    const sortedDates = sortedDailyDates;
    const dayNames = language === 'fr'
      ? ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
      : language === 'nl'
      ? ['Zo', 'Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const xLabels = sortedDates.map(d => {
      const parts = d.split('-');
      const dateObj = new Date(d + 'T00:00:00');
      const dayName = !isNaN(dateObj.getTime()) ? dayNames[dateObj.getDay()] : '';
      const dayMonth = parts.length === 3 ? `${parts[2]}.${parts[1]}` : d;
      return `${dayName}\n${dayMonth}`;
    });
    const hoursValues = sortedDates.map(d => Number(((dailyMap[d] || 0) / 3600000).toFixed(1)));

    const isDayActive = crossFilter.type === 'day';
    const activeDay = crossFilter.value;

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: (params) => {
          const item = params[0];
          if (!item) return '';
          const dateStr = sortedDates[item.dataIndex];
          const dObj = dateStr ? new Date(dateStr + 'T00:00:00') : null;
          const formattedDate = dObj ? dObj.toLocaleDateString(locale || 'fr-BE', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : item.name;
          const isSel = isDayActive && activeDay === dateStr;
          return `
            <div style="font-weight:bold;margin-bottom:4px;text-transform:capitalize;">${formattedDate} ${isSel ? `(${t('activeFilter')})` : ''}</div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:#10b981;"></span>
              <span>${t('colTotalHours')}: <strong>${item.value}h</strong></span>
            </div>
            <div style="font-size:10px;color:rgba(235,235,245,0.65);margin-top:4px;">${isSel ? t('clickToCancelFilter') : t('clickToFilterPage')}</div>
          `;
        },
        backgroundColor: 'rgba(28, 28, 30, 0.94)',
        borderColor: 'rgba(255, 255, 255, 0.14)',
        textStyle: { color: '#ffffff', fontSize: 12 }
      },
      grid: {
        left: '2%',
        right: '3%',
        bottom: '12%',
        top: '14%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: xLabels,
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: { 
          interval: 0,
          color: (val, idx) => {
            const dateStr = sortedDates[idx];
            if (isDayActive && activeDay === dateStr) return '#10b981';
            const d = new Date(dateStr + 'T00:00:00');
            const isWeekend = d.getDay() === 0 || d.getDay() === 6;
            return isWeekend ? '#94a3b8' : '#475569';
          }, 
          fontSize: 10.5, 
          lineHeight: 14,
          fontWeight: (val, idx) => {
            const dateStr = sortedDates[idx];
            return isDayActive && activeDay === dateStr ? 'bold' : 600;
          },
          rotate: xLabels.length > 15 ? 35 : 0
        }
      },
      yAxis: {
        type: 'value',
        name: t('workedHours'),
        nameTextStyle: { color: '#94a3b8', fontSize: 11, fontWeight: 600 },
        splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } },
        axisLabel: { color: '#94a3b8', fontSize: 11 }
      },
      series: [
        {
          name: t('workedHours'),
          type: 'bar',
          barMaxWidth: 28,
          cursor: 'pointer',
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: (params) => {
              const dateStr = sortedDates[params.dataIndex];
              if (isDayActive) {
                return activeDay === dateStr ? '#10b981' : 'rgba(16, 185, 129, 0.2)';
              }
              return {
                type: 'linear',
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: '#10b981' },
                  { offset: 1, color: '#059669' }
                ]
              };
            }
          },
          label: {
            show: xLabels.length <= 14,
            position: 'top',
            color: '#059669',
            fontWeight: 'bold',
            fontSize: 10,
            formatter: (p) => p.value > 0 ? `${p.value}h` : ''
          },
          data: hoursValues
        },
        {
          name: t('hoursTrend'),
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: { color: '#f59e0b', borderWidth: 2, borderColor: '#fff' },
          lineStyle: { width: 2.5, color: '#f59e0b', opacity: isDayActive ? 0.35 : 1 },
          data: hoursValues
        }
      ]
    };
  };

  const getFilteredEmployeeSummaries = (search) => {
    const source = crossFilteredEmployeeSummaryTotals;
    if (!search) return source;
    const q = search.toLowerCase();
    return source.filter(emp =>
      emp.name.toLowerCase().includes(q) ||
      (emp.employee_code && emp.employee_code.toLowerCase().includes(q)) ||
      (emp.job_title && emp.job_title.toLowerCase().includes(q))
    );
  };

  // Helper pentru determinarea statutului Demo al companiei
  const isDemoTenant = Boolean(
    tenant?.is_demo === true || 
    tenant?.subscription_status === 'DEMO' || 
    tenant?.subscription_status === 'PENDING_SUBSCRIPTION' ||
    (!tenant?.subscription_status && !tenant?.has_active_subscription)
  );

  // 1. Export Excel Centralizator (Total per Angajat)
  const handleExportSummary = ({ search } = {}) => {
    const list = getFilteredEmployeeSummaries(search);
    const periodText = `${formatDisplayDate(startDate)} - ${formatDisplayDate(endDate)}`;

    const summaryRows = list.map((emp, idx) => ({
      [EX.colNo]: idx + 1,
      [EX.colEmp]: emp.name,
      [EX.colCode]: emp.employee_code || '-',
      [EX.colRole]: emp.job_title || '-',
      [EX.colPeriod]: periodText,
      [EX.colDays]: emp.days_worked,
      [EX.colSessions]: emp.total_sessions,
      [EX.colHours]: emp.total_time_str,
      [EX.colHoursDec]: emp.total_hours_decimal,
      [EX.colAvgDay]: emp.avg_daily_str
    }));

    if (summaryRows.length > 0) {
      const grandTotalDays = list.reduce((sum, e) => sum + e.days_worked, 0);
      const grandTotalSessions = list.reduce((sum, e) => sum + e.total_sessions, 0);
      const grandTotalMs = list.reduce((sum, e) => sum + e.total_time_ms, 0);
      const grandTotalHoursDecimal = Number((grandTotalMs / (1000 * 60 * 60)).toFixed(2));

      summaryRows.push({
        [EX.colNo]: 'TOTAL',
        [EX.colEmp]: `${list.length} ${EX.empUnit}`,
        [EX.colCode]: '-',
        [EX.colRole]: '-',
        [EX.colPeriod]: periodText,
        [EX.colDays]: grandTotalDays,
        [EX.colSessions]: grandTotalSessions,
        [EX.colHours]: formatDurationHelper(grandTotalMs),
        [EX.colHoursDec]: grandTotalHoursDecimal,
        [EX.colAvgDay]: '-'
      });
    }

    const ws = XLSX.utils.json_to_sheet(summaryRows);
    ws['!cols'] = [
      { wch: 8 },
      { wch: 28 },
      { wch: 14 },
      { wch: 22 },
      { wch: 25 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
      { wch: 20 },
      { wch: 16 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, EX.sheetTotal);
    const fileName = `${isDemoTenant ? 'DEMO_' : ''}${EX.fileTotal}_${startDate}_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // 2. Export Excel Detaliat (pe Zile)
  const handleExportDetailed = ({ search } = {}) => {
    let rowsToExport = crossFilteredGroupedTimesheets;
    if (search) {
      const q = search.toLowerCase();
      rowsToExport = crossFilteredGroupedTimesheets.filter(r => 
        (r.first_name && r.first_name.toLowerCase().includes(q)) ||
        (r.last_name && r.last_name.toLowerCase().includes(q)) ||
        (r.employee_code && r.employee_code.toLowerCase().includes(q))
      );
    }

    const detailedRows = rowsToExport.map((row, idx) => ({
      [EX.colNo]: idx + 1,
      [EX.colEmp]: `${row.first_name || ''} ${row.last_name || ''} (${row.employee_code || '-'})`.trim(),
      [EX.colDate]: new Date(row.date).toLocaleDateString(locale || 'fr-BE'),
      [EX.colFirstIn]: row.first_in ? new Date(row.first_in.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
      [EX.colLastOut]: row.last_out ? new Date(row.last_out.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
      [EX.colSessionsShort]: row.intervals ? row.intervals.length.toString() : '0',
      [EX.colHours]: row.total_time_str
    }));

    const ws = XLSX.utils.json_to_sheet(detailedRows);
    ws['!cols'] = [
      { wch: 8 },
      { wch: 28 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 10 },
      { wch: 14 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, EX.sheetDaily);
    const fileName = `${isDemoTenant ? 'DEMO_' : ''}${EX.fileDaily}_${startDate}_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // 3. Export Excel Complet (Ambele Foi)
  const handleExportBoth = ({ search } = {}) => {
    const list = getFilteredEmployeeSummaries(search);
    const periodText = `${formatDisplayDate(startDate)} - ${formatDisplayDate(endDate)}`;

    const summaryRows = list.map((emp, idx) => ({
      [EX.colNo]: idx + 1,
      [EX.colEmp]: emp.name,
      [EX.colCode]: emp.employee_code || '-',
      [EX.colRole]: emp.job_title || '-',
      [EX.colPeriod]: periodText,
      [EX.colDays]: emp.days_worked,
      [EX.colSessions]: emp.total_sessions,
      [EX.colHours]: emp.total_time_str,
      [EX.colHoursDec]: emp.total_hours_decimal,
      [EX.colAvgDay]: emp.avg_daily_str
    }));

    if (summaryRows.length > 0) {
      const grandTotalDays = list.reduce((sum, e) => sum + e.days_worked, 0);
      const grandTotalSessions = list.reduce((sum, e) => sum + e.total_sessions, 0);
      const grandTotalMs = list.reduce((sum, e) => sum + e.total_time_ms, 0);
      const grandTotalHoursDecimal = Number((grandTotalMs / (1000 * 60 * 60)).toFixed(2));

      summaryRows.push({
        [EX.colNo]: 'TOTAL',
        [EX.colEmp]: `${list.length} ${EX.empUnit}`,
        [EX.colCode]: '-',
        [EX.colRole]: '-',
        [EX.colPeriod]: periodText,
        [EX.colDays]: grandTotalDays,
        [EX.colSessions]: grandTotalSessions,
        [EX.colHours]: formatDurationHelper(grandTotalMs),
        [EX.colHoursDec]: grandTotalHoursDecimal,
        [EX.colAvgDay]: '-'
      });
    }

    let detailedData = crossFilteredGroupedTimesheets;
    if (search) {
      const q = search.toLowerCase();
      detailedData = crossFilteredGroupedTimesheets.filter(r => 
        (r.first_name && r.first_name.toLowerCase().includes(q)) ||
        (r.last_name && r.last_name.toLowerCase().includes(q)) ||
        (r.employee_code && r.employee_code.toLowerCase().includes(q))
      );
    }

    const detailedRows = detailedData.map((row, idx) => ({
      [EX.colNo]: idx + 1,
      [EX.colEmp]: `${row.first_name || ''} ${row.last_name || ''} (${row.employee_code || '-'})`.trim(),
      [EX.colDate]: new Date(row.date).toLocaleDateString(locale || 'fr-BE'),
      [EX.colFirstIn]: row.first_in ? new Date(row.first_in.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
      [EX.colLastOut]: row.last_out ? new Date(row.last_out.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
      [EX.colSessionsShort]: row.intervals ? row.intervals.length.toString() : '0',
      [EX.colHours]: row.total_time_str
    }));

    const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
    wsSummary['!cols'] = [
      { wch: 8 }, { wch: 28 }, { wch: 14 }, { wch: 22 }, { wch: 25 },
      { wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 20 }, { wch: 16 }
    ];

    const wsDetailed = XLSX.utils.json_to_sheet(detailedRows);
    wsDetailed['!cols'] = [
      { wch: 8 }, { wch: 28 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 10 }, { wch: 14 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSummary, EX.sheetTotal);
    XLSX.utils.book_append_sheet(wb, wsDetailed, EX.sheetDaily);

    const fileName = `${isDemoTenant ? 'DEMO_' : ''}${EX.fileBoth}_${startDate}_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // 4. Export Registru Oficial de Prezență (Conformitate UE & Belgia)
  const handleExportItm = ({ search } = {}) => {
    let rowsToExport = crossFilteredGroupedTimesheets;
    if (search) {
      const q = search.toLowerCase();
      rowsToExport = crossFilteredGroupedTimesheets.filter(r => 
        (r.first_name && r.first_name.toLowerCase().includes(q)) ||
        (r.last_name && r.last_name.toLowerCase().includes(q)) ||
        (r.employee_code && r.employee_code.toLowerCase().includes(q))
      );
    }

    const itmRows = rowsToExport.map((row, idx) => ({
      [EX.colNo]: idx + 1,
      [EX.colFullEmp]: `${row.first_name || ''} ${row.last_name || ''}`.trim(),
      [EX.colCode]: row.employee_code || '-',
      [EX.colPost]: row.job_title || EX.empDefault,
      [EX.colDate]: new Date(row.date).toLocaleDateString(locale || 'fr-BE'),
      [EX.colStartProg]: row.first_in ? new Date(row.first_in.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '-',
      [EX.colEndProg]: row.last_out ? new Date(row.last_out.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '-',
      [EX.colHoursWorked]: row.total_time_str,
      [EX.colLegal]: isDemoTenant ? EX.demoLegal : EX.prodLegal,
      [EX.colCert]: isDemoTenant ? EX.demoCert : EX.prodCert,
      [EX.colSign]: ''
    }));

    const ws = XLSX.utils.json_to_sheet(itmRows);
    ws['!cols'] = [
      { wch: 8 },
      { wch: 28 },
      { wch: 14 },
      { wch: 20 },
      { wch: 14 },
      { wch: 28 },
      { wch: 28 },
      { wch: 18 },
      { wch: 24 },
      { wch: 45 },
      { wch: 20 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, EX.sheetReg);
    const fileName = `${isDemoTenant ? 'DEMO_' : ''}${EX.fileReg}_${startDate}_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // 5. Export Secrétariats Sociaux (BE) via moteur paie backend (SD Worx, Liantis, Securex, Partena, Acerta)
  const handleExportSocialSecretariat = async () => {
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      const q = new URLSearchParams({ startDate, endDate, locationId });
      const res = await fetch(`${apiUrl}/api/tenants/${tenant.id}/payroll-summary?${q.toString()}`);
      if (!res.ok) return;
      const payload = await res.json();
      const digest = payload.digestSha256 || '';
      const rows = (payload.rows || []).map((r) => ({
        [EX.payrollColMat]: r.employee_code || '-',
        [EX.colFullEmp]: r.full_name || '-',
        [EX.payrollColNiss]: r.niss_insz || '-',
        [EX.payrollColCp]: r.commission_paritaire || '-',
        [EX.payrollColContract]: r.contract_type || 'CDI',
        [EX.payrollColDimStatus]: r.dimona_status || '-',
        [EX.payrollColDimRef]: r.dimona_reference || '-',
        [EX.colDays]: r.daysWorked || 0,
        [EX.payrollColReg]: Number(((r.regularMinutes || 0) / 60).toFixed(2)),
        [EX.payrollColOt]: Number(((r.overtimeMinutes || 0) / 60).toFixed(2)),
        [EX.payrollColNight]: Number(((r.nightMinutes || 0) / 60).toFixed(2)),
        [EX.payrollColSun]: Number(((r.sundayHolidayMinutes || 0) / 60).toFixed(2)),
        [EX.payrollColBreak]: Number(((r.breakMinutes || 0) / 60).toFixed(2)),
        [EX.colHoursDec]: Number(((r.totalMinutes || 0) / 60).toFixed(2)),
        [EX.payrollColHash]: digest
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 12 }, { wch: 24 }, { wch: 16 }, { wch: 18 }, { wch: 12 },
        { wch: 14 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 16 },
        { wch: 18 }, { wch: 18 }, { wch: 14 }, { wch: 16 }, { wch: 66 }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, EX.payrollSheet);
      const fileName = `${isDemoTenant ? 'DEMO_' : ''}${EX.payrollFile}_${startDate}_${endDate}.xlsx`;
      XLSX.writeFile(wb, fileName);
    } catch (err) {
      console.error('Error exporting social secretariat payroll:', err);
    }
  };

  const exportOptions = useMemo(() => {
    if (employeeId) return null;
    return [
      {
        id: 'official',
        label: t('itmExportTitle'),
        description: t('itmExportDesc'),
        onClick: handleExportItm
      },
      {
        id: 'payroll_be',
        label: EX.payrollExportTitle,
        description: EX.payrollExportDesc,
        onClick: handleExportSocialSecretariat
      },
      {
        id: 'summary',
        label: t('summaryExportTitle'),
        description: t('summaryExportDesc'),
        onClick: handleExportSummary
      },
      {
        id: 'detailed',
        label: t('detailedExportTitle'),
        description: t('detailedExportDesc'),
        onClick: handleExportDetailed
      },
      {
        id: 'both',
        label: t('bothExportTitle'),
        description: t('bothExportDesc'),
        onClick: handleExportBoth
      }
    ];
  }, [crossFilteredEmployeeSummaryTotals, crossFilteredGroupedTimesheets, startDate, endDate, locationId, employeeId, t, language]);

  const summaryColumns = useMemo(() => [
    {
      key: 'name',
      label: t('colEmployee'),
      exportRender: (row) => `${row.first_name || ''} ${row.last_name || ''} (${row.employee_code || '-'})`.trim(),
      render: (row) => (
        <Link 
          to={`/admin/employees/${row.employee_id}?tab=details`} 
          className="flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 p-1 -m-1 rounded-lg transition-colors cursor-pointer group min-w-[170px]"
        >
          {row.avatar_path && !row.avatar_path.includes('default-avatar') ? (
            <img 
              src={row.avatar_path.startsWith('http') ? row.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${row.avatar_path}`} 
              alt="" 
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 group-hover:border-primary-300 transition-colors shrink-0" 
              onError={(e) => { 
                e.target.style.display = 'none'; 
                if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div 
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors shrink-0"
            style={row.avatar_path && !row.avatar_path.includes('default-avatar') ? { display: 'none' } : {}}
          >
            {(row.first_name?.[0] || '?')}{(row.last_name?.[0] || '')}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">
              {row.first_name} {row.last_name}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
              Cod: {row.employee_code || '-'}
            </div>
          </div>
        </Link>
      ),
      sortable: true
    },
    {
      key: 'job_title',
      label: t('colRole'),
      exportRender: (row) => row.job_title || '-',
      render: (row) => (
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 min-w-[120px] inline-block">
          {row.job_title || '-'}
        </span>
      ),
      sortable: true
    },
    {
      key: 'days_worked',
      label: t('colDaysSessions'),
      exportRender: (row) => `${row.days_worked} ${row.days_worked === 1 ? t('dayUnitSingle') : t('dayUnitPlural')} / ${row.total_sessions} ${row.total_sessions === 1 ? t('sessionUnitSingle') : t('sessionUnitPlural')}`,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="ui-accent-badge flex items-center gap-1.5 px-2.5 py-1 rounded-lg w-fit text-xs font-bold shrink-0">
            <Calendar size={13} />
            <span>{row.days_worked} {row.days_worked === 1 ? t('dayUnitSingle') : t('dayUnitPlural')}</span>
          </div>
          <span className="text-slate-300 dark:text-slate-600 font-bold select-none">•</span>
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md w-fit text-xs font-bold shrink-0">
            <span>{row.total_sessions}</span>
            <span className="text-[10px] uppercase">{row.total_sessions === 1 ? t('sessionUnitSingle') : t('sessionUnitPlural')}</span>
          </div>
        </div>
      ),
      sortable: true
    },
    {
      key: 'total_time_ms',
      label: t('colTotalHours'),
      exportRender: (row) => row.total_time_str,
      render: (row) => (
        <div className="flex flex-col items-start gap-0.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {row.total_time_str}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              ({row.total_hours_decimal}h)
            </span>
          </div>
          {row.has_ongoing && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {t('onShiftBadge')}
            </span>
          )}
        </div>
      ),
      sortable: true
    },
    {
      key: 'avg_daily_ms',
      label: t('colAvgDaily'),
      exportRender: (row) => row.avg_daily_str,
      render: (row) => (
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
          {row.avg_daily_str}
        </span>
      ),
      sortable: true
    }
  ], [t]);

  const tableData = useMemo(() => {
    if (!employeeId) {
      return viewMode === 'summary' ? crossFilteredEmployeeSummaryTotals : crossFilteredGroupedTimesheets;
    }

    const rows = [];
    crossFilteredGroupedTimesheets.forEach(group => {
      const isToday = new Date().toLocaleDateString('en-CA') === group.date;
      group.intervals.forEach((interval, index) => {
        let ms = 0;
        let ongoing_ms = 0;
        if (interval.in && interval.out) {
          ms = interval.out - interval.in;
        } else if (interval.in && !interval.out) {
          if (isToday) {
            ongoing_ms = new Date() - interval.in;
          }
        }
        
        const totalMs = ms + ongoing_ms;
        const formatDuration = (valMs) => {
          const h = Math.floor(valMs / (1000 * 60 * 60));
          const mm = Math.floor((valMs % (1000 * 60 * 60)) / (1000 * 60));
          return `${h}h ${mm}m`;
        };

        rows.push({
          id: `${group.id}_${index}`,
          employee_id: group.employee_id,
          first_name: group.first_name,
          last_name: group.last_name,
          job_title: group.job_title,
          date: group.date,
          in: interval.in,
          out: interval.out,
          total_time_ms: totalMs,
          total_time_str: totalMs > 0 ? formatDuration(totalMs) : '-',
          is_ongoing: ongoing_ms > 0,
          missing_out: !interval.out && !isToday,
          is_manual: interval.raw_out?.is_manual
        });
      });
    });
    return rows.sort((a, b) => {
       const dateDiff = new Date(b.date) - new Date(a.date);
       if (dateDiff !== 0) return dateDiff;
       return (b.in || 0) - (a.in || 0);
    });
  }, [crossFilteredGroupedTimesheets, employeeId, viewMode, crossFilteredEmployeeSummaryTotals]);

  const baseColumns = [
    {
      key: 'first_name',
      label: t('colEmployee'),
      exportRender: (row) => `${row.first_name} ${row.last_name} (${row.employee_code || '-'})`,
      render: (row) => (
        <Link to={`/admin/employees/${row.employee_id}?tab=details`} className="flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 p-1 -m-1 rounded-lg transition-colors cursor-pointer group min-w-[170px]">
          {row.avatar_path && !row.avatar_path.includes('default-avatar') ? (
            <img 
              src={( row.avatar_path?.startsWith('http') ? row.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${row.avatar_path}` )} 
              alt="" 
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 group-hover:border-primary-300 transition-colors shrink-0" 
              onError={(e) => { 
                e.target.style.display = 'none'; 
                if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'flex';
              }} 
            />
          ) : null}
          <div 
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors shrink-0"
            style={row.avatar_path && !row.avatar_path.includes('default-avatar') ? { display: 'none' } : {}}
          >
            {(row.first_name?.[0] || '?')}{(row.last_name?.[0] || '')}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">{row.first_name} {row.last_name}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">Code: {row.employee_code || '-'}</div>
          </div>
        </Link>
      ),
      sortable: true
    },
    {
      key: 'date',
      label: t('colDate'),
      exportRender: (row) => new Date(row.date).toLocaleDateString(locale || 'fr-BE'),
      render: (row) => (
        <span className="text-sm font-bold text-slate-800 dark:text-white">
          {new Date(row.date).toLocaleDateString(locale || 'fr-BE')}
        </span>
      ),
      sortable: true
    },
    {
      key: 'first_in',
      label: t('firstIn'),
      exportRender: (row) => row.first_in ? new Date(row.first_in.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
      render: (row) => row.first_in ? (
        <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold text-sm bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1 rounded-lg w-fit">
          <LogIn size={14} />
          {new Date(row.first_in.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' })}
        </div>
      ) : <span className="text-slate-400">-</span>
    },
    {
      key: 'last_out',
      label: t('lastOut'),
      exportRender: (row) => row.last_out ? new Date(row.last_out.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
      render: (row) => row.last_out ? (
        <div className="flex flex-col gap-1">
          <div className={`flex items-center gap-1.5 font-bold text-sm px-2.5 py-1 rounded-lg w-fit ${row.last_out.is_manual ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40' : 'ui-accent-badge'}`}>
            {row.last_out.is_manual ? (
              <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-current flex items-center justify-center text-[9px] font-black">M</span>
            ) : (
              <LogOut size={14} />
            )}
            {new Date(row.last_out.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      ) : <span className="text-slate-400">-</span>
    },
    {
      key: 'sessions_count',
      label: t('sessionsCount'),
      exportRender: (row) => row.intervals ? row.intervals.length.toString() : '0',
      render: (row) => (
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-md w-fit text-xs font-bold">
          <span>{row.intervals ? row.intervals.length : 0}</span>
          <span className="text-[10px] uppercase">{row.intervals?.length === 1 ? t('sessionUnitSingle') : t('sessionUnitPlural')}</span>
        </div>
      )
    },
    {
      key: 'total_time_str',
      label: t('colTotalHours'),
      render: (row) => (
        <div className="flex flex-col items-start gap-1">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {row.total_time_str}
          </span>
          {row.is_ongoing && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-bold whitespace-nowrap shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shrink-0"></div>
              <span className="whitespace-nowrap">{t('onShiftBadge')}</span>
            </span>
          )}
          {row.missing_out && (
            <button
              onClick={() => setCloseShiftModal({ isOpen: true, rowData: row, date: row.date, time: '17:00' })}
              className="flex items-center gap-1 mt-1 text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 text-xs font-medium hover:underline transition-colors cursor-pointer"
              title={t('closeShiftTooltip')}
            >
              <AlertTriangle size={12} />
              {t('manualCloseBadge')}
            </button>
          )}
        </div>
      )
    }
  ];
  
  const columns = useMemo(() => {
    if (employeeId) {
      return [
        {
          key: 'nume',
          label: t('employeeName'),
          hidden: true,
          exportRender: (row) => `${row.first_name || ''} ${row.last_name || ''}`.trim()
        },
        {
          key: 'functie',
          label: t('colRole'),
          hidden: true,
          exportRender: (row) => row.job_title || '-'
        },
        {
          key: 'date',
          label: t('colDate'),
          exportRender: (row) => new Date(row.date).toLocaleDateString(locale || 'fr-BE'),
          render: (row) => (
            <span className="text-sm font-medium text-slate-800 dark:text-white">
              {new Date(row.date).toLocaleDateString(locale || 'fr-BE')}
            </span>
          )
        },
        {
          key: 'in',
          label: t('colIn'),
          exportRender: (row) => row.in ? new Date(row.in).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
          render: (row) => row.in ? (
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium text-sm bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1 rounded-lg w-fit">
              <LogIn size={14} />
              {new Date(row.in).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' })}
            </div>
          ) : <span className="text-slate-400">-</span>
        },
        {
          key: 'out',
          label: t('colOut'),
          exportRender: (row) => row.out ? new Date(row.out).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' }) : '-',
          render: (row) => row.out ? (
            <div className={`flex items-center gap-1.5 font-medium text-sm px-2.5 py-1 rounded-lg w-fit ${row.is_manual ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40' : 'ui-accent-badge'}`}>
              {row.is_manual ? (
                <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-current flex items-center justify-center text-[9px] font-black">M</span>
              ) : (
                <LogOut size={14} />
              )}
              {new Date(row.out).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' })}
            </div>
          ) : <span className="text-slate-400">-</span>
        },
        {
          key: 'total_time_str',
          label: t('colDuration'),
          aggregate: (rows) => {
            const sumMs = rows.reduce((sum, row) => sum + (row.total_time_ms || 0), 0);
            if (sumMs === 0) return '-';
            const h = Math.floor(sumMs / (1000 * 60 * 60));
            const mm = Math.floor((sumMs % (1000 * 60 * 60)) / (1000 * 60));
            return `${h}h ${mm}m`;
          },
          render: (row) => (
            <div className="flex flex-col items-start gap-1">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {row.total_time_str}
              </span>
              {row.is_ongoing && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-bold whitespace-nowrap shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shrink-0"></div>
                  <span className="whitespace-nowrap">{t('onShiftBadge')}</span>
                </span>
              )}
              {row.missing_out && (
                <button
                  onClick={() => setCloseShiftModal({ isOpen: true, rowData: row, date: row.date, time: '17:00' })}
                  className="flex items-center gap-1 mt-1 text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 text-xs font-medium hover:underline transition-colors cursor-pointer"
                  title={t('closeShiftTooltip')}
                >
                  <AlertTriangle size={12} />
                  {t('manualCloseBadge')}
                </button>
              )}
            </div>
          )
        }
      ];
    } else if (viewMode === 'summary') {
      return summaryColumns;
    } else {
      return baseColumns;
    }
  }, [employeeId, viewMode, summaryColumns, baseColumns, t, language]);

  const tableFilters = (
    <div className="flex flex-wrap items-center gap-2 w-full py-0.5">
      {crossFilter.type && (
        <div className="flex items-center gap-1.5 px-3 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-xs font-bold text-emerald-800 dark:text-emerald-200 shrink-0 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="truncate max-w-[160px] sm:max-w-none">{crossFilter.label}</span>
          <button 
            type="button" 
            onClick={clearCrossFilter} 
            className="p-0.5 hover:bg-emerald-200/60 dark:hover:bg-emerald-800 rounded-full cursor-pointer transition-colors text-emerald-700 dark:text-emerald-300 ml-0.5" 
            title={t('removeFilter')}
          >
            <X size={13} />
          </button>
        </div>
      )}

      <select 
        value={actionFilter}
        onChange={(e) => setActionFilter(e.target.value)}
        className="px-3 h-10 rounded-full border border-slate-200 dark:border-slate-700 text-base sm:text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer w-auto shrink-0 shadow-xs"
      >
        <option value="all">{t('allActions')}</option>
        <option value="in">{t('onlyIn')}</option>
        <option value="out">{t('onlyOut')}</option>
      </select>

      <select 
        value={locationId}
        onChange={(e) => setLocationId(e.target.value)}
        className="px-3 h-10 rounded-full border border-slate-200 dark:border-slate-700 text-base sm:text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer w-auto max-w-[160px] truncate shrink-0 shadow-xs"
      >
        <option value="all">{t('allLocations')}</option>
        {locations.map(loc => (
          <option key={loc.id} value={loc.id}>{loc.name}</option>
        ))}
      </select>

      <select 
        value={periodFilter}
        onChange={handlePeriodChange}
        className="px-3 h-10 rounded-full border border-slate-200 dark:border-slate-700 text-base sm:text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer w-auto shrink-0 shadow-xs"
      >
        <option value="today">{t('today')}</option>
        <option value="yesterday">{t('yesterday')}</option>
        <option value="this_week">{t('thisWeek')}</option>
        <option value="this_month">{t('currentMonth')}</option>
        <option value="last_month">{t('lastMonth')}</option>
        <option value="this_year">{t('thisYear')}</option>
        <option value="last_year">{t('lastYear')}</option>
        <option value="custom">{t('customPeriod')}</option>
      </select>
      
      <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 h-10 shadow-xs focus-within:ring-2 focus-within:ring-primary-500 transition-colors shrink-0">
        <Calendar size={14} className="text-slate-400 shrink-0 mr-1" />
        <input 
          type="date" 
          value={startDate}
          onChange={handleDateManualChange(setStartDate)}
          onClick={(e) => e.target.showPicker?.()}
          className="text-base sm:text-sm font-bold text-slate-700 dark:text-slate-300 bg-transparent outline-none cursor-pointer w-[115px] text-center [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:w-0 [&::-webkit-calendar-picker-indicator]:opacity-0"
          title={t('startDate')}
        />
        <span className="text-slate-300 dark:text-slate-600 font-bold select-none px-0.5">-</span>
        <input 
          type="date" 
          value={endDate}
          onChange={handleDateManualChange(setEndDate)}
          onClick={(e) => e.target.showPicker?.()}
          className="text-base sm:text-sm font-bold text-slate-700 dark:text-slate-300 bg-transparent outline-none cursor-pointer w-[115px] text-center [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:w-0 [&::-webkit-calendar-picker-indicator]:opacity-0"
          title={t('endDate')}
        />
      </div>
    </div>
  );

  return (
    <div className={`w-full flex flex-col h-full ${!employeeId ? 'space-y-6' : 'space-y-4'}`}>
      {!employeeId && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          {/* Toggle Vizualizare: Total pe Angajat vs Detaliat pe Zile */}
          <div className="ui-segmented shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('summary')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'summary'
                  ? 'ui-segment-active'
                  : 'ui-segment'
              }`}
            >
              <Users size={14} className="shrink-0" />
              <span>{t('totalPerEmployee')}</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/15 font-semibold tabular-nums">
                {employeeSummaryTotals.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('detailed')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'detailed'
                  ? 'ui-segment-active'
                  : 'ui-segment'
              }`}
            >
              <Calendar size={14} className="shrink-0" />
              <span>{t('detailedByDays')}</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/15 font-semibold tabular-nums">
                {groupedTimesheets.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('audits')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'audits'
                  ? 'ui-segment-active'
                  : 'ui-segment'
              }`}
            >
              <ShieldCheck size={14} className="shrink-0" />
              <span>{EX.auditTabLabel}</span>
            </button>
          </div>

          {/* Buton Export Excel aliniat ultimul spre dreapta */}
          {exportOptions && exportOptions.length > 0 && (
            <div className="relative inline-flex rounded-full shadow-sm shrink-0">
              <button
                type="button"
                onClick={() => exportOptions[0].onClick()}
                className="flex items-center pl-4 pr-3 h-10 rounded-l-full bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                title={exportOptions[0].description || exportOptions[0].label}
              >
                <Download size={16} className="mr-2" />
                {t('exportExcel')}
              </button>
              <button
                type="button"
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className="flex items-center justify-center px-2.5 h-10 rounded-r-full bg-green-700 hover:bg-green-800 text-white border-l border-green-500/50 transition-colors cursor-pointer shadow-sm"
                title={t('exportOptionsTitle')}
                aria-label={t('exportOptionsTitle')}
              >
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${
                    isExportMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

                {isExportMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsExportMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 py-2 divide-y divide-slate-100 dark:divide-slate-700/60 animate-in fade-in zoom-in-95">
                      <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {t('exportOptionsTitle')}
                      </div>
                      <div className="py-1">
                        {exportOptions.map((opt, idx) => (
                          <button
                            key={opt.id || idx}
                            type="button"
                            onClick={() => {
                              setIsExportMenuOpen(false);
                              opt.onClick();
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex flex-col group transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400">
                                {opt.label}
                              </span>
                              {idx === 0 && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300">
                                  {t('primaryOption')}
                                </span>
                              )}
                            </div>
                            {opt.description && (
                              <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {opt.description}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
        </div>
      )}

      {/* Panou Grafice & KPI Rapoarte */}
      {!employeeId && viewMode !== 'audits' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* 4 Carduri KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Ore */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Clock size={22} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t('totalWorkedHours')}</div>
                <div className="text-xl font-black text-slate-900 dark:text-white truncate">
                  {analyticsSummary.totalHours}h {analyticsSummary.totalMins}m
                </div>
                <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {analyticsSummary.totalHoursDecimal} {t('hoursInPeriod')}
                </div>
              </div>
            </div>

            {/* Card 2: Angajați Activi */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Users size={22} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t('activeEmployees')}</div>
                <div className="text-xl font-black text-slate-900 dark:text-white truncate">
                  {analyticsSummary.activeEmployeesCount} {t('peopleUnit')}
                </div>
                <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {analyticsSummary.totalDaysWorked} {t('daysWorkedClocked')}
                </div>
              </div>
            </div>

            {/* Card 3: Medie / Angajat */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <TrendingUp size={22} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t('avgPerEmployee')}</div>
                <div className="text-xl font-black text-slate-900 dark:text-white truncate">
                  {analyticsSummary.avgPerEmployeeStr}
                </div>
                <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {t('dailyAvg')}: {analyticsSummary.avgDailyStr}
                </div>
              </div>
            </div>

            {/* Card 4: Sesiuni Pontaj */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 size={22} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t('totalSessions')}</div>
                <div className="text-xl font-black text-slate-900 dark:text-white truncate">
                  {analyticsSummary.totalSessions} {t('clockEvents')}
                </div>
                <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 truncate">
                  {locations.find(l => String(l.id) === String(locationId))?.name || t('allLocations')}
                </div>
              </div>
            </div>
          </div>

          {/* Grilă Grafice: Donut (Pie) + Trend Zilnic + Top Performeri */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Grafic 1: Distribuție Funcții (Donut/Pie) */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">{t('hoursByRole')}</h3>
                  <p className="text-xs text-slate-400">{t('hoursShareByDept')}</p>
                </div>
                <PieChart size={18} className="text-slate-400" />
              </div>

              <div className="h-[275px] w-full relative">
                {employeeSummaryTotals.length > 0 ? (
                  <>
                    <ReactECharts 
                      option={getDonutRoleOption()} 
                      style={{ height: '100%', width: '100%' }}
                      opts={{ renderer: 'svg' }}
                      onEvents={{
                        click: (params) => {
                          if (params && params.name) {
                            toggleCrossFilter('role', params.name, `${t('colRole')}: ${params.name}`);
                          }
                        }
                      }}
                    />
                    {/* Text Suprapus Centrat pe Donut */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ width: '60%' }}>
                      <div className="text-center">
                        <div className="text-base font-black text-slate-800 dark:text-white leading-none">
                          {analyticsSummary.totalHours}h
                        </div>
                        <div className="text-[8px] font-bold text-slate-400 tracking-wider uppercase mt-0.5">
                          TOTAL
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400">
                    {t('noDataInPeriod')}
                  </div>
                )}
              </div>
            </div>

            {/* Grafic 2: Evoluție Zilnică a Orelor (Bar + Trend Line) */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">{t('dailyHoursTrend')}</h3>
                  <p className="text-xs text-slate-400">{t('dailyHoursVolumeDesc')}</p>
                </div>
                <BarChart3 size={18} className="text-slate-400" />
              </div>

              <div className="h-[275px] w-full">
                {groupedTimesheets.length > 0 ? (
                  <ReactECharts 
                    option={getDailyTrendOption()} 
                    style={{ height: '100%', width: '100%' }}
                    opts={{ renderer: 'svg' }}
                    onEvents={{
                      click: (params) => {
                        if (params && params.dataIndex !== undefined) {
                          const dateStr = sortedDailyDates[params.dataIndex];
                          if (dateStr) {
                            const parts = dateStr.split('-');
                            const labelDate = parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : dateStr;
                            toggleCrossFilter('day', dateStr, `${t('colDate')}: ${labelDate}`);
                          }
                        }
                      }
                    }}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400">
                    {t('noDataInPeriod')}
                  </div>
                )}
              </div>
            </div>

            {/* Grafic 3: Top 5 Angajați după Ore Lucrate */}
            <div className="lg:col-span-3 bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">{t('top5Employees')}</h3>
                </div>
                <Award size={18} className="text-amber-500" />
              </div>

              <div className="flex-1 flex flex-col justify-between space-y-1.5">
                {topEmployees.map((emp, idx) => {
                  const maxHours = topEmployees[0]?.total_hours_decimal || 1;
                  const pct = Math.min(100, Math.max(15, Math.round((emp.total_hours_decimal / maxHours) * 100)));
                  const badgeClasses = [
                    'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border-amber-300',
                    'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200 border-slate-300',
                    'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300 border-orange-300',
                    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200',
                    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200'
                  ];

                  const avatarSrc = emp.avatar_path 
                    ? (emp.avatar_path.startsWith('http') ? emp.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${emp.avatar_path}`)
                    : null;

                  const isEmpSelected = crossFilter.type === 'employee' && String(crossFilter.value) === String(emp.employee_id);

                  return (
                    <div 
                      key={emp.employee_id} 
                      onClick={() => toggleCrossFilter('employee', emp.employee_id, `${t('colEmployee')}: ${emp.name}`)}
                      className={`block py-1.5 px-2.5 rounded-xl border transition-all cursor-pointer select-none group ${
                        isEmpSelected 
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-400/40 shadow-xs' 
                          : 'bg-slate-50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-700/60 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                      }`}
                      title={isEmpSelected ? t('clickToCancelFilter') : t('clickToFilterPage')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black border shrink-0 ${badgeClasses[idx] || badgeClasses[4]}`}>
                            {idx + 1}
                          </span>

                          {/* Foto Profil Angajat */}
                          {avatarSrc ? (
                            <img 
                              src={avatarSrc} 
                              alt={emp.name} 
                              className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-xs shrink-0 group-hover:border-primary-400 transition-colors"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-bold flex items-center justify-center shrink-0 shadow-xs group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                              {(emp.first_name?.[0] || '')}{(emp.last_name?.[0] || '')}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">
                              {emp.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate leading-tight">
                              {emp.job_title || t('noRole')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`text-xs font-bold ${isEmpSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {emp.total_time_str}
                          </span>
                          <Link
                            to={`/admin/employees/${emp.employee_id}?tab=details`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 rounded-md text-slate-400 hover:text-primary-600 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                            title={t('viewEmployeeProfile')}
                          >
                            <Eye size={12} />
                          </Link>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1 mt-1 overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-1 rounded-full transition-all duration-500" 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1">
        {viewMode === 'audits' ? (
          <div className="ui-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-700/70">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck size={16} className="ui-accent-text shrink-0" />
                  <span>{EX.auditTitle}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{EX.auditSub}</p>
              </div>
              {tableFilters}
            </div>
            {auditsLoading ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">{EX.auditLoading}</div>
            ) : audits.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">{EX.auditEmpty}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-2.5 px-3">{EX.auditColDate}</th>
                      <th className="py-2.5 px-3">{EX.auditColEmp}</th>
                      <th className="py-2.5 px-3">{EX.auditColAction}</th>
                      <th className="py-2.5 px-3">{EX.auditColReason}</th>
                      <th className="py-2.5 px-3">{EX.auditColActor}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {audits.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap tabular-nums">
                          {new Date(row.created_at).toLocaleString(locale || 'fr-BE')}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {row.employee_first_name} {row.employee_last_name}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="ui-accent-badge px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0">
                            {row.action_name}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                          {row.reason || '-'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {row.modifier_email || 'Admin'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
        <DataTable 
          columns={columns} 
          data={tableData} 
          rowKey={!employeeId && viewMode === 'summary' ? 'id' : 'id'}
          searchPlaceholder={employeeId ? t('searchByDate') : (viewMode === 'summary' ? t('searchByNameCodeRole') : t('searchByNameCode'))}
          filters={tableFilters}
          emptyMessage={t('noRecordsFound')}
          expandable={!employeeId}
          exportOptions={null}
          expandedRowRender={(row) => {
            if (viewMode === 'summary') {
              const empDays = groupedTimesheets.filter(g => String(g.employee_id) === String(row.employee_id));
              return (
                <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-900/50">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white break-words">
                      {t('daysWorkedInPeriod')}: <span className="ui-accent-text">{row.first_name} {row.last_name}</span>
                    </h4>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {empDays.length} {empDays.length === 1 ? t('dayUnitSingle') : t('dayUnitPlural')} | Total: {row.total_time_str}
                    </span>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm" style={{ WebkitOverflowScrolling: 'touch' }}>
                    <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[500px]">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                          <th className="px-4 py-2.5">{t('colDate')}</th>
                          <th className="px-4 py-2.5">{t('firstIn')}</th>
                          <th className="px-4 py-2.5">{t('lastOut')}</th>
                          <th className="px-4 py-2.5">{t('sessionsCount')}</th>
                          <th className="px-4 py-2.5 text-right">{t('totalDayHours')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {empDays.map((day, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                            <td className="px-4 py-2.5 font-bold text-slate-800 dark:text-white whitespace-nowrap">
                              {new Date(day.date).toLocaleDateString(locale || 'fr-BE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })}
                            </td>
                            <td className="px-4 py-2.5 whitespace-nowrap">
                              {day.first_in ? (
                                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold text-xs bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-md w-fit">
                                  <LogIn size={12} />
                                  {new Date(day.first_in.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              ) : <span className="text-slate-400">-</span>}
                            </td>
                            <td className="px-4 py-2.5 whitespace-nowrap">
                              {day.last_out ? (
                                <div className={`flex items-center gap-1.5 font-bold text-xs px-2 py-0.5 rounded-md w-fit ${day.last_out.is_manual ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40' : 'ui-accent-badge'}`}>
                                  {day.last_out.is_manual ? (
                                    <span className="w-3 h-3 rounded-full border-[1.5px] border-current flex items-center justify-center text-[8px] font-black">M</span>
                                  ) : (
                                    <LogOut size={12} />
                                  )}
                                  {new Date(day.last_out.timestamp).toLocaleTimeString(locale || 'fr-BE', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              ) : <span className="text-slate-400">-</span>}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400 text-xs font-medium whitespace-nowrap">
                              {day.intervals?.length || 0} {day.intervals?.length === 1 ? t('sessionUnitSingle') : t('sessionUnitPlural')}
                            </td>
                            <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                              {day.total_time_str}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            }
            return (
              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-900/50">
                <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white mb-3 break-words">
                  {t('detailedHistoryFor')} {row.first_name} {row.last_name} ({row.date})
                </h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm" style={{ WebkitOverflowScrolling: 'touch' }}>
                  <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[340px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                        <th className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">{t('colIn')}</th>
                        <th className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">{t('colOut')}</th>
                        <th className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase text-right">{t('colDuration')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {row.intervals && row.intervals.map((inv, idx) => {
                        let ms = 0;
                        if (inv.in && inv.out) ms = inv.out - inv.in;
                        else if (inv.in) ms = new Date() - inv.in;
                        
                        const h = Math.floor(ms / (1000 * 60 * 60));
                        const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
                        
                        return (
                          <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                            <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                              {inv.in ? new Date(inv.in).toLocaleTimeString(locale || 'fr-BE', {hour:'2-digit', minute:'2-digit'}) : '-'}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                              {inv.out ? (
                                <div className={`flex items-center gap-1.5 font-bold text-sm px-2 py-0.5 rounded-md w-fit ${inv.raw_out?.is_manual ? 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30' : 'text-slate-700 dark:text-slate-300'}`}>
                                  {inv.raw_out?.is_manual && (
                                    <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-current flex items-center justify-center text-[9px] font-black">M</span>
                                  )}
                                  {new Date(inv.out).toLocaleTimeString(locale || 'fr-BE', {hour:'2-digit', minute:'2-digit'})}
                                </div>
                              ) : '-'}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 text-right">
                              {ms > 0 ? `${h}h ${m}m` : '-'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }}
        />
        )}
      </div>

      {closeShiftModal.isOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setCloseShiftModal({ isOpen: false, rowData: null, date: '', time: '17:00' }); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-sm overflow-hidden overscroll-contain">
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">{t('manualOutShift')}</h3>
              <button
                type="button"
                aria-label={t('close')}
                onClick={() => setCloseShiftModal({ isOpen: false, rowData: null, date: '', time: '17:00' })}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('outDate')}</label>
                  <input
                    type="date"
                    value={closeShiftModal.date}
                    onChange={(e) => setCloseShiftModal({ ...closeShiftModal, date: e.target.value })}
                    className="w-full px-4 h-10 rounded-full border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('outTime')}</label>
                  <input
                    type="time"
                    value={closeShiftModal.time}
                    onChange={(e) => setCloseShiftModal({ ...closeShiftModal, time: e.target.value })}
                    className="w-full px-4 h-10 rounded-full border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-base sm:text-sm"
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setCloseShiftModal({ isOpen: false, rowData: null, date: '', time: '17:00' })}
                  className="flex-1 px-5 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleCloseShift}
                  className="flex-1 ui-btn-primary px-5 h-10 text-sm font-bold"
                >
                  {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
