const crypto = require('crypto');

const WEEKLY_REGULAR_THRESHOLD_MINUTES = 38 * 60;

/**
 * Computes Easter Sunday date (UTC) for a given year using the Anonymous Gregorian algorithm.
 */
function getEasterSundayUtc(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function addDaysUtcStr(baseUtcDate, days) {
  const dt = new Date(baseUtcDate.getTime() + days * 86400_000);
  return dt.toISOString().slice(0, 10);
}

/**
 * Returns Map<YYYY-MM-DD, string> of all 10 statutory Belgian public holidays for a year.
 */
function getBelgianPublicHolidays(year) {
  const y = parseInt(year, 10);
  const easter = getEasterSundayUtc(y);
  return new Map([
    [`${y}-01-01`, 'Jour de l’An / Nieuwjaar'],
    [addDaysUtcStr(easter, 1), 'Lundi de Pâques / Paasmaandag'],
    [`${y}-05-01`, 'Fête du Travail / Dag van de Arbeid'],
    [addDaysUtcStr(easter, 39), 'Ascension / O.L.H. Hemelvaart'],
    [addDaysUtcStr(easter, 50), 'Lundi de Pentecôte / Pinkstermaandag'],
    [`${y}-07-21`, 'Fête Nationale / Nationale Feestdag'],
    [`${y}-08-15`, 'Assomption / O.L.V. Hemelvaart'],
    [`${y}-11-01`, 'Toussaint / Allerheiligen'],
    [`${y}-11-11`, 'Armistice / Wapenstilstand'],
    [`${y}-12-25`, 'Noël / Kerstmis'],
  ]);
}

function createLocalTimeInspector(timezone = 'Europe/Brussels') {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  });
  const holidayCache = new Map();
  const getHolidays = (year) => {
    if (!holidayCache.has(year)) holidayCache.set(year, getBelgianPublicHolidays(year));
    return holidayCache.get(year);
  };

  return (ms) => {
    const parts = fmt.formatToParts(new Date(ms));
    const map = {};
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = p.value;
    }
    const localDate = `${map.year}-${map.month}-${map.day}`;
    const localHour = parseInt(map.hour, 10) % 24;
    const localMinute = parseInt(map.minute, 10) || 0;
    const isSunday = map.weekday === 'Sun';
    const isHoliday = getHolidays(parseInt(map.year, 10)).has(localDate);
    return {
      localDate,
      localTime: `${String(localHour).padStart(2, '0')}:${String(localMinute).padStart(2, '0')}`,
      isNight: localHour >= 20 || localHour < 6,
      isSundayOrHoliday: isSunday || isHoliday,
    };
  };
}

function getIsoWeekKey(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt - yearStart) / 86400_000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Pairs chronological punch events into net worked intervals (breaks excluded) and break intervals.
 */
function extractWorkedAndBreakIntervals(sortedEvents) {
  const workedIntervals = [];
  const breakIntervals = [];
  let shiftStartMs = null;
  let activeSegStartMs = null;
  let breakStartMs = null;

  for (const ev of sortedEvents) {
    const tsMs = new Date(ev.timestamp || ev.created_at).getTime();
    if (!Number.isFinite(tsMs)) continue;
    const type = String(ev.action_type || '').toUpperCase();

    if (type === 'IN') {
      shiftStartMs = tsMs;
      activeSegStartMs = tsMs;
      breakStartMs = null;
    } else if (type === 'BREAK_START') {
      if (shiftStartMs !== null && activeSegStartMs !== null && tsMs > activeSegStartMs) {
        workedIntervals.push({ startMs: activeSegStartMs, endMs: tsMs, shiftStartMs });
      }
      activeSegStartMs = null;
      if (shiftStartMs !== null) breakStartMs = tsMs;
    } else if (type === 'BREAK_END') {
      if (breakStartMs !== null && tsMs > breakStartMs) {
        breakIntervals.push([breakStartMs, tsMs]);
      }
      breakStartMs = null;
      if (shiftStartMs !== null) activeSegStartMs = tsMs;
    } else if (type === 'OUT') {
      if (breakStartMs !== null && tsMs > breakStartMs) {
        breakIntervals.push([breakStartMs, tsMs]);
      }
      if (shiftStartMs !== null && activeSegStartMs !== null && tsMs > activeSegStartMs) {
        workedIntervals.push({ startMs: activeSegStartMs, endMs: tsMs, shiftStartMs });
      }
      shiftStartMs = null;
      activeSegStartMs = null;
      breakStartMs = null;
    }
  }

  return { workedIntervals, breakIntervals };
}

