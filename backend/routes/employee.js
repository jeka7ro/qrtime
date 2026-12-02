const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../db');
const { logLoginEvent } = require('../utils/loginLogger');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// POST /api/employee/login
router.post('/login', async (req, res) => {
  try {
    const { employee_code, pin_code } = req.body;
    const ip_address = (req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || req.ip || '').replace(/^::ffff:/, '');
    const user_agent = req.headers['user-agent'] || null;
    
    if (!employee_code || !pin_code) {
      return res.status(400).json({ error: 'Le code employé et le code PIN sont obligatoires.' });
    }

    const result = await db.query(
      `SELECT e.id, e.tenant_id, e.first_name, e.last_name, e.avatar_path, e.job_title, e.is_archived, e.email, 
              t.theme_color as tenant_culoare, t.logo_url as tenant_logo, t.favicon_url as tenant_favicon, t.name as tenant_nume,
              t.allow_employee_portal, t.subscription_status, t.demo_expires_at
       FROM qrp_employees e
       JOIN qrp_tenants t ON e.tenant_id = t.id
       WHERE e.employee_code = $1 AND e.pin_code = $2`,
      [employee_code, pin_code]
    );

    if (result.rows.length === 0) {
      await logLoginEvent({
        email: employee_code,
        login_type: 'EMPLOYEE',
        ip_address,
        user_agent,
        status: 'FAILED',
        failure_reason: 'Code employé ou PIN incorrect'
      });
      return res.status(401).json({ error: 'Code employé ou PIN incorrect.' });
    }

    const emp = result.rows[0];

    // Vérification de la suspension du tenant ou de l'expiration de la démo
    if (emp.subscription_status === 'SUSPENDED') {
      await logLoginEvent({
        tenant_id: emp.tenant_id,
        tenant_name: emp.tenant_nume,
        user_id: emp.id,
        email: emp.email || employee_code,
        user_name: `${emp.first_name} ${emp.last_name}`,
        role: 'EMPLOYEE',
        login_type: 'EMPLOYEE',
        ip_address,
        user_agent,
        status: 'BLOCKED',
        failure_reason: 'Entreprise suspendue par l’administrateur'
      });
      return res.status(403).json({ 
        error: 'L’accès pour cette entreprise est temporairement suspendu.' 
      });
    }

    if (emp.subscription_status === 'DEMO' && emp.demo_expires_at && new Date(emp.demo_expires_at) < new Date()) {
      await logLoginEvent({
        tenant_id: emp.tenant_id,
        tenant_name: emp.tenant_nume,
        user_id: emp.id,
        email: emp.email || employee_code,
        user_name: `${emp.first_name} ${emp.last_name}`,
        role: 'EMPLOYEE',
        login_type: 'EMPLOYEE',
        ip_address,
        user_agent,
        status: 'BLOCKED',
        failure_reason: 'Période d’essai expirée'
      });
      return res.status(403).json({ 
        error: 'La période d’essai gratuit (démo) de cette entreprise a expiré.' 
      });
    }

    // Vérification de l'accès au portail employé
    if (emp.allow_employee_portal === false) {
      await logLoginEvent({
        tenant_id: emp.tenant_id,
        tenant_name: emp.tenant_nume,
        user_id: emp.id,
        email: emp.email || employee_code,
        user_name: `${emp.first_name} ${emp.last_name}`,
        role: 'EMPLOYEE',
        login_type: 'EMPLOYEE',
        ip_address,
        user_agent,
        status: 'BLOCKED',
        failure_reason: 'Portail employé désactivé par l’entreprise'
      });
      return res.status(403).json({ 
        error: 'L’accès au portail employé a été désactivé par votre administrateur. Vous pouvez uniquement pointer sur la borne Kiosk.' 
      });
    }

    if (emp.is_archived) {
      await logLoginEvent({
        tenant_id: emp.tenant_id,
        tenant_name: emp.tenant_nume,
        user_id: emp.id,
        email: emp.email || employee_code,
        user_name: `${emp.first_name} ${emp.last_name}`,
        role: 'EMPLOYEE',
        login_type: 'EMPLOYEE',
        ip_address,
        user_agent,
        status: 'BLOCKED',
        failure_reason: 'Compte employé archivé'
      });
      return res.status(403).json({ error: 'Ce compte employé a été archivé. Contactez l’administrateur de votre entreprise.' });
    }

    // Journal de connexion réussie
    await logLoginEvent({
      tenant_id: emp.tenant_id,
      tenant_name: emp.tenant_nume,
      user_id: emp.id,
      email: emp.email || employee_code,
      user_name: `${emp.first_name} ${emp.last_name}`,
      role: 'EMPLOYEE',
      login_type: 'EMPLOYEE',
      ip_address,
      user_agent,
      status: 'SUCCESS'
    });
    
    const token = jwt.sign(
      { 
        employee_id: emp.id, 
        tenant_id: emp.tenant_id,
        role: 'EMPLOYEE'
      }, 
      JWT_SECRET, 
      { expiresIn: '180d' }
    );

    // Notification Admin Dashboard en temps réel
    try {
      const scanRouter = require('./scan');
      scanRouter.notifyAdmin(emp.tenant_id, {
        type: 'LOGIN',
        timestamp: new Date().toISOString(),
        employee: {
          first_name: emp.first_name,
          last_name: emp.last_name,
          avatar_path: emp.avatar_path,
          job_title: emp.job_title || 'Employé'
        }
      });
    } catch (e) {
      console.error('Error notifying admin on employee login:', e);
    }

    res.json({
      token,
      employee: {
        id: emp.id,
        tenant_id: emp.tenant_id,
        employee_code: employee_code,
        first_name: emp.first_name,
        last_name: emp.last_name,
        avatar_path: emp.avatar_path,
        job_title: emp.job_title,
        tenant_culoare: emp.tenant_culoare,
        tenant_logo: emp.tenant_logo,
        tenant_favicon: emp.tenant_favicon,
        tenant_nume: emp.tenant_nume
      }
    });

  } catch (error) {
    console.error('Error in employee login:', error);
    res.status(500).json({ error: 'Erreur serveur lors de l’authentification.' });
  }
});

