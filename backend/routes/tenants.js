const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const emailService = require('../services/emailService');
const router = express.Router();
const db = require('../db');
const pool = db; // mapăm pool la db direct ca să meargă în restul codului
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const shiftsRouter = require('./shifts');
const leavesRouter = require('./leaves');
const billingRouter = require('./billing');
const erpRouter = require('./erp');
const whatsappRouter = require('./whatsapp');
const assetsRouter = require('./assets');
const hardwareScanRouter = require('./hardwareScan');
const { evaluateModules } = require('../utils/modulesHelper');
const { aggregateEmployeeTimesheets, buildPayrollDigestSha256 } = require('../services/belgianPayrollService');

const storage = multer.memoryStorage();
const upload = multer({ storage });
const supabase = require('../supabaseClient');

const uploadToSupabase = async (file, folder = 'avatars') => {
  if (!file) return null;
  const fileName = `${folder}/${Date.now()}_${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
  const { data, error } = await supabase.storage
    .from('uploads')
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: true
    });
    
  if (error) {
    console.error('Supabase upload error:', error);
    throw error;
  }
  
  const { data: publicUrlData } = supabase.storage
    .from('uploads')
    .getPublicUrl(fileName);
    
  return publicUrlData.publicUrl;
};

const sanitizeFaviconUrl = (url) => {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  
  if (
    trimmed.startsWith('data:') || 
    trimmed.startsWith('/uploads') ||
    trimmed.match(/\.(ico|png|jpg|jpeg|svg|webp)($|\?)/i) ||
    trimmed.includes('google.com/s2/favicons') ||
    trimmed.includes('gstatic.com/faviconV2')
  ) {
    return trimmed;
  }
  
  try {
    let hostname = trimmed;
    if (!hostname.startsWith('http://') && !hostname.startsWith('https://')) {
      hostname = 'https://' + hostname;
    }
    const parsed = new URL(hostname);
    const domain = parsed.hostname.replace(/^www\./, '');
    if (domain && domain.includes('.')) {
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
    }
    return trimmed;
  } catch (e) {
    return trimmed;
  }
};

// POST /api/tenants/upload-branding - Încărcare imagini branding (Logo, Favicon, Fundal)
router.post('/upload-branding', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier envoyé.' });
    }
    
    // Supabase Storage en priorité
    try {
      const publicUrl = await uploadToSupabase(req.file, 'branding');
      if (publicUrl) {
        return res.json({ url: publicUrl });
      }
    } catch (supaErr) {
      console.warn('Supabase upload warning, fallback to local:', supaErr.message);
    }
    
    // Fallback local dans uploads/branding
    const uploadsDir = path.join(__dirname, '../uploads/branding');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const ext = path.extname(req.file.originalname) || '.png';
    const localFileName = `branding_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    const filePath = path.join(uploadsDir, localFileName);
    fs.writeFileSync(filePath, req.file.buffer);
    
    const localUrl = `/uploads/branding/${localFileName}`;
    return res.json({ url: localUrl });
  } catch (err) {
    console.error('Upload branding error:', err);
    res.status(500).json({ error: 'Erreur lors du téléversement du fichier.' });
  }
});

// GET /api/tenants/public-branding - Preluare branding public (logo, fundal, culori) pentru login și portal
router.get('/public-branding', async (req, res) => {
  try {
    let { subdomain, email, tenantId } = req.query;

    // Detectare din host header dacă nu este trimis explicit
    if (!subdomain && !email && !tenantId) {
      const host = req.headers['x-forwarded-host'] || req.headers.host || '';
      const parts = host.split('.');
      if (parts.length >= 3 && !['localhost', 'qr', 'scan', 'pontaj', 'up', 'www'].includes(parts[0])) {
        subdomain = parts[0];
      }
    }

    let tenant = null;

    if (tenantId) {
      const result = await pool.query(
        'SELECT id, name, subdomain, logo_url, favicon_url, theme_color, portal_bg_color, portal_bg_image_url FROM qrp_tenants WHERE id = $1',
        [tenantId]
      );
      if (result.rows.length > 0) tenant = result.rows[0];
    }

    if (!tenant && subdomain) {
      const result = await pool.query(
        'SELECT id, name, subdomain, logo_url, favicon_url, theme_color, portal_bg_color, portal_bg_image_url FROM qrp_tenants WHERE LOWER(subdomain) = LOWER($1)',
        [subdomain.trim()]
      );
      if (result.rows.length > 0) tenant = result.rows[0];
    }

    if (!tenant && email && email.includes('@')) {
      // Căutare tenant după utilizatorul înregistrat
      const userRes = await pool.query(
        'SELECT tenant_id FROM qrp_users WHERE LOWER(email) = LOWER($1)',
        [email.trim()]
      );
      if (userRes.rows.length > 0 && userRes.rows[0].tenant_id) {
        const result = await pool.query(
          'SELECT id, name, subdomain, logo_url, favicon_url, theme_color, portal_bg_color, portal_bg_image_url FROM qrp_tenants WHERE id = $1',
          [userRes.rows[0].tenant_id]
        );
        if (result.rows.length > 0) tenant = result.rows[0];
      }
      
      if (!tenant) {
        // Fallback: căutare după domeniul de email
        const domainMatch = email.trim().split('@')[1];
        if (domainMatch) {
          const rootName = domainMatch.split('.')[0];
          const result = await pool.query(
            'SELECT id, name, subdomain, logo_url, favicon_url, theme_color, portal_bg_color, portal_bg_image_url FROM qrp_tenants WHERE LOWER(subdomain) = LOWER($1) OR LOWER(name) ILIKE $2',
            [rootName, `%${rootName}%`]
          );
          if (result.rows.length > 0) tenant = result.rows[0];
        }
      }
    }

    if (!tenant) {
      return res.json({ found: false });
    }

    let logoUrl = tenant.logo_url;
    if (logoUrl && logoUrl.includes('/webp-express/webp-images/') && logoUrl.endsWith('.webp')) {
      logoUrl = logoUrl.replace('/webp-express/webp-images/', '/').replace(/\.webp$/, '');
    }

    res.json({
      found: true,
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      logo_url: logoUrl,
      favicon_url: tenant.favicon_url,
      theme_color: tenant.theme_color || '#2563EB',
      portal_bg_color: tenant.portal_bg_color || null,
      portal_bg_image_url: tenant.portal_bg_image_url || null
    });
  } catch (error) {
    console.error('Error in public-branding:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des paramètres d’identité visuelle.' });
  }
});

// Mount sub-routers
router.use('/:id/shifts', shiftsRouter);
router.use('/:id/leaves', leavesRouter);
router.use('/:id/billing', billingRouter);
router.use('/:id/erp', erpRouter);
router.use('/:id/whatsapp', whatsappRouter);
router.use('/:id/assets', assetsRouter);
router.use('/:id/hardware-scan', hardwareScanRouter);

