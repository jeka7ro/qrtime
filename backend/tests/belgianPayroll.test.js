const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');

const db = require('../db');
const {
  getBelgianPublicHolidays,
  aggregateEmployeeTimesheets,
  buildPayrollDigestSha256,
  generateBelgianPayrollCsv,
} = require('../services/belgianPayrollService');
const accountantRoutes = require('../routes/accountantPartners');

async function withServer(app, fn) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('getBelgianPublicHolidays returns all 10 statutory Belgian holidays for 2026 including Easter/Ascension/Pentecote', () => {
  const holidays = getBelgianPublicHolidays(2026);
  const dates = Array.from(holidays.keys()).sort();
  assert.deepEqual(dates, [
    '2026-01-01',
    '2026-04-06',
    '2026-05-01',
    '2026-05-14',
    '2026-05-25',
    '2026-07-21',
    '2026-08-15',
    '2026-11-01',
    '2026-11-11',
    '2026-12-25',
  ]);
});

test('aggregateEmployeeTimesheets computes regular, break, >38h weekly overtime, night (20h-06h), and Belgian holiday/Sunday hours', () => {
  const employee = {
    id: 1,
    employee_code: 'EMP001',
    first_name: 'Claire',
    last_name: 'Dubois',
    national_id: '92.04.12-123.45',
    commission_paritaire: 'CP 302',
    contract_type: 'CDI',
    dimona_status: 'DECLARED',
    dimona_reference: 'DIM-2026-8841',
  };

  // July 2026 in Europe/Brussels is CEST (UTC+2).
  // Week of 2026-07-20 (Mon) to 2026-07-26 (Sun):
  // - Mon Jul 20: 09:00-17:30 with 12:30-13:00 break -> 8.0h net (480m)
  // - Tue Jul 21 (Belgian National Holiday!): 10:00-18:00 -> 8.0h net (480m), all on public holiday
  // - Wed Jul 22: 09:00-19:00 -> 10.0h net (600m)
  // - Thu Jul 23: 09:00-19:00 -> 10.0h net (600m)
  // - Fri Jul 24 night shift starting 22:00 to Sat Jul 25 04:00 -> 6.0h net (360m), all night (20h-06h)
  // Total = 42.0h net => 38.0h regular + 4.0h overtime! Break = 0.5h.
  const events = [
    { employee_id: 1, action_type: 'IN', timestamp: '2026-07-20T07:00:00Z' },
    { employee_id: 1, action_type: 'BREAK_START', timestamp: '2026-07-20T10:30:00Z' },
    { employee_id: 1, action_type: 'BREAK_END', timestamp: '2026-07-20T11:00:00Z' },
    { employee_id: 1, action_type: 'OUT', timestamp: '2026-07-20T15:30:00Z' },

    { employee_id: 1, action_type: 'IN', timestamp: '2026-07-21T08:00:00Z' },
    { employee_id: 1, action_type: 'OUT', timestamp: '2026-07-21T16:00:00Z' },

    { employee_id: 1, action_type: 'IN', timestamp: '2026-07-22T07:00:00Z' },
    { employee_id: 1, action_type: 'OUT', timestamp: '2026-07-22T17:00:00Z' },

    { employee_id: 1, action_type: 'IN', timestamp: '2026-07-23T07:00:00Z' },
    { employee_id: 1, action_type: 'OUT', timestamp: '2026-07-23T17:00:00Z' },

    { employee_id: 1, action_type: 'IN', timestamp: '2026-07-24T20:00:00Z' },
    { employee_id: 1, action_type: 'OUT', timestamp: '2026-07-25T02:00:00Z' },
  ];

  const summary = aggregateEmployeeTimesheets([employee], events, { timezone: 'Europe/Brussels' });
  assert.equal(summary.length, 1);
  const row = summary[0];

  assert.equal(row.totalMinutes, 42 * 60);
  assert.equal(row.breakMinutes, 30);
  assert.equal(row.regularMinutes, 38 * 60);
  assert.equal(row.overtimeMinutes, 4 * 60);
  assert.equal(row.nightMinutes, 6 * 60);
  assert.equal(row.sundayHolidayMinutes, 8 * 60);
  assert.equal(row.daysWorked, 5);

  const hash1 = buildPayrollDigestSha256(summary, '2026-07-01', '2026-07-31');
  const hash2 = buildPayrollDigestSha256(summary, '2026-07-01', '2026-07-31');
  assert.match(hash1, /^[a-f0-9]{64}$/);
  assert.equal(hash1, hash2);
});