// Middleware de protection des routes employé
const employeeAuthMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Jeton manquant' });
  
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'EMPLOYEE') {
      return res.status(403).json({ error: 'Accès interdit' });
    }
    req.user = decoded; // { employee_id, tenant_id, role }
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Jeton invalide' });
  }
};

// POST /api/employee/logout
router.post('/logout', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id, tenant_id } = req.user;
    const empRes = await db.query(
      'SELECT first_name, last_name, avatar_path, job_title FROM qrp_employees WHERE id = $1',
      [employee_id]
    );
    if (empRes.rows.length > 0) {
      const emp = empRes.rows[0];
      const scanRouter = require('./scan');
      scanRouter.notifyAdmin(tenant_id, {
        type: 'LOGOUT',
        timestamp: new Date().toISOString(),
        employee: {
          first_name: emp.first_name,
          last_name: emp.last_name,
          avatar_path: emp.avatar_path,
          job_title: emp.job_title || 'Employé'
        }
      });
    }
  } catch (e) {
    console.error('Error notifying admin on employee logout:', e);
  }
  res.json({ success: true });
});

// GET /api/employee/dashboard
router.get('/dashboard', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id } = req.user;
    const result = await db.query(
      `SELECT e.id, e.tenant_id, e.first_name, e.last_name, e.avatar_path, e.job_title, 
              e.employee_code, e.phone, e.email, e.cnp, e.address,
              e.contract_start_date, e.birth_date,
              t.theme_color as tenant_culoare, t.logo_url as tenant_logo, t.favicon_url as tenant_favicon, t.name as tenant_nume
       FROM qrp_employees e 
       JOIN qrp_tenants t ON e.tenant_id = t.id 
       WHERE e.id = $1`,
      [employee_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Employé introuvable' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching employee dashboard:', error);
    res.status(500).json({ error: 'Erreur lors du chargement du profil employé' });
  }
});

// GET /api/employee/shifts
router.get('/shifts', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id } = req.user;
    const { start_date, end_date } = req.query;
    
    let query = `
      SELECT s.id, s.date, s.start_time, s.end_time, s.shift_type, s.notes, s.seen_at,
             loc.name as location_name
      FROM qrp_shifts s
      LEFT JOIN qrp_employees e ON e.id = s.employee_id
      LEFT JOIN qrp_locations loc ON loc.id = e.location_id
      WHERE s.employee_id = $1
    `;
    const params = [employee_id];
    
    if (start_date && end_date) {
      query += ` AND s.date::date >= $2 AND s.date::date <= $3`;
      params.push(start_date, end_date);
    }
    
    query += ` ORDER BY s.date ASC, s.start_time ASC`;
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching employee shifts:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des horaires' });
  }
});