// GET /api/tenants - Lista de tenanți și detaliile lor
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        t.id, t.name as nume, t.subdomain, t.theme_color as culoare, t.logo_url, t.favicon_url, t.modules,
        t.portal_bg_image_url, t.portal_bg_color,
        COALESCE(t.billing_per_employee, false) as billing_per_employee,
        COALESCE(t.price_per_employee, 0)::numeric as price_per_employee,
        s.qr_mode as mod_qr, s.allowed_radius_meters as raza_gps, s.name as tip_modul,
        t.vat_number as cui,
        COALESCE(t.is_vat_payer, false) as is_vat_payer,
        t.billing_address,
        t.country_code,
        t.subscription_status,
        t.subscription_seats,
        t.demo_expires_at,
        t.is_online_registration,
        t.terms_accepted_at,
        t.registration_notes,
        t.created_at,
        COALESCE(t.contact_name, (
          SELECT u.name FROM qrp_users u 
          WHERE u.tenant_id = t.id AND u.role = 'TENANT_ADMIN' 
          ORDER BY u.id ASC LIMIT 1
        )) as contact_name,
        COALESCE(t.contact_phone, '') as contact_phone,
        COALESCE(t.reg_com, '') as reg_com,
        COALESCE(t.contact_email, (
          SELECT u.email FROM qrp_users u 
          WHERE u.tenant_id = t.id AND u.role = 'TENANT_ADMIN' 
          ORDER BY u.id ASC LIMIT 1
        )) as contact_email,
        COALESCE((SELECT count(*)::int FROM qrp_employees e WHERE e.tenant_id = t.id AND (e.is_archived = false OR e.is_archived IS NULL)), 0) as active_employees_count,
        COALESCE((SELECT count(*)::int FROM qrp_employees e WHERE e.tenant_id = t.id), 0) as total_employees_count,
        COALESCE((
          SELECT true 
          FROM qrp_tenants t2 
          WHERE t2.id != t.id 
            AND (
              (t.terms_accepted_ip IS NOT NULL AND t.terms_accepted_ip NOT IN ('127.0.0.1', '::1', 'localhost') AND t2.terms_accepted_ip = t.terms_accepted_ip)
              OR (t.vat_number IS NOT NULL AND LENGTH(REGEXP_REPLACE(t.vat_number, '[^0-9]', '', 'g')) >= 4 AND REGEXP_REPLACE(t2.vat_number, '[^0-9]', '', 'g') = REGEXP_REPLACE(t.vat_number, '[^0-9]', '', 'g'))
              OR (t.contact_phone IS NOT NULL AND LENGTH(REGEXP_REPLACE(t.contact_phone, '[^0-9]', '', 'g')) >= 9 AND RIGHT(REGEXP_REPLACE(t2.contact_phone, '[^0-9]', '', 'g'), 9) = RIGHT(REGEXP_REPLACE(t.contact_phone, '[^0-9]', '', 'g'), 9))
            )
          LIMIT 1
        ), false) as is_suspect_duplicate
      FROM qrp_tenants t
      LEFT JOIN qrp_sites s ON s.tenant_id = t.id
      ORDER BY t.created_at DESC
    `;
    const result = await pool.query(query);
    
    // Evaluate modules expiration for each tenant
    const processedRows = result.rows.map(row => ({
      ...row,
      modules: evaluateModules(row.modules)
    }));
    
    res.json(processedRows);
  } catch (error) {
    console.error('Error fetching tenants:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des entreprises' });
  }
});

// GET /api/tenants/billing-summary - Calcul de facturation par employé
router.get('/billing-summary', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || (now.getMonth() + 1);
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const daysInMonth = new Date(year, month, 0).getDate();
    const monthStart = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const monthEnd = new Date(year, month - 1, daysInMonth, 23, 59, 59, 999);

    const tenantsQuery = `
      SELECT 
        t.id, t.name, t.subdomain, t.logo_url, t.favicon_url, t.theme_color,
        t.billing_start_date,
        COALESCE(t.country_code, 'BE') as country_code,
        COALESCE(t.currency, 'EUR') as currency,
        COALESCE(t.price_per_employee, 0)::numeric as price_per_employee,
        t.vat_number,
        t.is_vat_payer,
        t.billing_address,
        t.contact_name,
        t.contact_email,
        t.is_online_registration
      FROM qrp_tenants t
      WHERE t.billing_per_employee = true
      ORDER BY t.name ASC
    `;
    const tenantsResult = await pool.query(tenantsQuery);

    const summaries = [];
    let grandTotalEur = 0;

    for (const tenant of tenantsResult.rows) {
      if (tenant.billing_start_date) {
        const startDate = new Date(tenant.billing_start_date);
        if (monthEnd < startDate) {
          continue;
        }
      }

      const price = parseFloat(tenant.price_per_employee) || 0;
      
      const employeesQuery = `
        SELECT id, first_name, last_name, job_title, created_at, is_archived, archived_at
        FROM qrp_employees
        WHERE tenant_id = $1
        ORDER BY last_name ASC, first_name ASC
      `;
      const empResult = await pool.query(employeesQuery, [tenant.id]);

      const fullRateEmployees = [];
      const halfRateEmployees = [];
      const inactiveEmployees = [];

      for (const emp of empResult.rows) {
        const created = new Date(emp.created_at);
        if (created > monthEnd) {
          inactiveEmployees.push({ ...emp, reason: 'Ajouté après la fin du mois' });
          continue;
        }

        if (emp.is_archived && emp.archived_at) {
          const archived = new Date(emp.archived_at);
          if (archived < monthStart) {
            inactiveEmployees.push({ ...emp, reason: 'Archivé avant le début du mois' });
            continue;
          }
        }

        const contractStartDate = tenant.billing_start_date ? new Date(tenant.billing_start_date) : null;
        let startDay = 1;
        let isHiredThisMonth = false;
        if (contractStartDate && created <= contractStartDate) {
          startDay = 1;
          isHiredThisMonth = false;
        } else if (created > monthStart) {
          startDay = created.getDate();
          isHiredThisMonth = true;
        }

        let endDay = daysInMonth;
        let isArchivedThisMonth = false;
        if (emp.is_archived && emp.archived_at) {
          const archived = new Date(emp.archived_at);
          if (archived <= monthEnd) {
            endDay = archived.getDate();
            isArchivedThisMonth = true;
          }
        }

        const days = Math.max(1, Math.min(daysInMonth, endDay - startDay + 1));
        const isCurrentMonthRow = (year === now.getFullYear() && month === (now.getMonth() + 1));
        const lastRealDay = isCurrentMonthRow ? Math.min(endDay, now.getDate()) : endDay;
        const daysShown = Math.max(1, Math.min(daysInMonth, lastRealDay - startDay + 1));

        let note = isCurrentMonthRow
          ? `Mois en cours (1–${lastRealDay} sur ${daysInMonth})`
          : `Mois complet (1–${daysInMonth})`;

        if (isArchivedThisMonth) {
          const archDate = new Date(emp.archived_at);
          const formatted = `${archDate.getDate().toString().padStart(2, '0')}.${(archDate.getMonth() + 1).toString().padStart(2, '0')}.${archDate.getFullYear()}`;
          note = `Archivé le ${formatted}`;
        } else if (isHiredThisMonth) {
          const crDate = new Date(emp.created_at);
          const formatted = `${crDate.getDate().toString().padStart(2, '0')}.${(crDate.getMonth() + 1).toString().padStart(2, '0')}.${crDate.getFullYear()}`;
          note = `Ajouté le ${formatted}`;
        }

        const empData = {
          id: emp.id,
          name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || 'Employé #' + emp.id,
          job_title: emp.job_title || 'Non spécifié',
          days_active: daysShown,
          days_in_month: daysInMonth,
          rate_percent: daysShown >= 15 ? 100 : 50,
          amount_eur: daysShown >= 15 ? price : (price * 0.5),
          note
        };

        if (daysShown >= 15) {
          fullRateEmployees.push(empData);
        } else {
          halfRateEmployees.push(empData);
        }
      }

      const tenantTotalEur = (fullRateEmployees.length * price) + (halfRateEmployees.length * (price * 0.5));
      grandTotalEur += tenantTotalEur;

      summaries.push({
        tenant_id: tenant.id,
        name: tenant.name,
        subdomain: tenant.subdomain,
        country_code: tenant.country_code || 'BE',
        currency: tenant.currency || 'EUR',
        logo_url: tenant.logo_url,
        favicon_url: tenant.favicon_url,
        theme_color: tenant.theme_color,
        price_per_employee: price,
        vat_number: tenant.vat_number,
        is_vat_payer: Boolean(tenant.is_vat_payer),
        billing_address: tenant.billing_address,
        contact_name: tenant.contact_name,
        contact_email: tenant.contact_email,
        is_online_registration: tenant.is_online_registration,
        total_employees: empResult.rows.length,
        active_employees: fullRateEmployees.length + halfRateEmployees.length,
        full_rate_count: fullRateEmployees.length,
        half_rate_count: halfRateEmployees.length,
        inactive_count: inactiveEmployees.length,
        total_eur: parseFloat(tenantTotalEur.toFixed(2)),
        full_rate_employees: fullRateEmployees,
        half_rate_employees: halfRateEmployees
      });
    }

    res.json({
      month,
      year,
      tenants_count: summaries.length,
      grand_total_eur: parseFloat(grandTotalEur.toFixed(2)),
      tenants: summaries
    });
  } catch (error) {
    console.error('Error calculating billing summary:', error);
    res.status(500).json({ error: error.message || 'Erreur lors du calcul de facturation' });
  }
});

// PATCH /api/tenants/:id/billing-tariff
router.patch('/:id/billing-tariff', async (req, res) => {
  try {
    const { price_per_employee, billing_per_employee } = req.body;
    const updates = [];
    const values = [];
    let idx = 1;

    if (price_per_employee !== undefined) {
      updates.push(`price_per_employee = $${idx++}`);
      values.push(parseFloat(price_per_employee) || 0.00);
    }
    if (billing_per_employee !== undefined) {
      updates.push(`billing_per_employee = $${idx++}`);
      values.push(Boolean(billing_per_employee));
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Aucun champ spécifié pour la mise à jour' });
    }

    values.push(req.params.id);
    const query = `
      UPDATE qrp_tenants
      SET ${updates.join(', ')}
      WHERE id = $${idx}
      RETURNING id, name, billing_per_employee, price_per_employee
    `;
    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entreprise introuvable' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating billing tariff:', err);
    res.status(500).json({ error: err.message || 'Erreur lors de la mise à jour du tarif' });
  }
});

// POST /api/tenants - Creare tenant nou (Tranzacție)
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const { 
      nume_locatie, 
      nume_admin,
      tip_modul, 
      culoare_tema, 
      logo_url, 
      favicon_url,
      email_admin,
      parola_initiala,
      distanta_gps,
      mod_qr,
      modules,
      billing_per_employee,
      price_per_employee,
      country_code,
      allow_employee_portal,
      allow_breaks,
      timezone,
      cui,
      vat_number,
      billing_address
    } = req.body;

    // 1. Validation simple
    if (!nume_locatie || !email_admin || !parola_initiala) {
      return res.status(400).json({ error: 'Le nom de l’entreprise, l’adresse e-mail et le mot de passe sont obligatoires' });
    }

    const rawVat = String(cui || vat_number || '').trim();
    const finalVat = rawVat ? rawVat.toUpperCase() : null;
    const finalAddress = billing_address || null;
    const finalLocationName = nume_locatie;
    const isVatPayer = Boolean(finalVat);

    await client.query('BEGIN');

    // 2. Insertion dans qrp_tenants avec sous-domaine unique
    let cleanedSubName = finalLocationName
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\b(s\.?r\.?l\.?|b\.?v\.?|n\.?v\.?|s\.?a\.?)\b/gi, '')
      .trim();
    let baseSub = cleanedSubName.replace(/[^a-z0-9]/g, '');
    if (!baseSub || baseSub.length < 3) {
      baseSub = 'client' + Math.floor(100 + Math.random() * 900);
    }
    baseSub = baseSub.substring(0, 20);

    let subdomain = baseSub;
    let counter = 2;
    while (true) {
      const existingSub = await client.query('SELECT id FROM qrp_tenants WHERE LOWER(subdomain) = LOWER($1)', [subdomain]);
      if (existingSub.rows.length === 0) break;
      subdomain = `${baseSub}${counter}`;
      counter++;
    }

    const finalCountry = country_code || 'BE';
    const finalTimezone = timezone || 'Europe/Brussels';
    const finalCurrency = 'EUR';
    const finalAllowPortal = allow_employee_portal !== false;
    const finalAllowBreaks = allow_breaks !== false;
    const finalModules = { ...(modules || {}), billing: false };

    const tenantQuery = `
      INSERT INTO qrp_tenants (
        name, logo_url, favicon_url, theme_color, subdomain, modules, 
        billing_per_employee, price_per_employee, country_code, timezone, 
        currency, allow_employee_portal, allow_breaks, vat_number, billing_address,
        is_online_registration, subscription_status, is_vat_payer, vat_status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, FALSE, 'ACTIVE', $16, $17)
      RETURNING id
    `;
    const tenantResult = await client.query(tenantQuery, [
      finalLocationName,
      logo_url || '/logo_default_tenant.png',
      sanitizeFaviconUrl(favicon_url) || '/favicon.png',
      culoare_tema || '#2563EB',
      subdomain,
      finalModules,
      Boolean(billing_per_employee),
      price_per_employee ? parseFloat(price_per_employee) : 0.00,
      finalCountry,
      finalTimezone,
      finalCurrency,
      finalAllowPortal,
      finalAllowBreaks,
      finalVat,
      finalAddress,
      isVatPayer,
      isVatPayer ? 'VALID' : (finalVat ? 'NON_ASSUJETTI' : 'PENDING')
    ]);
    const tenantId = tenantResult.rows[0].id;

    // 3. Site principal initial
    const siteQuery = `
      INSERT INTO qrp_sites (tenant_id, name, qr_mode, allowed_radius_meters)
      VALUES ($1, $2, $3, $4)
    `;
    await client.query(siteQuery, [
      tenantId,
      'Site Principal',
      mod_qr || 'DYNAMIC',
      distanta_gps ? parseInt(distanta_gps, 10) : 100
    ]);

    // 4. Administrateur local
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(parola_initiala, saltRounds);
    
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const userQuery = `
      INSERT INTO qrp_users (tenant_id, email, password_hash, role, reset_token, reset_token_expires, name)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;
    await client.query(userQuery, [
      tenantId,
      email_admin,
      passwordHash,
      'TENANT_ADMIN',
      resetToken,
      resetTokenExpires,
      nume_admin || nume_locatie
    ]);

    await client.query('COMMIT');

    const baseDomain = process.env.BASE_DOMAIN || 'qrtime.be';
    const tenantDomain = subdomain ? `https://${subdomain}.${baseDomain}` : (process.env.FRONTEND_URL && !process.env.FRONTEND_URL.includes('localhost') ? process.env.FRONTEND_URL : `https://${baseDomain}`);

    const resetPasswordUrl = `${tenantDomain}/reset-password?token=${resetToken}`;
    const loginUrl = `${tenantDomain}/login`;

    emailService.sendWelcomeEmail({
      to: email_admin,
      userName: nume_admin || nume_locatie,
      companyName: nume_locatie,
      tenantLogo: logo_url || null,
      themeColor: culoare_tema || '#2563EB',
      loginUrl,
      resetPasswordUrl,
      initialPassword: parola_initiala,
      subdomain
    }).catch(err => console.error('[TenantCreate] Erreur envoi e-mail de bienvenue:', err));

    res.status(201).json({ 
      message: 'Entreprise créée avec succès',
      tenantId 
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Transaction error:', error);
    
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Cette adresse e-mail est déjà utilisée' });
    }
    
    res.status(500).json({ error: error.message || 'Erreur lors de la création de l’entreprise' });
  } finally {
    client.release();
  }
});