test('generateBelgianPayrollCsv creates UTF-8 BOM Belgian social secretariat CSV and neutralizes formula cells', () => {
  const employees = [
    {
      id: 2,
      employee_code: 'EMP002',
      first_name: '=cmd|calc',
      last_name: 'Peeters',
      cnp: '880101-123-45',
      commission_paritaire: 'CP 200',
      contract_type: 'FLEXI_JOB',
      dimona_status: 'DECLARED',
      dimona_reference: 'DIM-99',
    },
  ];
  const timesheets = [
    { employee_id: 2, action_type: 'IN', timestamp: '2026-07-02T07:00:00Z', site_name: 'Antwerpen' },
    { employee_id: 2, action_type: 'OUT', timestamp: '2026-07-02T15:00:00Z', site_name: 'Antwerpen' },
  ];

  const csv = generateBelgianPayrollCsv({
    tenant: { id: 1, name: 'Atelier BV', vat_number: 'BE0123456789' },
    employees,
    timesheets,
    startDate: '2026-07-01',
    endDate: '2026-07-31',
    format: 'summary',
  });

  assert.equal(csv.startsWith('\uFEFF'), true);
  assert.match(csv, /Matricule;Nom_Complet;NISS_INSZ;Commission_Paritaire;Type_Contrat;Statut_Dimona/);
  assert.match(csv, /"EMP002";"'=cmd\|calc Peeters";"880101-123-45";"CP 200";"FLEXI_JOB";"DECLARED"/);
  assert.match(csv, /;"8\.00";/);
});

test('GET /api/accountants/:id/clients/:tenantId/payroll enforces link check and returns real CSV for linked tenant', async () => {
  const origQuery = db.query.bind(db);
  const app = express();
  app.use('/api/accountants', accountantRoutes);

  try {
    db.query = async (sql, params) => {
      if (sql.includes('FROM qrp_accountant_tenants')) {
        if (String(params[1]) === '99') return { rows: [] };
        return { rows: [{ tenant_id: 7, name: 'Brasserie Test', vat_number: 'BE0999888777', timezone: 'Europe/Brussels' }] };
      }
      if (sql.includes('FROM qrp_employees')) {
        return {
          rows: [{
            id: 1, employee_code: 'BR001', first_name: 'Jean', last_name: 'Dupont',
            national_id: '90.01.01-001.11', commission_paritaire: 'CP 302', contract_type: 'CDI',
            dimona_status: 'DECLARED', dimona_reference: 'D-1'
          }]
        };
      }
      if (sql.includes('FROM qrp_timesheets')) {
        return {
          rows: [
            { employee_id: 1, action_type: 'IN', timestamp: '2026-07-06T07:00:00Z', site_name: 'Bruxelles' },
            { employee_id: 1, action_type: 'OUT', timestamp: '2026-07-06T11:00:00Z', site_name: 'Bruxelles' },
          ]
        };
      }
      return { rows: [] };
    };

    await withServer(app, async (baseUrl) => {
      const forbiddenRes = await fetch(`${baseUrl}/api/accountants/3/clients/99/payroll?month=7&year=2026`);
      assert.equal(forbiddenRes.status, 403);

      const okRes = await fetch(`${baseUrl}/api/accountants/3/clients/7/payroll?month=7&year=2026&format=csv`);
      assert.equal(okRes.status, 200);
      assert.match(okRes.headers.get('content-type') || '', /text\/csv/);
      const body = await okRes.text();
      assert.match(body, /"BR001";"Jean Dupont"/);
      assert.match(body, /;"4\.00";/);
    });
  } finally {
    db.query = origQuery;
  }
});