// GET /api/employee/worked-days
router.get('/worked-days', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id } = req.user;
    const { start_date, end_date } = req.query;
    
    let query = `
      SELECT DISTINCT to_char(created_at AT TIME ZONE 'Europe/Brussels', 'YYYY-MM-DD') as date_str
      FROM qrp_timesheets
      WHERE employee_id = $1 AND action_type = 'IN'
    `;
    const params = [employee_id];
    
    if (start_date && end_date) {
      query += ` AND (created_at AT TIME ZONE 'Europe/Brussels')::date >= $2 AND (created_at AT TIME ZONE 'Europe/Brussels')::date <= $3`;
      params.push(start_date, end_date);
    }
    
    query += ` ORDER BY date_str ASC`;
    
    const result = await db.query(query, params);
    res.json(result.rows.map(r => r.date_str));
  } catch (error) {
    console.error('Error fetching employee worked days:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des pointages' });
  }
});

// PUT /api/employee/shifts/:shiftId/seen
router.put('/shifts/:shiftId/seen', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id } = req.user;
    const { shiftId } = req.params;
    
    const result = await db.query(
      `UPDATE qrp_shifts SET seen_at = NOW() WHERE id = $1 AND employee_id = $2 AND seen_at IS NULL RETURNING id, seen_at`,
      [shiftId, employee_id]
    );
    
    if (result.rows.length === 0) {
      return res.json({ already_seen: true });
    }
    
    res.json({ seen_at: result.rows[0].seen_at });
  } catch (error) {
    console.error('Error marking shift as seen:', error);
    res.status(500).json({ error: 'Erreur lors de la validation de lecture du shift' });
  }
});

// POST /api/employee/shift-change-request
router.post('/shift-change-request', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id, tenant_id } = req.user;
    const { shift_id, reason, new_date } = req.body;
    
    if (!shift_id || (!reason && !new_date)) {
      return res.status(400).json({ error: 'L’identifiant du shift et le motif/date sont obligatoires.' });
    }

    const shiftCheck = await db.query('SELECT id, date, start_time, end_time FROM qrp_shifts WHERE id = $1 AND employee_id = $2', [shift_id, employee_id]);
    if (shiftCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Shift introuvable.' });
    }

    const shift = shiftCheck.rows[0];
    const targetDate = new_date || shift.date;
    
    let formattedReason = `Changement de shift ${shift.start_time.slice(0,5)}-${shift.end_time.slice(0,5)}`;
    if (new_date && new Date(new_date).toDateString() !== new Date(shift.date).toDateString()) {
      formattedReason += ` -> Déplacé au ${new_date}`;
    }
    if (reason) {
      formattedReason += `: ${reason}`;
    }
    
    const result = await db.query(
      `INSERT INTO qrp_leaves (tenant_id, employee_id, start_date, end_date, leave_type, reason, status)
       VALUES ($1, $2, $3, $4, 'SHIFT_CHANGE', $5, 'PENDING')
       RETURNING *`,
      [tenant_id, employee_id, shift.date, targetDate, formattedReason]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating shift change request:', error);
    res.status(500).json({ error: 'Erreur lors de l’envoi de la demande' });
  }
});

// GET /api/employee/leaves
router.get('/leaves', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id } = req.user;
    const result = await db.query(
      `SELECT id, start_date, end_date, leave_type, status, reason, created_at
       FROM qrp_leaves
       WHERE employee_id = $1
       ORDER BY created_at DESC`,
      [employee_id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching employee leaves:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des demandes' });
  }
});

// POST /api/employee/leaves
router.post('/leaves', employeeAuthMiddleware, async (req, res) => {
  try {
    const { employee_id, tenant_id } = req.user;
    const { start_date, end_date, leave_type, reason } = req.body;
    
    if (!start_date || !leave_type) {
      return res.status(400).json({ error: 'La date et le type de congé sont obligatoires.' });
    }
    
    const result = await db.query(
      `INSERT INTO qrp_leaves (tenant_id, employee_id, start_date, end_date, leave_type, reason, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'PENDING')
       RETURNING *`,
      [tenant_id, employee_id, start_date, end_date || start_date, leave_type, reason || null]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating leave request:', error);
    res.status(500).json({ error: 'Erreur lors de l’envoi de la demande' });
  }
});

module.exports = router;