// GET /api/tenants/subdomain/:subdomain
router.get('/subdomain/:subdomain', async (req, res) => {
  try {
    const sub = req.params.subdomain.replace(/-/g, '').toLowerCase();
    const query = `
      SELECT t.id, t.name, t.subdomain, t.logo_url, t.favicon_url, t.theme_color, t.portal_bg_image_url, t.portal_bg_color
      FROM qrp_tenants t
      WHERE LOWER(t.subdomain) = $1
      LIMIT 1
    `;
    const result = await pool.query(query, [sub]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entreprise introuvable' });
    }
    const tenant = result.rows[0];
    if (tenant.modules) tenant.modules = evaluateModules(tenant.modules);
    res.json(tenant);
  } catch (error) {
    console.error('Error fetching tenant by subdomain:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/tenants/:id
router.get('/:id', async (req, res) => {
  try {
    const query = `
      SELECT t.id, t.name, t.subdomain, t.logo_url, t.favicon_url, t.theme_color, t.modules, t.portal_bg_image_url, t.portal_bg_color,
             t.country_code, t.timezone, t.currency, t.allow_employee_portal, t.allow_breaks, t.subscription_seats, t.subscription_status,
             s.qr_mode 
      FROM qrp_tenants t
      LEFT JOIN qrp_sites s ON s.tenant_id = t.id
      WHERE t.id = $1
      LIMIT 1
    `;
    const result = await pool.query(query, [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entreprise introuvable' });
    }
    
    const tenant = result.rows[0];
    if (tenant.modules) tenant.modules = evaluateModules(tenant.modules);
    res.json(tenant);
  } catch (error) {
    console.error('Error fetching tenant:', error);
    res.status(500).json({ error: 'Erreur lors du chargement de l’entreprise' });
  }
});

// PUT /api/tenants/:id/settings
router.put('/:id/settings', async (req, res) => {
  try {
    const { country_code, timezone, allow_employee_portal, allow_breaks, portal_bg_image_url, portal_bg_color, logo_url } = req.body;
    
    const validTz = timezone || 'Europe/Brussels';
    const validCurrency = 'EUR';
    
    const result = await pool.query(
      `UPDATE qrp_tenants 
       SET country_code = COALESCE($1, country_code),
           timezone = COALESCE($2, timezone),
           currency = COALESCE($3, currency),
           allow_employee_portal = COALESCE($4, allow_employee_portal),
           allow_breaks = COALESCE($5, allow_breaks),
           portal_bg_image_url = CASE WHEN $6::boolean = true THEN $7 ELSE portal_bg_image_url END,
           portal_bg_color = CASE WHEN $8::boolean = true THEN $9 ELSE portal_bg_color END,
           logo_url = CASE WHEN $10::boolean = true THEN $11 ELSE logo_url END
       WHERE id = $12 RETURNING *`,
      [
        country_code || null,
        timezone || (country_code ? validTz : null),
        country_code ? validCurrency : null,
        typeof allow_employee_portal === 'boolean' ? allow_employee_portal : null,
        typeof allow_breaks === 'boolean' ? allow_breaks : null,
        portal_bg_image_url !== undefined,
        portal_bg_image_url || null,
        portal_bg_color !== undefined,
        portal_bg_color || null,
        logo_url !== undefined,
        logo_url || null,
        req.params.id
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entreprise introuvable' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating tenant settings:', error);
    res.status(500).json({ error: 'Erreur lors de l’enregistrement des paramètres de l’entreprise' });
  }
});

// GET /api/tenants/:id/audits
router.get('/:id/audits', async (req, res) => {
  try {
    const { start_date, end_date, employee_id } = req.query;
    let query = `
      SELECT a.*, 
             e.first_name as employee_first_name, e.last_name as employee_last_name,
             u.email as modifier_email
      FROM qrp_timesheet_audits a
      JOIN qrp_employees e ON a.employee_id = e.id
      LEFT JOIN qrp_users u ON a.modified_by_user_id = u.id
      WHERE a.tenant_id = $1
    `;
    const params = [req.params.id];
    if (employee_id) {
      params.push(employee_id);
      query += ` AND a.employee_id = $${params.length}`;
    }
    if (start_date && end_date) {
      params.push(start_date, end_date);
      query += ` AND a.created_at >= $${params.length - 1} AND a.created_at <= $${params.length}`;
    }
    query += ` ORDER BY a.created_at DESC LIMIT 500`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching audits:', error);
    res.status(500).json({ error: 'Erreur lors du chargement de l’historique d’audit' });
  }
});

// PUT /api/tenants/:id/portal-settings
router.put('/:id/portal-settings', async (req, res) => {
  try {
    const { portal_bg_image_url, portal_bg_color } = req.body;
    const result = await pool.query(
      `UPDATE qrp_tenants 
       SET portal_bg_image_url = $1, portal_bg_color = $2 
       WHERE id = $3 RETURNING *`,
      [portal_bg_image_url || null, portal_bg_color || null, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entreprise introuvable' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating portal settings:', error);
    res.status(500).json({ error: 'Erreur lors de l’enregistrement des paramètres du portail' });
  }
});

// GET /api/tenants/:id/admins - Lista de admini pentru un tenant
router.get('/:id/admins', async (req, res) => {
  try {
    const query = `
      SELECT id, email, name, created_at 
      FROM qrp_users 
      WHERE tenant_id = $1 AND role = 'TENANT_ADMIN'
      ORDER BY created_at ASC
    `;
    const result = await pool.query(query, [req.params.id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching admins:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des administrateurs' });
  }
});

// POST /api/tenants/:id/admins
router.post('/:id/admins', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'L’adresse e-mail et le mot de passe sont obligatoires' });
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const tenantRes = await pool.query('SELECT name, subdomain, logo_url, theme_color FROM qrp_tenants WHERE id = $1', [req.params.id]);
    let activeDomain = null;
    let tenantName = 'Entreprise';
    let tenantLogo = null;
    let themeColor = '#2563EB';
    if (tenantRes.rows.length > 0) {
       tenantName = tenantRes.rows[0].name || 'Entreprise';
       tenantLogo = tenantRes.rows[0].logo_url || null;
       themeColor = tenantRes.rows[0].theme_color || '#2563EB';
       activeDomain = `${tenantRes.rows[0].subdomain}.${process.env.BASE_DOMAIN || 'qrtime.be'}`;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const query = `
      INSERT INTO qrp_users (tenant_id, email, password_hash, role, active_domain, reset_token, reset_token_expires, name)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, email, name, created_at
    `;
    const result = await pool.query(query, [req.params.id, email, passwordHash, 'TENANT_ADMIN', activeDomain, resetToken, resetTokenExpires, name || email.split('@')[0]]);
    
    const baseDomain = process.env.BASE_DOMAIN || 'qrtime.be';
    const subdomain = tenantRes.rows[0]?.subdomain;
    const tenantDomain = subdomain ? `https://${subdomain}.${baseDomain}` : (process.env.FRONTEND_URL && !process.env.FRONTEND_URL.includes('localhost') ? process.env.FRONTEND_URL : `https://${baseDomain}`);

    const resetPasswordUrl = `${tenantDomain}/reset-password?token=${resetToken}`;
    const loginUrl = `${tenantDomain}/login`;

    emailService.sendWelcomeEmail({
      to: email,
      userName: name || email.split('@')[0],
      companyName: tenantName,
      tenantLogo: tenantLogo,
      themeColor: themeColor,
      loginUrl,
      resetPasswordUrl,
      initialPassword: password,
      subdomain
    }).catch(err => console.error('[TenantAdminCreate] Erreur envoi e-mail de bienvenue:', err));

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Cette adresse e-mail est déjà utilisée' });
    }
    console.error('Error creating admin:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l’administrateur' });
  }
});

// DELETE /api/tenants/:id/admins/:adminId
router.delete('/:id/admins/:adminId', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM qrp_users WHERE id = $1 AND tenant_id = $2 AND role = $3 RETURNING id', [req.params.adminId, req.params.id, 'TENANT_ADMIN']);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Administrateur introuvable ou non rattaché à cette entreprise.' });
    }
    res.json({ success: true, message: 'Administrateur supprimé avec succès.' });
  } catch (error) {
    console.error('Error deleting admin:', error);
    res.status(500).json({ error: 'Erreur interne lors de la suppression de l’administrateur.' });
  }
});

