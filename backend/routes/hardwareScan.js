const express = require('express');
const router = express.Router({ mergeParams: true });
const pool = require('../db');
const scanRouter = require('./scan');

// POST /api/tenants/:id/hardware-scan
router.post('/', async (req, res) => {
  const { id: tenantId } = req.params;
  const { payload, kiosk_id } = req.body;

  try {
    let qrTenantId = null;
    let employeeId = null;

    if (payload && typeof payload === 'string' && payload.startsWith('QRP-EMP-')) {
      const parts = payload.split('-');
      if (parts.length === 4) {
        qrTenantId = parseInt(parts[2], 10);
        employeeId = parseInt(parts[3], 10);
      }
    } else if (payload && typeof payload === 'string' && payload.startsWith('{')) {
      try {
        const parsed = JSON.parse(payload);
        qrTenantId = parseInt(parsed.t || parsed.tenant_id, 10);
        employeeId = parseInt(parsed.employee_id || parsed.id, 10);
      } catch (e) {}
    }

    if (!qrTenantId || !employeeId) {
      return res.status(400).json({ error: 'Code QR invalide ou non reconnu.' });
    }

    if (qrTenantId !== parseInt(tenantId, 10)) {
      return res.status(403).json({ error: 'Ce code QR n’appartient pas à cette entreprise.' });
    }

    // Recherche de l'employé
    const empResult = await pool.query(
      'SELECT id, first_name, last_name, avatar_path, job_title, birth_date, is_archived FROM qrp_employees WHERE id = $1 AND tenant_id = $2',
      [employeeId, tenantId]
    );

    if (empResult.rows.length === 0) {
      return res.status(404).json({ error: 'Employé introuvable.' });
    }
    const employee = empResult.rows[0];

    if (employee.is_archived) {
      return res.status(403).json({ error: 'Le compte de cet employé est archivé et ne peut pas effectuer de pointage.' });
    }

    // Anniversaire de l'employé
    let isBirthday = false;
    if (employee.birth_date) {
      const bDate = new Date(employee.birth_date);
      const now = new Date();
      if ((bDate.getUTCMonth() === now.getUTCMonth() && bDate.getUTCDate() === now.getUTCDate()) ||
          (bDate.getMonth() === now.getMonth() && bDate.getDate() === now.getDate())) {
        isBirthday = true;
      }
    }

    // Résolution location_id depuis le kiosk
    let location_id = null;
    let showPhoto = true;
    if (kiosk_id) {
      const kioskRes = await pool.query('SELECT location_id, kiosk_show_photo FROM qrp_kiosks WHERE id = $1', [kiosk_id]);
      if (kioskRes.rows.length > 0) {
        location_id = kioskRes.rows[0].location_id;
        showPhoto = kioskRes.rows[0].kiosk_show_photo !== false;
      }
    }

    // Dernier pointage + cooldown anti-double-scan
    const lastScanRes = await pool.query(
      `SELECT action_type, created_at
       FROM qrp_timesheets 
       WHERE employee_id = $1
       ORDER BY created_at DESC LIMIT 1`,
      [employeeId]
    );

    if (lastScanRes.rows.length > 0) {
      const lastScanTime = new Date(lastScanRes.rows[0].created_at);
      const secondsSinceLastScan = (Date.now() - lastScanTime.getTime()) / 1000;
      if (secondsSinceLastScan < 60) {
        const lastAction = lastScanRes.rows[0].action_type;
        const wasEntry = lastAction === 'IN' || lastAction === 'INTRARE';
        const duplicatePayload = {
          success: true,
          duplicate: true,
          action: lastAction,
          type: lastAction,
          timestamp: lastScanRes.rows[0].created_at,
          message: wasEntry 
            ? `Vous êtes déjà pointé à l’ENTRÉE. Veuillez patienter ${Math.ceil(60 - secondsSinceLastScan)} secondes.`
            : `Vous êtes déjà pointé à la SORTIE. Veuillez patienter ${Math.ceil(60 - secondsSinceLastScan)} secondes.`,
          employee: {
            first_name: employee.first_name,
            last_name: employee.last_name,
            avatar_path: showPhoto ? employee.avatar_path : null,
            is_birthday: isBirthday
          }
        };
        if (typeof scanRouter.notifyAdmin === 'function') scanRouter.notifyAdmin(tenantId, duplicatePayload);
        return res.json(duplicatePayload);
      }
    }

    let nextAction = 'IN';
    if (lastScanRes.rows.length > 0) {
      const lastAction = lastScanRes.rows[0].action_type;
      const lastScanTime = new Date(lastScanRes.rows[0].created_at);
      const secondsSinceLastScan = (Date.now() - lastScanTime.getTime()) / 1000;
      if ((lastAction === 'IN' || lastAction === 'INTRARE') && secondsSinceLastScan <= (14 * 3600)) {
        nextAction = 'OUT';
      } else {
        nextAction = 'IN';
      }
    }

    const insertRes = await pool.query(
      'INSERT INTO qrp_timesheets (tenant_id, employee_id, action_type, site_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [tenantId, employeeId, nextAction, location_id]
    );

    await pool.query(
      'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
      [employeeId, 'pontaj', `Pointage ${nextAction === 'IN' ? 'ENTRÉE' : 'SORTIE'} via lecteur QR matériel. Kiosk ID: ${kiosk_id}`]
    );

    const successPayload = {
      success: true,
      action: nextAction,
      type: nextAction,
      timestamp: insertRes.rows[0].created_at,
      employee: {
        first_name: employee.first_name,
        last_name: employee.last_name,
        avatar_path: showPhoto ? employee.avatar_path : null,
        job_title: employee.job_title || 'Employé',
        is_birthday: isBirthday
      }
    };
    if (typeof scanRouter.notifyAdmin === 'function') scanRouter.notifyAdmin(tenantId, successPayload);
    res.json(successPayload);

  } catch (err) {
    console.error('Erreur hardware scan:', err);
    res.status(500).json({ error: 'Erreur interne du serveur.' });
  }
});



