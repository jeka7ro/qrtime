const express = require('express');
const router = express.Router();
const db = require('../db');
const {
  aggregateEmployeeTimesheets,
  buildPayrollDigestSha256,
  generateBelgianPayrollCsv,
} = require('../services/belgianPayrollService');

// POST /api/accountants/register — Înregistrare gratuită partener contabil
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, cui, city } = req.body;

    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Le nom et l’adresse e-mail sont obligatoires.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanCui = (cui || '').replace(/[^0-9]/g, '');

    // Verificăm dacă există deja
    const existing = await db.query('SELECT * FROM qrp_accountant_partners WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.json({ success: true, partner: existing.rows[0], isExisting: true });
    }

    // Generăm un cod unic de referral (ex: CONTA-B94F)
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const referralCode = `CONTA-${randomHex}`;

    const insertRes = await db.query(`
      INSERT INTO qrp_accountant_partners (name, email, phone, cui, city, referral_code, commission_rate, status)
      VALUES ($1, $2, $3, $4, $5, $6, 20.0, 'active')
      RETURNING *;
    `, [name.trim(), cleanEmail, phone || '', cleanCui, city || '', referralCode]);

    res.json({ success: true, partner: insertRes.rows[0], isNew: true });
  } catch (err) {
    console.error('Eroare înregistrare contabil:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/accountants/:id — Profil partener contabil
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const partnerRes = await db.query('SELECT * FROM qrp_accountant_partners WHERE id = $1', [id]);
    if (partnerRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Partenaire introuvable' });
    }
    res.json({ success: true, partner: partnerRes.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/accountants/:id/clients — Lista clienților (firme) asociați
router.get('/:id/clients', async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        t.id,
        t.name,
        t.subdomain,
        t.vat_number as cui,
        t.billing_address,
        t.subscription_status,
        t.price_per_employee,
        t.created_at,
        COUNT(DISTINCT e.id) as active_employees,
        at.created_at as linked_at
      FROM qrp_accountant_tenants at
      JOIN qrp_tenants t ON at.tenant_id = t.id
      LEFT JOIN qrp_employees e ON e.tenant_id = t.id AND (e.is_archived IS NULL OR e.is_archived = false)
      WHERE at.accountant_id = $1
      GROUP BY t.id, t.name, t.subdomain, t.vat_number, t.billing_address, t.subscription_status, t.price_per_employee, t.created_at, at.created_at
      ORDER BY t.name ASC;
    `;

    const result = await db.query(query, [id]);
    
    // Calculăm comisionul estimat: 20% din tarif per angajat * nr angajați
    const clients = result.rows.map(c => {
      const empCount = parseInt(c.active_employees, 10) || 0;
      const seatRate = parseFloat(c.price_per_employee) || 9.90;
      const monthlyRevenue = empCount * seatRate;
      const monthlyCommission = monthlyRevenue * 0.20; // 20%
      return {
        ...c,
        employee_count: empCount,
        monthly_revenue_eur: monthlyRevenue,
        commission_eur: monthlyCommission
      };
    });

    const totalEmployees = clients.reduce((acc, c) => acc + c.employee_count, 0);
    const totalCommissionEur = clients.reduce((acc, c) => acc + c.commission_eur, 0);

    res.json({
      success: true,
      clients,
      stats: {
        totalClients: clients.length,
        totalEmployees,
        totalCommissionEur
      }
    });
  } catch (err) {
    console.error('Eroare get clients contabil:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/accountants/:id/link-client — Asociază o firmă existentă sau creează cont nou prin CUI
router.post('/:id/link-client', async (req, res) => {
  try {
    const { id } = req.params;
    const { cui, name, email, phone } = req.body;

    const cleanCui = (cui || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    // Căutăm dacă firma există deja în qrp_tenants după TVA/BCE sau nume
    let tenant = null;
    if (cleanCui) {
      const tRes = await db.query('SELECT * FROM qrp_tenants WHERE UPPER(REPLACE(COALESCE(vat_number, \'\'), \'.\', \'\')) LIKE $1 LIMIT 1', [`%${cleanCui}%`]);
      if (tRes.rows.length > 0) tenant = tRes.rows[0];
    }

    if (!tenant && name) {
      const tRes = await db.query('SELECT * FROM qrp_tenants WHERE LOWER(name) = LOWER($1) LIMIT 1', [name.trim()]);
      if (tRes.rows.length > 0) tenant = tRes.rows[0];
    }

    // Dacă nu există încă firma în platformă, o creăm cu datele furnizate (Belgia default)
    if (!tenant) {
      const companyName = (name || '').trim();
      const companyAddress = '';

      if (!companyName) {
        return res.status(400).json({ success: false, message: 'Veuillez indiquer la dénomination de l’entreprise.' });
      }

      const generatedSubdomain = companyName.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 20) || `client${Date.now().toString().slice(-5)}`;
      
      const newTenant = await db.query(`
        INSERT INTO qrp_tenants (name, subdomain, vat_number, billing_address, contact_email, contact_phone, subscription_status, country_code, timezone, currency, price_per_employee)
        VALUES ($1, $2, $3, $4, $5, $6, 'active', 'BE', 'Europe/Brussels', 'EUR', 9.90)
        RETURNING *;
      `, [companyName, generatedSubdomain, cleanCui || null, companyAddress, email || '', phone || '']);

      tenant = newTenant.rows[0];
    }

    // Asociem firma cu partenerul contabil
    await db.query(`
      INSERT INTO qrp_accountant_tenants (accountant_id, tenant_id)
      VALUES ($1, $2)
      ON CONFLICT (accountant_id, tenant_id) DO NOTHING;
    `, [id, tenant.id]);

    res.json({ success: true, message: `L’entreprise ${tenant.name} a été associée avec succès à votre compte comptable !`, tenant });
  } catch (err) {
    console.error('Eroare asociere client contabil:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/accountants/:id/clients/:tenantId/payroll — Export réel de paie belge pour secrétariats sociaux
router.get('/:id/clients/:tenantId/payroll', async (req, res) => {
  try {
    const { id, tenantId } = req.params;
    const now = new Date();
    const year = Math.min(2100, Math.max(2020, parseInt(req.query.year, 10) || now.getUTCFullYear()));
    const month = Math.min(12, Math.max(1, parseInt(req.query.month, 10) || (now.getUTCMonth() + 1)));
    const format = (req.query.format || 'csv').toLowerCase();

    const linkRes = await db.query(
      `SELECT at.tenant_id, t.name, t.subdomain, t.vat_number, COALESCE(t.timezone, 'Europe/Brussels') as timezone
       FROM qrp_accountant_tenants at
       JOIN qrp_tenants t ON t.id = at.tenant_id
       WHERE at.accountant_id = $1 AND at.tenant_id = $2
       LIMIT 1`,
      [id, tenantId]
    );

    if (linkRes.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Accès refusé : cette entreprise n’est pas associée à votre cabinet comptable.'
      });
    }

    const tenant = linkRes.rows[0];
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const startTs = `${startDate}T00:00:00Z`;
    const endTs = `${endDate}T23:59:59.999Z`;

    const [empRes, tsRes] = await Promise.all([
      db.query(
        `SELECT id, employee_code, first_name, last_name, national_id, cnp, job_title,
                commission_paritaire, contract_type, dimona_status, dimona_reference
         FROM qrp_employees
         WHERE tenant_id = $1 AND (is_archived IS NULL OR is_archived = false)
         ORDER BY last_name ASC, first_name ASC`,
        [tenantId]
      ),
      db.query(
        `SELECT t.employee_id, t.action_type, t.created_at as timestamp, t.notes,
                COALESCE(l.name, s.name, '') as site_name
         FROM qrp_timesheets t
         LEFT JOIN qrp_locations l ON t.site_id = l.id
         LEFT JOIN qrp_sites s ON t.site_id = s.id
         WHERE t.tenant_id = $1 AND t.created_at >= $2 AND t.created_at <= $3
         ORDER BY t.created_at ASC`,
        [tenantId, startTs, endTs]
      ),
    ]);

    const employees = empRes.rows || [];
    const timesheets = tsRes.rows || [];

    if (format === 'json') {
      const rows = aggregateEmployeeTimesheets(employees, timesheets, { timezone: tenant.timezone });
      const digestSha256 = buildPayrollDigestSha256(rows, startDate, endDate);
      return res.json({
        success: true,
        tenant,
        period: { year, month, startDate, endDate },
        digestSha256,
        rows,
      });
    }

    const csvMode = format === 'events' ? 'events' : 'summary';
    const csv = generateBelgianPayrollCsv({
      tenant,
      employees,
      timesheets,
      startDate,
      endDate,
      format: csvMode,
    });
    const slug = (tenant.subdomain || `client-${tenantId}`).replace(/[^a-z0-9_-]/gi, '');
    const filePrefix = csvMode === 'events' ? 'qrtime_journal_pointages' : 'qrtime_paie_belgique';
    const filename = `${filePrefix}_${slug}_${year}_${String(month).padStart(2, '0')}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csv);
  } catch (err) {
    console.error('Erreur export paie comptable:', err);
    res.status(500).json({ success: false, error: 'Erreur lors de la génération de l’export de paie.' });
  }
});

module.exports = router;