// PUT /api/tenants/:id
router.put('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { 
      nume_locatie, 
      tip_modul, 
      culoare_tema, 
      logo_url, 
      favicon_url,
      distanta_gps,
      mod_qr,
      modules,
      portal_bg_image_url,
      portal_bg_color,
      billing_per_employee,
      price_per_employee,
      contact_name,
      contact_phone,
      contact_email,
      cui,
      vat_number,
      billing_address,
      subscription_status
    } = req.body;

    if (!nume_locatie) {
      return res.status(400).json({ error: 'Le nom de l’entreprise est obligatoire' });
    }

    await client.query('BEGIN');

    const currentTenantRes = await client.query('SELECT subdomain FROM qrp_tenants WHERE id = $1', [req.params.id]);
    let subdomain = currentTenantRes.rows[0]?.subdomain;
    if (!subdomain) {
      let cleanedSubName = nume_locatie
        .toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/\b(s\.?r\.?l\.?|s\.?a\.?|b\.?v\.?|n\.?v\.?)\b/gi, '')
        .trim();
      let baseSub = cleanedSubName.replace(/[^a-z0-9]/g, '');
      if (!baseSub || baseSub.length < 3) baseSub = 'client' + Math.floor(100 + Math.random() * 900);
      baseSub = baseSub.substring(0, 20);

      subdomain = baseSub;
      let counter = 2;
      while (true) {
        const existingSub = await client.query('SELECT id FROM qrp_tenants WHERE LOWER(subdomain) = LOWER($1) AND id != $2', [subdomain, req.params.id]);
        if (existingSub.rows.length === 0) break;
        subdomain = `${baseSub}${counter}`;
        counter++;
      }
    }

    let finalVat = cui !== undefined ? cui : vat_number;
    if (finalVat) finalVat = String(finalVat).trim().toUpperCase();
    let finalAddress = billing_address !== undefined ? billing_address : null;

    let isVatPayer = null;
    if (finalVat) {
      isVatPayer = true;
    }

    const checkOnlineRes = await client.query('SELECT is_online_registration, terms_accepted_at FROM qrp_tenants WHERE id = $1', [req.params.id]);
    const isOnline = Boolean(checkOnlineRes.rows[0]?.is_online_registration || checkOnlineRes.rows[0]?.terms_accepted_at);
    const finalModules = { ...(modules || {}) };
    if (!isOnline) {
      finalModules.billing = false;
    }

    const tenantQuery = `
      UPDATE qrp_tenants 
      SET name = $1, subdomain = $2, logo_url = $3, favicon_url = $4, theme_color = $5, modules = $6, portal_bg_image_url = $7, portal_bg_color = $8,
          billing_per_employee = $9, price_per_employee = $10,
          contact_name = COALESCE($11, contact_name),
          contact_phone = COALESCE($12, contact_phone),
          contact_email = COALESCE($13, contact_email),
          vat_number = COALESCE($14, vat_number),
          billing_address = COALESCE($15, billing_address),
          subscription_status = COALESCE($16, subscription_status),
          is_vat_payer = COALESCE($18, is_vat_payer),
          vat_status = CASE WHEN $18::boolean = true THEN 'VALID' WHEN $18::boolean = false THEN 'NON_ASSUJETTI' ELSE vat_status END
      WHERE id = $17
    `;
    await client.query(tenantQuery, [
      nume_locatie,
      subdomain,
      logo_url || null, 
      sanitizeFaviconUrl(favicon_url), 
      culoare_tema || '#3B82F6',
      finalModules,
      portal_bg_image_url || null,
      portal_bg_color || null,
      Boolean(billing_per_employee),
      price_per_employee ? parseFloat(price_per_employee) : 0.00,
      contact_name || null,
      contact_phone || null,
      contact_email || null,
      finalVat || null,
      finalAddress || null,
      subscription_status || null,
      req.params.id,
      isVatPayer
    ]);

    const siteQuery = `
      UPDATE qrp_sites 
      SET name = $1, qr_mode = $2, allowed_radius_meters = $3
      WHERE tenant_id = $4
    `;
    await client.query(siteQuery, [
      tip_modul || 'Bureau',
      mod_qr || 'DYNAMIC',
      distanta_gps ? parseInt(distanta_gps, 10) : 100,
      req.params.id
    ]);

    await client.query('COMMIT');

    res.json({ message: 'Entreprise mise à jour avec succès' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating tenant:', error);
    res.status(500).json({ error: error.message || 'Erreur lors de la mise à jour de l’entreprise' });
  } finally {
    client.release();
  }
});

// PUT /api/tenants/:id/admins/:adminId/password
router.put('/:id/admins/:adminId/password', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: 'Le nouveau mot de passe est obligatoire' });
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const query = `
      UPDATE qrp_users 
      SET password_hash = $1 
      WHERE id = $2 AND tenant_id = $3 AND role = 'TENANT_ADMIN'
    `;
    const result = await pool.query(query, [passwordHash, req.params.adminId, req.params.id]);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Administrateur local introuvable' });
    }

    res.json({ message: 'Mot de passe mis à jour avec succès' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: 'Erreur lors de la réinitialisation du mot de passe' });
  }
});



// ================= EMPLOYEES ======================