/**
 * Aggregates worked/regular/overtime(>38h/week)/night(20h-06h)/Sunday&Holiday/break minutes per employee.
 */
function aggregateEmployeeTimesheets(employees = [], events = [], { timezone = 'Europe/Brussels' } = {}) {
  const inspectLocal = createLocalTimeInspector(timezone);
  const eventsByEmp = new Map();

  for (const ev of events) {
    const empId = Number(ev.employee_id);
    if (!eventsByEmp.has(empId)) eventsByEmp.set(empId, []);
    eventsByEmp.get(empId).push(ev);
  }

  return employees.map((emp) => {
    const empEvents = (eventsByEmp.get(Number(emp.id)) || [])
      .slice()
      .sort((a, b) => new Date(a.timestamp || a.created_at).getTime() - new Date(b.timestamp || b.created_at).getTime());

    const { workedIntervals, breakIntervals } = extractWorkedAndBreakIntervals(empEvents);

    let totalMinutes = 0;
    let nightMinutes = 0;
    let sundayHolidayMinutes = 0;
    let breakMinutes = 0;
    const workedDaysSet = new Set();
    const minutesByIsoWeek = new Map();

    for (const [bStart, bEnd] of breakIntervals) {
      breakMinutes += Math.round((bEnd - bStart) / 60000);
    }

    for (const interval of workedIntervals) {
      const { startMs, endMs, shiftStartMs } = interval;
      if (endMs > startMs) {
        workedDaysSet.add(inspectLocal(shiftStartMs).localDate);
      }
      let curMs = startMs;
      while (curMs < endMs) {
        const nextHourMs = (Math.floor(curMs / 3600000) + 1) * 3600000;
        const sliceEnd = Math.min(endMs, nextHourMs);
        const mins = (sliceEnd - curMs) / 60000;
        if (mins > 0) {
          const info = inspectLocal(curMs);
          totalMinutes += mins;
          if (info.isNight) nightMinutes += mins;
          if (info.isSundayOrHoliday) sundayHolidayMinutes += mins;
          const weekKey = getIsoWeekKey(info.localDate);
          minutesByIsoWeek.set(weekKey, (minutesByIsoWeek.get(weekKey) || 0) + mins);
        }
        curMs = sliceEnd;
      }
    }

    let regularMinutes = 0;
    let overtimeMinutes = 0;
    for (const wkMins of minutesByIsoWeek.values()) {
      const roundedWk = Math.round(wkMins);
      regularMinutes += Math.min(roundedWk, WEEKLY_REGULAR_THRESHOLD_MINUTES);
      overtimeMinutes += Math.max(0, roundedWk - WEEKLY_REGULAR_THRESHOLD_MINUTES);
    }

    const totalRounded = Math.round(totalMinutes);
    return {
      employee_id: emp.id,
      employee_code: emp.employee_code || '',
      first_name: emp.first_name || '',
      last_name: emp.last_name || '',
      full_name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
      niss_insz: emp.national_id || emp.cnp || '',
      job_title: emp.job_title || '',
      commission_paritaire: emp.commission_paritaire || '',
      contract_type: emp.contract_type || 'CDI',
      dimona_status: emp.dimona_status || '',
      dimona_reference: emp.dimona_reference || '',
      daysWorked: workedDaysSet.size,
      totalMinutes: totalRounded,
      regularMinutes,
      overtimeMinutes,
      nightMinutes: Math.round(nightMinutes),
      sundayHolidayMinutes: Math.round(sundayHolidayMinutes),
      breakMinutes,
    };
  });
}