// POST /api/tenants/:id/hardware-scan/history
router.post('/history', async (req, res) => {
  const { id: tenantId } = req.params;
  const { kiosk_id, pin_code } = req.body;

  try {
    if (!kiosk_id) {
      return res.status(400).json({ error: 'Identifiant Kiosk manquant.' });
    }

    const kioskRes = await pool.query('SELECT kiosk_pin, location_id FROM qrp_kiosks WHERE id = $1 AND tenant_id = $2', [kiosk_id, tenantId]);
    if (kioskRes.rows.length === 0) {
      return res.status(404).json({ error: 'Kiosk invalide.' });
    }

    const kiosk = kioskRes.rows[0];

    if (!pin_code || typeof pin_code !== 'string' || pin_code.trim().length !== 4) {
      return res.status(403).json({ error: 'Veuillez saisir un code PIN à 4 chiffres.' });
    }

    const cleanPin = pin_code.trim();
    const kioskPin = kiosk.kiosk_pin ? kiosk.kiosk_pin.trim() : null;
    const isMatch = kioskPin ? (cleanPin === kioskPin) : (cleanPin === '1234');

    if (!isMatch) {
      return res.status(403).json({ error: 'Code PIN incorrect.' });
    }

    let query = `
      SELECT t.id, t.action_type, t.created_at, e.first_name, e.last_name, e.avatar_path
      FROM qrp_timesheets t
      JOIN qrp_employees e ON t.employee_id = e.id
      WHERE t.tenant_id = $1 AND DATE(t.created_at) = CURRENT_DATE
    `;
    let params = [tenantId];

    if (kiosk.location_id) {
      query += ` AND t.site_id = $2`;
      params.push(kiosk.location_id);
    }

    query += ` ORDER BY t.created_at DESC`;

    const historyRes = await pool.query(query, params);

    res.json(historyRes.rows);

  } catch (err) {
    console.error('Erreur history scan:', err);
    res.status(500).json({ error: 'Erreur interne du serveur.' });
  }
});
module.exports = router;