// GET /api/tenants/:id/employees
router.get('/:id/employees', async (req, res) => {
  try {
    const { status } = req.query;
    let filter = 'WHERE tenant_id = $1';
    if (status === 'archived') {
      filter += ' AND is_archived = TRUE';
    } else if (status !== 'all') {
      filter += ' AND (is_archived IS FALSE OR is_archived IS NULL)';
    }

    const query = `
      SELECT * FROM qrp_employees 
      ${filter} 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [req.params.id]);

    const countsRes = await pool.query(`
      SELECT 
        COUNT(*) FILTER (WHERE is_archived IS FALSE OR is_archived IS NULL) as active_count,
        COUNT(*) FILTER (WHERE is_archived = TRUE) as archived_count
      FROM qrp_employees
      WHERE tenant_id = $1
    `, [req.params.id]);

    res.setHeader('Access-Control-Expose-Headers', 'X-Active-Count, X-Archived-Count');
    res.setHeader('X-Active-Count', countsRes.rows[0]?.active_count || '0');
    res.setHeader('X-Archived-Count', countsRes.rows[0]?.archived_count || '0');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des employés' });
  }
});

function getBirthDateFromCnp(cnp) {
  if (!cnp || typeof cnp !== 'string') return null;
  const clean = cnp.trim().replace(/\D/g, '');
  if (clean.length < 7) return null;

  const s = clean[0];
  let yearPrefix = null;
  if (['1', '2', '7', '8'].includes(s)) yearPrefix = '19';
  else if (['5', '6'].includes(s)) yearPrefix = '20';
  else if (['3', '4'].includes(s)) yearPrefix = '18';
  else return null;

  const yy = clean.substring(1, 3);
  const mm = clean.substring(3, 5);
  const dd = clean.substring(5, 7);

  const m = parseInt(mm, 10);
  const d = parseInt(dd, 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;

  return `${yearPrefix}${yy}-${mm}-${dd}`;
}

// POST /api/tenants/:id/employees - Adăugare angajat
router.post('/:id/employees', upload.fields([
  { name: 'avatar', maxCount: 1 },
  { name: 'id_card', maxCount: 1 }
]), async (req, res) => {
  try {
    const { 
      first_name, last_name, cnp, id_card_series, 
      birth_date, address, phone, email, job_title, pin_code, location_id,
      contract_start_date, work_schedule, contract_notes, salary
    } = req.body;
    
    if (!first_name || !last_name) {
      return res.status(400).json({ error: 'Le nom et le prénom sont obligatoires' });
    }

    // Extraction date de naissance si NISS/CNP fourni
    const finalBirthDate = birth_date || getBirthDateFromCnp(cnp);

    const finalPin = pin_code && pin_code.trim() ? pin_code.trim() : Math.floor(1000 + Math.random() * 9000).toString();

    let avatarPath = null;
    let idCardPath = null;
    
    if (req.files) {
      if (req.files.avatar && req.files.avatar.length > 0) {
        avatarPath = await uploadToSupabase(req.files.avatar[0], 'avatars');
      }
      if (req.files.id_card && req.files.id_card.length > 0) {
        idCardPath = await uploadToSupabase(req.files.id_card[0], 'documents');
      }
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Vérification de la capacité d'abonnement Stripe (sièges)
      const seatCheck = await client.query('SELECT name, subscription_seats, stripe_subscription_id FROM qrp_tenants WHERE id = $1', [req.params.id]);
      const currentTenantData = seatCheck.rows[0];
      if (currentTenantData && currentTenantData.subscription_seats > 0) {
        const empCountRes = await client.query(
          'SELECT COUNT(*)::int as count FROM qrp_employees WHERE tenant_id = $1 AND (is_archived = false OR is_archived IS NULL)',
          [req.params.id]
        );
        const currentActiveCount = empCountRes.rows[0]?.count || 0;
        if (currentActiveCount >= currentTenantData.subscription_seats) {
          await client.query('ROLLBACK');
          return res.status(403).json({
            error: `La limite de ${currentTenantData.subscription_seats} employés incluse dans l’abonnement est atteinte. Veuillez augmenter la capacité de votre forfait.`,
            code: 'SUBSCRIPTION_LIMIT_REACHED',
            subscription_seats: currentTenantData.subscription_seats,
            active_count: currentActiveCount
          });
        }
      }

      const prefix = (currentTenantData?.name || 'EMP').substring(0, 3).toUpperCase();
      const countRes = await client.query('SELECT MAX(CAST(REGEXP_REPLACE(employee_code, \'[^0-9]\', \'\', \'g\') AS INTEGER)) FROM qrp_employees WHERE tenant_id = $1', [req.params.id]);
      const nextId = (parseInt(countRes.rows[0].max) || 0) + 1;
      let candidateNum = nextId;
      let employee_code = `${prefix}${candidateNum.toString().padStart(3, '0')}`;
      
      while (true) {
        const codeCheck = await client.query('SELECT 1 FROM qrp_employees WHERE tenant_id = $1 AND employee_code = $2', [req.params.id, employee_code]);
        if (codeCheck.rows.length === 0) break;
        candidateNum++;
        employee_code = `${prefix}${candidateNum.toString().padStart(3, '0')}`;
      }

      const { national_id, contract_type, commission_paritaire, dimona_status, dimona_reference } = req.body;
      const query = `
        INSERT INTO qrp_employees (
          tenant_id, first_name, last_name, cnp, id_card_series, 
          birth_date, address, phone, email, job_title, pin_code, avatar_path, location_id, id_card_path,
          contract_start_date, work_schedule, contract_notes, salary, employee_code, national_id,
          contract_type, commission_paritaire, dimona_status, dimona_reference
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
        RETURNING *
      `;
      const values = [
        req.params.id, first_name, last_name, cnp || null, id_card_series || null, 
        finalBirthDate || null, address || null, phone || null, email || null, job_title || null, finalPin, avatarPath || null,
        location_id ? parseInt(location_id) : null, idCardPath,
        contract_start_date || null, work_schedule || null, contract_notes || null, salary || null, employee_code,
        national_id || null, contract_type || 'CDI', commission_paritaire || null, dimona_status || null, dimona_reference || null
      ];
      
      const result = await client.query(query, values);
      const newEmp = result.rows[0];

      await client.query(
        'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
        [newEmp.id, 'ANGAJARE', 'Enregistrement initial dans le système.']
      );

      await client.query('COMMIT');
      res.status(201).json(newEmp);
    } catch (dbError) {
      await client.query('ROLLBACK');
      throw dbError;
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error('Error creating employee:', error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ce numéro NISS / identifiant national est déjà enregistré pour ce site / cette entreprise.' });
    }
    res.status(500).json({ error: 'Erreur lors de la création de l’employé' });
  }
});

// GET /api/tenants/:id/timesheets
router.get('/:id/timesheets', async (req, res) => {
  try {
    const { startDate, endDate, locationId } = req.query;
    
    let queryParams = [req.params.id];
    let whereClauses = ['t.tenant_id = $1'];
    let paramCount = 1;

    if (startDate) {
      paramCount++;
      whereClauses.push(`t.created_at >= $${paramCount}`);
      queryParams.push(`${startDate} 00:00:00`);
    }

    if (endDate) {
      paramCount++;
      whereClauses.push(`t.created_at <= $${paramCount}`);
      queryParams.push(`${endDate} 23:59:59`);
    }

    if (locationId && locationId !== 'all') {
      paramCount++;
      whereClauses.push(`t.site_id = $${paramCount}`);
      queryParams.push(locationId);
    }

    const query = `
      SELECT 
        t.id, t.action_type, t.created_at as timestamp, t.is_manual, 
        e.id as employee_id, e.first_name, e.last_name, e.avatar_path, e.job_title, e.employee_code,
        l.name as location_name
      FROM qrp_timesheets t
      JOIN qrp_employees e ON t.employee_id = e.id
      LEFT JOIN qrp_locations l ON t.site_id = l.id
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY t.created_at DESC
      LIMIT 10000
    `;
    const result = await pool.query(query, queryParams);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching timesheets:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des pointages' });
  }
});

// GET /api/tenants/:id/payroll-summary - Récapitulatif paie Belgique (heures rég., supp., nuit, dimanches/fériés, pauses)
router.get('/:id/payroll-summary', async (req, res) => {
  try {
    const { startDate, endDate, locationId } = req.query;
    const tenantRes = await pool.query(
      `SELECT id, name, subdomain, vat_number, COALESCE(timezone, 'Europe/Brussels') as timezone
       FROM qrp_tenants WHERE id = $1`,
      [req.params.id]
    );
    if (tenantRes.rows.length === 0) {
      return res.status(404).json({ error: 'Entreprise introuvable' });
    }
    const tenant = tenantRes.rows[0];

    const empRes = await pool.query(
      `SELECT id, employee_code, first_name, last_name, national_id, cnp, job_title,
              commission_paritaire, contract_type, dimona_status, dimona_reference
       FROM qrp_employees
       WHERE tenant_id = $1 AND (is_archived IS NULL OR is_archived = false)
       ORDER BY last_name ASC, first_name ASC`,
      [req.params.id]
    );

    const params = [req.params.id];
    const where = ['t.tenant_id = $1'];
    if (startDate) {
      params.push(`${startDate} 00:00:00`);
      where.push(`t.created_at >= $${params.length}`);
    }
    if (endDate) {
      params.push(`${endDate} 23:59:59`);
      where.push(`t.created_at <= $${params.length}`);
    }
    if (locationId && locationId !== 'all') {
      params.push(locationId);
      where.push(`t.site_id = $${params.length}`);
    }

    const tsRes = await pool.query(
      `SELECT t.employee_id, t.action_type, t.created_at as timestamp, t.notes
       FROM qrp_timesheets t
       WHERE ${where.join(' AND ')}
       ORDER BY t.created_at ASC
       LIMIT 20000`,
      params
    );

    const rows = aggregateEmployeeTimesheets(empRes.rows || [], tsRes.rows || [], {
      timezone: tenant.timezone || 'Europe/Brussels',
    });
    const digestSha256 = buildPayrollDigestSha256(rows, startDate || '', endDate || '');

    res.json({
      success: true,
      tenant,
      startDate: startDate || '',
      endDate: endDate || '',
      digestSha256,
      rows,
    });
  } catch (error) {
    console.error('Error building payroll summary:', error);
    res.status(500).json({ error: 'Erreur lors du calcul du récapitulatif de paie' });
  }
});

// POST /api/tenants/:id/clock
router.post('/:id/clock', async (req, res) => {
  try {
    const { pin_code } = req.body;
    if (!pin_code) return res.status(400).json({ error: 'Code PIN obligatoire' });

    // Find employee
    const empQuery = `SELECT * FROM qrp_employees WHERE tenant_id = $1 AND pin_code = $2 LIMIT 1`;
    const empResult = await pool.query(empQuery, [req.params.id, pin_code]);
    
    if (empResult.rowCount === 0) {
      return res.status(404).json({ error: 'Code PIN incorrect ou employé introuvable' });
    }
    
    const employee = empResult.rows[0];

    // Get last action to toggle it
    const lastActionQuery = `
      SELECT action_type FROM qrp_timesheets 
      WHERE employee_id = $1 
      ORDER BY timestamp DESC LIMIT 1
    `;
    const lastActionResult = await pool.query(lastActionQuery, [employee.id]);
    let newAction = 'IN';
    if (lastActionResult.rowCount > 0 && lastActionResult.rows[0].action_type === 'IN') {
      newAction = 'OUT';
    }

    // Insert new timesheet record
    const insertQuery = `
      INSERT INTO qrp_timesheets (tenant_id, employee_id, action_type)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    await pool.query(insertQuery, [req.params.id, employee.id, newAction]);

    res.json({ 
      success: true, 
      action: newAction, 
      employee: { 
        first_name: employee.first_name, 
        last_name: employee.last_name,
        avatar_path: employee.avatar_path
      } 
    });

  } catch (error) {
    console.error('Error in clocking:', error);
    res.status(500).json({ error: 'Erreur lors de l’enregistrement du pointage' });
  }
});

// POST /api/tenants/:id/employees/:employeeId/start-shift
router.post('/:id/employees/:employeeId/start-shift', async (req, res) => {
  try {
    const { date, time, timestamp } = req.body;
    let finalTimestamp = timestamp;
    if (!finalTimestamp) {
      if (date && time) {
        finalTimestamp = `${date} ${time}:00`;
      } else {
        finalTimestamp = new Date().toISOString();
      }
    }

    const checkDate = new Date(finalTimestamp);
    if (!isNaN(checkDate.getTime()) && checkDate.getTime() > Date.now() + 5 * 60 * 1000) {
      return res.status(400).json({ error: 'L’heure du pointage ne peut pas être dans le futur.' });
    }

    const empResult = await pool.query(
      'SELECT id, location_id, first_name, last_name FROM qrp_employees WHERE id = $1 AND tenant_id = $2',
      [req.params.employeeId, req.params.id]
    );
    if (empResult.rowCount === 0) {
      return res.status(404).json({ error: 'Employé introuvable' });
    }
    const emp = empResult.rows[0];

    let siteId = emp.location_id;
    if (!siteId) {
      const siteRes = await pool.query('SELECT id FROM qrp_sites WHERE tenant_id = $1 ORDER BY id ASC LIMIT 1', [req.params.id]);
      if (siteRes.rows.length > 0) siteId = siteRes.rows[0].id;
    }

    const insertQuery = `
      INSERT INTO qrp_timesheets (tenant_id, employee_id, action_type, site_id, created_at, is_manual)
      VALUES ($1, $2, 'IN', $3, $4, true)
      RETURNING *
    `;
    const result = await pool.query(insertQuery, [req.params.id, req.params.employeeId, siteId, finalTimestamp]);

    await pool.query(
      'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
      [req.params.employeeId, 'pontaj', `Shift DÉMARRÉ MANUELLEMENT par l’administrateur.`]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error starting shift manually:', error);
    res.status(500).json({ error: 'Erreur lors du démarrage manuel du shift' });
  }
});

// POST /api/tenants/:id/employees/:employeeId/close-shift
router.post('/:id/employees/:employeeId/close-shift', async (req, res) => {
  try {
    const { date, time, timestamp } = req.body;
    let finalTimestamp = timestamp;
    if (!finalTimestamp) {
      if (date && time) {
        finalTimestamp = `${date} ${time}:00`;
      } else {
        finalTimestamp = new Date().toISOString();
      }
    }

    const checkDate = new Date(finalTimestamp);
    if (!isNaN(checkDate.getTime()) && checkDate.getTime() > Date.now() + 5 * 60 * 1000) {
      return res.status(400).json({ error: 'L’heure du pointage ne peut pas être dans le futur.' });
    }

    const empResult = await pool.query(
      'SELECT id, location_id, first_name, last_name FROM qrp_employees WHERE id = $1 AND tenant_id = $2',
      [req.params.employeeId, req.params.id]
    );
    if (empResult.rowCount === 0) {
      return res.status(404).json({ error: 'Employé introuvable' });
    }
    const emp = empResult.rows[0];

    let siteId = emp.location_id;
    if (!siteId) {
      const siteRes = await pool.query('SELECT id FROM qrp_sites WHERE tenant_id = $1 ORDER BY id ASC LIMIT 1', [req.params.id]);
      if (siteRes.rows.length > 0) siteId = siteRes.rows[0].id;
    }

    const insertQuery = `
      INSERT INTO qrp_timesheets (tenant_id, employee_id, action_type, site_id, created_at, is_manual)
      VALUES ($1, $2, 'OUT', $3, $4, true)
      RETURNING *
    `;
    const result = await pool.query(insertQuery, [req.params.id, req.params.employeeId, siteId, finalTimestamp]);

    await pool.query(
      'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
      [req.params.employeeId, 'pontaj', `Shift CLÔTURÉ MANUELLEMENT par l’administrateur.`]
    );

    try {
      await pool.query(
        `INSERT INTO qrp_timesheet_audits (tenant_id, timesheet_id, employee_id, action_name, new_data, reason)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          req.params.id,
          result.rows[0].id,
          req.params.employeeId,
          'MANUAL_CLOSE',
          JSON.stringify(result.rows[0]),
          req.body.reason || 'Shift clôturé manuellement par l’administrateur'
        ]
      );
    } catch (auditErr) {
      console.warn('Impossible d’enregistrer le journal d’audit:', auditErr.message);
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error closing shift:', error);
    res.status(500).json({ error: 'Erreur lors de la clôture manuelle du shift' });
  }
});

// POST /api/tenants/:id/close-all-shifts
router.post('/:id/close-all-shifts', async (req, res) => {
  const client = await pool.connect();
  try {
    const tenantId = req.params.id;
    const { date, time, timestamp } = req.body;
    let finalTimestamp = timestamp;
    if (!finalTimestamp) {
      if (date && time) {
        finalTimestamp = `${date} ${time}:00`;
      } else {
        finalTimestamp = new Date().toISOString();
      }
    }

    const checkDate = new Date(finalTimestamp);
    if (!isNaN(checkDate.getTime()) && checkDate.getTime() > Date.now() + 5 * 60 * 1000) {
      return res.status(400).json({ error: 'L’heure du pointage ne peut pas être dans le futur.' });
    }

    await client.query('BEGIN');

    const activeQuery = `
      SELECT e.id, e.first_name, e.last_name, e.location_id,
             (SELECT site_id FROM qrp_timesheets WHERE employee_id = e.id AND action_type = 'IN' ORDER BY created_at DESC LIMIT 1) as last_site_id
      FROM qrp_employees e
      WHERE e.tenant_id = $1
        AND COALESCE((SELECT action_type FROM qrp_timesheets WHERE employee_id = e.id ORDER BY created_at DESC LIMIT 1), 'OUT') = 'IN'
    `;
    const activeEmployeesRes = await client.query(activeQuery, [tenantId]);
    const activeEmployees = activeEmployeesRes.rows;

    if (activeEmployees.length === 0) {
      await client.query('ROLLBACK');
      return res.json({ success: true, count: 0, message: 'Aucun employé présent sur le shift en cours.' });
    }

    let defaultSiteId = null;
    const siteRes = await client.query('SELECT id FROM qrp_sites WHERE tenant_id = $1 ORDER BY id ASC LIMIT 1', [tenantId]);
    if (siteRes.rows.length > 0) defaultSiteId = siteRes.rows[0].id;

    for (const emp of activeEmployees) {
      const siteId = emp.last_site_id || emp.location_id || defaultSiteId;
      await client.query(
        `INSERT INTO qrp_timesheets (tenant_id, employee_id, action_type, site_id, created_at, is_manual)
         VALUES ($1, $2, 'OUT', $3, $4, true)`,
        [tenantId, emp.id, siteId, finalTimestamp]
      );

      await client.query(
        `INSERT INTO qrp_employee_history (employee_id, change_type, new_value)
         VALUES ($1, 'pontaj', 'Shift CLÔTURÉ MANUELLEMENT (collectif) par l’administrateur.')`,
        [emp.id]
      );
    }

    await client.query('COMMIT');
    res.json({
      success: true,
      count: activeEmployees.length,
      message: `Les shifts ont été clôturés avec succès pour les ${activeEmployees.length} employé(s) présent(s).`
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error closing all shifts:', error);
    res.status(500).json({ error: 'Erreur lors de la clôture collective des shifts.' });
  } finally {
    client.release();
  }
});


// GET /api/tenants/:id/job-titles
router.get('/:id/job-titles', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM qrp_job_titles WHERE tenant_id = $1 ORDER BY name ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching job titles:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des fonctions' });
  }
});

// POST /api/tenants/:id/job-titles
router.post('/:id/job-titles', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Le nom de la fonction est obligatoire' });

    const insertQuery = `
      INSERT INTO qrp_job_titles (tenant_id, name)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await pool.query(insertQuery, [req.params.id, name]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error adding job title:', error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Cette fonction existe déjà.' });
    }
    res.status(500).json({ error: 'Erreur lors de l’ajout de la fonction' });
  }
});

// PUT /api/tenants/:id/job-titles/:roleId
router.put('/:id/job-titles/:roleId', async (req, res) => {
  const client = await pool.connect();
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Le nom de la fonction est obligatoire' });

    await client.query('BEGIN');
    
    const oldRoleRes = await client.query('SELECT name FROM qrp_job_titles WHERE id = $1 AND tenant_id = $2', [req.params.roleId, req.params.id]);
    if (oldRoleRes.rows.length === 0) throw new Error('Fonction introuvable.');
    const oldName = oldRoleRes.rows[0].name;

    const result = await client.query(
      'UPDATE qrp_job_titles SET name=$1 WHERE id=$2 AND tenant_id=$3 RETURNING *',
      [name, req.params.roleId, req.params.id]
    );

    if (oldName !== name) {
      await client.query(
        'UPDATE qrp_employees SET job_title=$1 WHERE job_title=$2 AND tenant_id=$3',
        [name, oldName, req.params.id]
      );
    }

    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating job title:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la fonction' });
  } finally {
    client.release();
  }
});

// DELETE /api/tenants/:id/job-titles/:roleId
router.delete('/:id/job-titles/:roleId', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const oldRoleRes = await client.query('SELECT name FROM qrp_job_titles WHERE id = $1 AND tenant_id = $2', [req.params.roleId, req.params.id]);
    if (oldRoleRes.rows.length > 0) {
      const oldName = oldRoleRes.rows[0].name;
      await client.query(
        'UPDATE qrp_employees SET job_title=NULL WHERE job_title=$1 AND tenant_id=$2',
        [oldName, req.params.id]
      );
    }

    await client.query('DELETE FROM qrp_job_titles WHERE id=$1 AND tenant_id=$2', [req.params.roleId, req.params.id]);
    await client.query('COMMIT');
    res.json({ success: true });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error deleting job title:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de la fonction' });
  } finally {
    client.release();
  }
});
// POST /api/tenants/:id/employees/:empId/reset-pin
router.post('/:id/employees/:empId/reset-pin', async (req, res) => {
  try {
    const newPin = Math.floor(1000 + Math.random() * 9000).toString();
    await pool.query(
      'UPDATE qrp_employees SET pin_code = $1, pin_reset_requested = FALSE WHERE id = $2 AND tenant_id = $3',
      [newPin, req.params.empId, req.params.id]
    );
    res.json({ success: true, newPin, message: 'Code PIN réinitialisé avec succès.' });
  } catch (err) {
    console.error('Error resetting pin:', err);
    res.status(500).json({ error: 'Erreur lors de la réinitialisation du PIN' });
  }
});