function buildPayrollDigestSha256(summaryRows = [], startDate = '', endDate = '') {
  const canonical = JSON.stringify({
    startDate,
    endDate,
    rows: summaryRows.map((r) => ({
      id: r.employee_id,
      code: r.employee_code,
      total: r.totalMinutes,
      reg: r.regularMinutes,
      ot: r.overtimeMinutes,
      night: r.nightMinutes,
      sun: r.sundayHolidayMinutes,
      brk: r.breakMinutes,
    })),
  });
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

function sanitizeCsvCell(value) {
  const str = String(value === null || value === undefined ? '' : value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function fmtHoursDecimal(minutes) {
  return (Math.round(minutes || 0) / 60).toFixed(2);
}

/**
 * Generates UTF-8 BOM semicolon-delimited CSV compatible with Belgian social secretariats
 * (SD Worx, Liantis, Securex, Partena, Acerta).
 */
function generateBelgianPayrollCsv({
  tenant = {},
  employees = [],
  timesheets = [],
  startDate = '',
  endDate = '',
  format = 'summary',
} = {}) {
  const timezone = tenant.timezone || 'Europe/Brussels';
  const inspectLocal = createLocalTimeInspector(timezone);
  const summaryRows = aggregateEmployeeTimesheets(employees, timesheets, { timezone });
  const digest = buildPayrollDigestSha256(summaryRows, startDate, endDate);

  if (format === 'events') {
    const empById = new Map(employees.map((e) => [Number(e.id), e]));
    const headers = [
      'Matricule',
      'Nom_Complet',
      'NISS_INSZ',
      'Date',
      'Heure_Locale_Bruxelles',
      'Action',
      'Site_Travail',
      'Note',
      'Empreinte_SHA256',
    ];
    const sorted = timesheets
      .slice()
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const lines = [headers.join(';')];
    for (const ev of sorted) {
      const emp = empById.get(Number(ev.employee_id)) || {};
      const ms = new Date(ev.timestamp).getTime();
      const loc = Number.isFinite(ms) ? inspectLocal(ms) : { localDate: '', localTime: '' };
      lines.push([
        emp.employee_code || '',
        `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
        emp.national_id || emp.cnp || '',
        loc.localDate,
        loc.localTime,
        ev.action_type || '',
        ev.site_name || ev.location_name || '',
        ev.notes || '',
        digest,
      ].map(sanitizeCsvCell).join(';'));
    }
    return `\uFEFF${lines.join('\n')}\n`;
  }

  const headers = [
    'Matricule',
    'Nom_Complet',
    'NISS_INSZ',
    'Commission_Paritaire',
    'Type_Contrat',
    'Statut_Dimona',
    'Ref_Dimona',
    'Jours_Prestes',
    'Heures_Regulieres',
    'Heures_Supplementaires',
    'Heures_Nuit_20h_06h',
    'Heures_Dimanche_Feries',
    'Pauses_Deduites',
    'Total_Heures',
    'Empreinte_SHA256',
  ];

  const lines = [headers.join(';')];
  for (const r of summaryRows) {
    lines.push([
      r.employee_code,
      r.full_name,
      r.niss_insz,
      r.commission_paritaire,
      r.contract_type,
      r.dimona_status,
      r.dimona_reference,
      r.daysWorked,
      fmtHoursDecimal(r.regularMinutes),
      fmtHoursDecimal(r.overtimeMinutes),
      fmtHoursDecimal(r.nightMinutes),
      fmtHoursDecimal(r.sundayHolidayMinutes),
      fmtHoursDecimal(r.breakMinutes),
      fmtHoursDecimal(r.totalMinutes),
      digest,
    ].map(sanitizeCsvCell).join(';'));
  }

  return `\uFEFF${lines.join('\n')}\n`;
}

module.exports = {
  WEEKLY_REGULAR_THRESHOLD_MINUTES,
  getBelgianPublicHolidays,
  extractWorkedAndBreakIntervals,
  aggregateEmployeeTimesheets,
  buildPayrollDigestSha256,
  generateBelgianPayrollCsv,
};