// PUT /api/tenants/:id/employees/:empId
router.put('/:id/employees/:empId', upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'id_card', maxCount: 1 }]), async (req, res) => {
  try {
    const { 
      first_name, last_name, cnp, id_card_series, birth_date, address, phone, email,
      job_title, pin_code, location_id, contract_start_date, work_schedule, 
      contract_notes, salary,
      eval_punctuality, eval_attendance, eval_attitude, eval_performance, eval_reliability
    } = req.body;
    let avatarPath = req.body.existing_avatar || null;
    let idCardPath = req.body.existing_id_card || null;
    
    if (req.files) {
      if (req.files.avatar && req.files.avatar.length > 0) {
        avatarPath = await uploadToSupabase(req.files.avatar[0], 'avatars');
      }
      if (req.files.id_card && req.files.id_card.length > 0) {
        idCardPath = await uploadToSupabase(req.files.id_card[0], 'documents');
      }
    }

    const finalBirthDate = (birth_date && birth_date.trim()) || getBirthDateFromCnp(cnp);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Fetch old data for history
      const oldRes = await client.query('SELECT * FROM qrp_employees WHERE id=$1 AND tenant_id=$2', [req.params.empId, req.params.id]);
      if (oldRes.rowCount === 0) {
        await client.query('ROLLBACK');
        client.release();
        return res.status(404).json({ error: 'Not found' });
      }
      const oldEmp = oldRes.rows[0];

      const query = `
        UPDATE qrp_employees
        SET first_name=$1, last_name=$2, cnp=$3, id_card_series=$4, 
            birth_date=$5, address=$6, phone=$7, email=$8, job_title=$9, pin_code=$10, avatar_path=$11,
            location_id=$12, id_card_path=$13, contract_start_date=$14, work_schedule=$15, contract_notes=$16, salary=$17,
            eval_punctuality=COALESCE($18, eval_punctuality), 
            eval_attendance=COALESCE($19, eval_attendance), 
            eval_attitude=COALESCE($20, eval_attitude), 
            eval_performance=COALESCE($21, eval_performance), 
            eval_reliability=COALESCE($22, eval_reliability),
            contract_type=COALESCE($25, contract_type),
            commission_paritaire=COALESCE($26, commission_paritaire),
            dimona_status=COALESCE($27, dimona_status),
            dimona_reference=COALESCE($28, dimona_reference)
        WHERE id=$23 AND tenant_id=$24
        RETURNING *
      `;
      const { contract_type, commission_paritaire, dimona_status, dimona_reference } = req.body;
      const values = [
        first_name, last_name, cnp, id_card_series || null, 
        finalBirthDate || null, address || null, phone || null, email || null, job_title || null, pin_code, avatarPath,
        location_id ? parseInt(location_id) : null, idCardPath,
        contract_start_date || null, work_schedule || null, contract_notes || null, salary || null,
        eval_punctuality ? parseInt(eval_punctuality) : null, 
        eval_attendance ? parseInt(eval_attendance) : null, 
        eval_attitude ? parseInt(eval_attitude) : null, 
        eval_performance ? parseInt(eval_performance) : null, 
        eval_reliability ? parseInt(eval_reliability) : null,
        req.params.empId, req.params.id,
        contract_type !== undefined ? (contract_type || 'CDI') : null,
        commission_paritaire !== undefined ? (commission_paritaire || null) : null,
        dimona_status !== undefined ? (dimona_status || null) : null,
        dimona_reference !== undefined ? (dimona_reference || null) : null
      ];
      const result = await client.query(query, values);
      const newEmp = result.rows[0];

      // Check for changes to log in history
      const changes = [];
      if (oldEmp.job_title !== newEmp.job_title) {
        changes.push({ type: 'MODIFICARE_FUNCTIE', old: oldEmp.job_title, new: newEmp.job_title });
      }
      if (oldEmp.location_id !== newEmp.location_id) {
        changes.push({ type: 'MUTARE_LOCATIE', old: oldEmp.location_id, new: newEmp.location_id });
      }
      if (oldEmp.work_schedule !== newEmp.work_schedule) {
        changes.push({ type: 'MODIFICARE_PROGRAM', old: oldEmp.work_schedule, new: newEmp.work_schedule });
      }
      if (oldEmp.salary !== newEmp.salary) {
        changes.push({ type: 'MODIFICARE_SALARIU', old: oldEmp.salary, new: newEmp.salary });
      }

      for (const change of changes) {
        await client.query(
          'INSERT INTO qrp_employee_history (employee_id, change_type, old_value, new_value) VALUES ($1, $2, $3, $4)',
          [newEmp.id, change.type, change.old ? String(change.old) : null, change.new ? String(change.new) : null]
        );
      }

      await client.query('COMMIT');
      res.json(newEmp);
    } catch (dbError) {
      await client.query('ROLLBACK');
      throw dbError;
    } finally {
      client.release();
    }
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ce numéro NISS / identifiant national est déjà enregistré pour ce site / cette entreprise.' });
    }
    console.error('Error updating employee:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l’employé' });
  }
});

// DELETE /api/tenants/:id/employees/:empId (Archivage)
router.delete('/:id/employees/:empId', async (req, res) => {
  try {
    await pool.query(
      'UPDATE qrp_employees SET is_archived = TRUE, archived_at = NOW() WHERE id = $1 AND tenant_id = $2',
      [req.params.empId, req.params.id]
    );

    await pool.query(
      'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
      [req.params.empId, 'ARHIVARE', 'Employé archivé.']
    );

    res.json({ success: true, message: 'Employé archivé avec succès.' });
  } catch (error) {
    console.error('Error archiving employee:', error);
    res.status(500).json({ error: 'Erreur lors de l’archivage de l’employé' });
  }
});

// POST /api/tenants/:id/employees/bulk-delete (Archivage groupé)
router.post('/:id/employees/bulk-delete', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Aucun employé sélectionné' });
    }
    await pool.query(
      'UPDATE qrp_employees SET is_archived = TRUE, archived_at = NOW() WHERE tenant_id = $1 AND id = ANY($2::int[])',
      [req.params.id, ids]
    );

    for (const empId of ids) {
      await pool.query(
        'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
        [empId, 'ARHIVARE', 'Employé archivé (action groupée).']
      );
    }

    res.json({ success: true, count: ids.length, message: `${ids.length} employé(s) archivé(s).` });
  } catch (error) {
    console.error('Error in bulk archive employees:', error);
    res.status(500).json({ error: 'Erreur lors de l’archivage groupé des employés' });
  }
});

// POST /api/tenants/:id/employees/:empId/restore (Restauration)
router.post('/:id/employees/:empId/restore', async (req, res) => {
  try {
    await pool.query(
      'UPDATE qrp_employees SET is_archived = FALSE, archived_at = NULL WHERE id = $1 AND tenant_id = $2',
      [req.params.empId, req.params.id]
    );

    await pool.query(
      'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
      [req.params.empId, 'RESTAURARE', 'Employé réactivé depuis les archives.']
    );

    res.json({ success: true, message: 'Employé réactivé avec succès.' });
  } catch (error) {
    console.error('Error restoring employee:', error);
    res.status(500).json({ error: 'Erreur lors de la restauration de l’employé' });
  }
});

// POST /api/tenants/:id/employees/bulk-restore
router.post('/:id/employees/bulk-restore', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Aucun employé sélectionné' });
    }
    await pool.query(
      'UPDATE qrp_employees SET is_archived = FALSE, archived_at = NULL WHERE tenant_id = $1 AND id = ANY($2::int[])',
      [req.params.id, ids]
    );

    for (const empId of ids) {
      await pool.query(
        'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
        [empId, 'RESTAURARE', 'Employé réactivé depuis les archives (action groupée).']
      );
    }

    res.json({ success: true, count: ids.length, message: `${ids.length} employé(s) réactivé(s).` });
  } catch (error) {
    console.error('Error in bulk restore employees:', error);
    res.status(500).json({ error: 'Erreur lors de la réactivation groupée des employés' });
  }
});

// POST /api/tenants/:id/employees/bulk-update
router.post('/:id/employees/bulk-update', async (req, res) => {
  try {
    const { ids, job_title, location_id, update_job_title, update_location } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Aucun employé sélectionné' });
    }

    const updates = [];
    const values = [req.params.id, ids];
    let valIdx = 3;

    if (update_job_title) {
      updates.push(`job_title = $${valIdx++}`);
      values.push(job_title || null);
    }
    if (update_location) {
      updates.push(`location_id = $${valIdx++}`);
      values.push(location_id ? parseInt(location_id, 10) : null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Aucun champ sélectionné pour la mise à jour' });
    }

    const query = `
      UPDATE qrp_employees 
      SET ${updates.join(', ')} 
      WHERE tenant_id = $1 AND id = ANY($2::int[])
    `;
    await pool.query(query, values);

    res.json({ success: true, count: ids.length });
  } catch (error) {
    console.error('Error in bulk update employees:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour groupée des employés' });
  }
});


// ================= LOCATIONS =================
router.get('/:id/locations', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM qrp_locations WHERE tenant_id = $1 ORDER BY id ASC', [req.params.id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des sites' });
  }
});

router.post('/:id/locations', async (req, res) => {
  try {
    const { name, address, latitude, longitude, radius, qr_mode } = req.body;
    const result = await pool.query(
      'INSERT INTO qrp_locations (tenant_id, name, address, latitude, longitude, radius, qr_mode) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [req.params.id, name, address, latitude || null, longitude || null, radius || 100, qr_mode || 'DYNAMIC']
    );
    await pool.query('UPDATE qrp_sites SET name = $1 WHERE tenant_id = $2', [name, req.params.id]).catch(() => {});
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating location:', error);
    res.status(500).json({ error: 'Erreur lors de la création du site' });
  }
});

router.put('/:id/locations/:locId', async (req, res) => {
  try {
    const { name, address, latitude, longitude, radius, qr_mode } = req.body;
    const result = await pool.query(
      'UPDATE qrp_locations SET name=$1, address=$2, latitude=$3, longitude=$4, radius=$5, qr_mode=$8 WHERE id=$6 AND tenant_id=$7 RETURNING *',
      [name, address, latitude || null, longitude || null, radius || 100, req.params.locId, req.params.id, qr_mode || 'DYNAMIC']
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Site introuvable' });
    await pool.query('UPDATE qrp_sites SET name = $1 WHERE tenant_id = $2', [name, req.params.id]).catch(() => {});
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du site' });
  }
});

router.delete('/:id/locations/:locId', async (req, res) => {
  try {
    await pool.query('DELETE FROM qrp_locations WHERE id=$1 AND tenant_id=$2', [req.params.locId, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting location:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du site' });
  }
});

// ================= KIOSKS =================
router.get('/:id/kiosks', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT k.*, l.name as location_name, l.qr_mode 
      FROM qrp_kiosks k 
      LEFT JOIN qrp_locations l ON k.location_id = l.id
      WHERE k.tenant_id = $1 
      ORDER BY k.created_at ASC
    `, [req.params.id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching kiosks:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des bornes Kiosk' });
  }
});

router.post('/:id/kiosks', async (req, res) => {
  try {
    const { name, location_id, kiosk_pin, kiosk_show_photo, kiosk_orientation, kiosk_timer_color, kiosk_bg_color, kiosk_logo_bg, kiosk_logo_size, kiosk_logo_position, kiosk_logo_x, kiosk_logo_y, kiosk_timer_bg_color, kiosk_title, kiosk_subtitle, kiosk_show_logo_bg, kiosk_show_timer_bg } = req.body;
    const result = await pool.query(
      'INSERT INTO qrp_kiosks (tenant_id, location_id, name, kiosk_pin, kiosk_show_photo, kiosk_orientation, kiosk_timer_color, kiosk_bg_color, kiosk_logo_bg, kiosk_logo_size, kiosk_logo_position, kiosk_logo_x, kiosk_logo_y, kiosk_timer_bg_color, kiosk_title, kiosk_subtitle, kiosk_show_logo_bg, kiosk_show_timer_bg) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) RETURNING *',
      [req.params.id, location_id, name, kiosk_pin || null, kiosk_show_photo !== undefined ? kiosk_show_photo : true, kiosk_orientation || 'horizontal', kiosk_timer_color || null, kiosk_bg_color || null, kiosk_logo_bg || null, kiosk_logo_size || 1, kiosk_logo_position || 'top-left', kiosk_logo_x || 5, kiosk_logo_y || 5, kiosk_timer_bg_color || null, kiosk_title || 'Pointage Digital', kiosk_subtitle || 'Ouvrez l’appareil photo de votre téléphone et scannez le QR code pour enregistrer votre arrivée ou départ.', kiosk_show_logo_bg !== undefined ? kiosk_show_logo_bg : true, kiosk_show_timer_bg !== undefined ? kiosk_show_timer_bg : true]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating kiosk:', error);
    res.status(500).json({ error: 'Erreur lors de la création du Kiosk' });
  }
});

router.put('/:id/kiosks/:kioskId', async (req, res) => {
  try {
    const { name, location_id, kiosk_pin, kiosk_show_photo, kiosk_orientation, kiosk_timer_color, kiosk_bg_color, kiosk_logo_bg, kiosk_logo_size, kiosk_logo_position, kiosk_logo_x, kiosk_logo_y, kiosk_timer_bg_color, kiosk_title, kiosk_subtitle, kiosk_show_logo_bg, kiosk_show_timer_bg } = req.body;
    const result = await pool.query(
      'UPDATE qrp_kiosks SET name=$1, location_id=$2, kiosk_pin=$3, kiosk_show_photo=$4, kiosk_orientation=$5, kiosk_timer_color=$6, kiosk_bg_color=$7, kiosk_logo_bg=$8, kiosk_logo_size=$9, kiosk_logo_position=$10, kiosk_timer_bg_color=$11, kiosk_title=$12, kiosk_subtitle=$13, kiosk_show_logo_bg=$14, kiosk_show_timer_bg=$15, kiosk_logo_x=$18, kiosk_logo_y=$19 WHERE id=$16 AND tenant_id=$17 RETURNING *',
      [name, location_id, kiosk_pin || null, kiosk_show_photo !== undefined ? kiosk_show_photo : true, kiosk_orientation || 'horizontal', kiosk_timer_color || null, kiosk_bg_color || null, kiosk_logo_bg || null, kiosk_logo_size || 1, kiosk_logo_position || 'top-left', kiosk_timer_bg_color || null, kiosk_title || 'Pointage Digital', kiosk_subtitle || 'Ouvrez l’appareil photo de votre téléphone et scannez le QR code pour enregistrer votre arrivée ou départ.', kiosk_show_logo_bg !== undefined ? kiosk_show_logo_bg : true, kiosk_show_timer_bg !== undefined ? kiosk_show_timer_bg : true, req.params.kioskId, req.params.id, kiosk_logo_x !== undefined ? kiosk_logo_x : 5, kiosk_logo_y !== undefined ? kiosk_logo_y : 5]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Kiosk introuvable' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating kiosk:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du Kiosk' });
  }
});

router.delete('/:id/kiosks/:kioskId', async (req, res) => {
  try {
    await pool.query('DELETE FROM qrp_kiosks WHERE id=$1 AND tenant_id=$2', [req.params.kioskId, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting kiosk:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du Kiosk' });
  }
});

router.post('/:id/kiosks/:kioskId/auth_kiosk', async (req, res) => {
  try {
    const { pin } = req.body;
    const result = await pool.query(
      'SELECT kiosk_pin, kiosk_orientation, location_id, kiosk_timer_color, kiosk_bg_color, kiosk_logo_bg, kiosk_logo_size, kiosk_logo_x, kiosk_logo_y, kiosk_timer_bg_color, kiosk_title, kiosk_subtitle, kiosk_show_logo_bg, kiosk_show_timer_bg FROM qrp_kiosks WHERE id=$1 AND tenant_id=$2',
      [req.params.kioskId, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Kiosk introuvable' });
    
    const dbPin = result.rows[0].kiosk_pin;
    const orientation = result.rows[0].kiosk_orientation || 'horizontal';
    const locationId = result.rows[0].location_id;
    const colors = {
      timer: result.rows[0].kiosk_timer_color,
      timer_bg: result.rows[0].kiosk_timer_bg_color,
      show_timer_bg: result.rows[0].kiosk_show_timer_bg,
      bg: result.rows[0].kiosk_bg_color,
      logo_bg: result.rows[0].kiosk_logo_bg,
      show_logo_bg: result.rows[0].kiosk_show_logo_bg,
      logo_size: result.rows[0].kiosk_logo_size,
      logo_x: result.rows[0].kiosk_logo_x,
      logo_y: result.rows[0].kiosk_logo_y
    };
    const content = {
      title: result.rows[0].kiosk_title || 'Pointage Digital',
      subtitle: result.rows[0].kiosk_subtitle || 'Ouvrez l’appareil photo de votre téléphone et scannez le QR code pour enregistrer votre arrivée ou départ.'
    };
    
    return res.json({ success: true, message: 'Autorisé', orientation, locationId, colors, content });
  } catch (error) {
    console.error('Error authenticating kiosk:', error);
    res.status(500).json({ error: 'Erreur lors de l’authentification' });
  }
});

// GET /api/tenants/:id/employees/:empId
router.get('/:id/employees/:empId', async (req, res) => {
  try {
    const query = `
      SELECT e.*, l.name as location_name 
      FROM qrp_employees e
      LEFT JOIN qrp_locations l ON e.location_id = l.id
      WHERE e.id = $1 AND e.tenant_id = $2
    `;
    const result = await pool.query(query, [req.params.empId, req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Employé introuvable' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ error: 'Erreur lors du chargement de l’employé' });
  }
});

// GET /api/tenants/:id/employees/:empId/history
router.get('/:id/employees/:empId/history', async (req, res) => {
  try {
    const query = `
      SELECT * FROM qrp_employee_history 
      WHERE employee_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [req.params.empId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ error: 'Erreur lors du chargement de l’historique' });
  }
});

// POST /api/tenants/:id/employees/:empId/avatar
router.post('/:id/employees/:empId/avatar', upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier sélectionné.' });
    const avatarPath = await uploadToSupabase(req.file, 'avatars');
    
    await pool.query('UPDATE qrp_employees SET avatar_path = $1 WHERE id = $2', [avatarPath, req.params.empId]);
    res.json({ success: true, avatar_path: avatarPath });
  } catch (err) {
    console.error('Erreur upload avatar:', err);
    res.status(500).json({ error: 'Erreur lors du téléversement de l’avatar' });
  }
});

// GET /api/tenants/:id/employees/:empId/documents
router.get('/:id/employees/:empId/documents', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM qrp_employee_documents WHERE employee_id = $1 ORDER BY uploaded_at DESC', [req.params.empId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors du chargement des documents' });
  }
});

// POST /api/tenants/:id/employees/:empId/documents
router.post('/:id/employees/:empId/documents', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Aucun document sélectionné.' });
    
    const filePath = await uploadToSupabase(req.file, 'documents');
    const fileName = req.body.file_name || req.file.originalname;
    
    const result = await pool.query(
      'INSERT INTO qrp_employee_documents (employee_id, file_name, file_path) VALUES ($1, $2, $3) RETURNING *',
      [req.params.empId, fileName, filePath]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors du téléversement du document' });
  }
});

// DELETE /api/tenants/:id/employees/:empId/documents/:docId
router.delete('/:id/employees/:empId/documents/:docId', async (req, res) => {
  try {
    await pool.query('DELETE FROM qrp_employee_documents WHERE id = $1 AND employee_id = $2', [req.params.docId, req.params.empId]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de la suppression du document' });
  }
});

// PUT /api/tenants/:id/status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ['ACTIVE', 'DEMO', 'SUSPENDED'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ error: 'Statut invalide. Valeurs autorisées : ACTIVE, DEMO, SUSPENDED' });
    }

    const check = await pool.query('SELECT id, name, subscription_status, demo_expires_at FROM qrp_tenants WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Entreprise introuvable.' });
    }

    const tenant = check.rows[0];
    const oldStatus = tenant.subscription_status;

    // Actualizăm statusul în baza de date
    const updateRes = await pool.query(
      `UPDATE qrp_tenants 
       SET subscription_status = $1 
       WHERE id = $2 
       RETURNING id, name, subdomain, subscription_status, demo_expires_at`,
      [status, id]
    );

    console.log(`[Admin] Tenant status updated for ID ${id} (${tenant.name}): ${oldStatus} -> ${status}`);

    res.json({
      success: true,
      message: `Le statut de l’entreprise ${tenant.name} a été mis à jour sur ${status}.`,
      tenant: updateRes.rows[0]
    });
  } catch (err) {
    console.error('Erreur mise à jour statut entreprise:', err);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut de l’entreprise.' });
  }
});

module.exports = router;

