const express = require('express');
const router = express.Router();
const pool = require('../db');

// Global object to store active SSE connections per location
// Format: { [locationId]: [res1, res2, ...] }
const sseClients = {};
const adminSseClients = {};

// In-memory cache for fast lookup of consumed One-Time QR Tokens (backed by qrp_used_qr_tokens in DB)
const usedQRTokens = new Map();

// Periodic cleanup of expired tokens (every 5 minutes, clears tokens older than 10 minutes)
const tokenCleanupTimer = setInterval(async () => {
  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  for (const [key, timestamp] of usedQRTokens.entries()) {
    if (timestamp < tenMinutesAgo) {
      usedQRTokens.delete(key);
    }
  }
  try {
    await pool.query("DELETE FROM qrp_used_qr_tokens WHERE used_at < NOW() - INTERVAL '10 minutes'");
  } catch (err) {
    // Silent catch
  }
}, 5 * 60 * 1000);
if (typeof tokenCleanupTimer.unref === 'function') tokenCleanupTimer.unref();

async function isQrTokenConsumed(tokenKey) {
  if (usedQRTokens.has(tokenKey)) return true;
  try {
    const res = await pool.query('SELECT 1 FROM qrp_used_qr_tokens WHERE token_key = $1', [tokenKey]);
    if (res.rows.length > 0) {
      usedQRTokens.set(tokenKey, Date.now());
      return true;
    }
  } catch (err) {
    console.warn('[QR Security] Error checking consumed token in DB:', err.message);
  }
  return false;
}

async function markQrTokenConsumed(tokenKey) {
  usedQRTokens.set(tokenKey, Date.now());
  try {
    await pool.query('INSERT INTO qrp_used_qr_tokens (token_key) VALUES ($1) ON CONFLICT DO NOTHING', [tokenKey]);
  } catch (err) {
    console.warn('[QR Security] Error storing consumed token in DB:', err.message);
  }
}


// SSE Endpoint for Admin Dashboard
router.get('/admin-stream/:tenantId', (req, res) => {
  const tenantId = String(req.params.tenantId);
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  res.write(`data: {"status": "connected"}\n\n`);

  if (!adminSseClients[tenantId]) {
    adminSseClients[tenantId] = [];
  }
  adminSseClients[tenantId].push(res);

  const heartbeatInterval = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch (e) {
      clearInterval(heartbeatInterval);
    }
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeatInterval);
    if (adminSseClients[tenantId]) {
      adminSseClients[tenantId] = adminSseClients[tenantId].filter(client => client !== res);
    }
  });
});

// SSE Endpoint for Kiosk Displays
router.get('/stream/:kioskId', (req, res) => {
  const { kioskId } = req.params;
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  // Send initial connection heartbeat
  res.write(`data: {"status": "connected"}\n\n`);

  if (!sseClients[kioskId]) {
    sseClients[kioskId] = [];
  }
  sseClients[kioskId].push(res);

  // Periodic keepalive to prevent proxy/browser timeouts
  const heartbeatInterval = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch (e) {
      clearInterval(heartbeatInterval);
    }
  }, 20000);

  // Remove client when connection closes
  req.on('close', () => {
    clearInterval(heartbeatInterval);
    if (sseClients[kioskId]) {
      sseClients[kioskId] = sseClients[kioskId].filter(client => client !== res);
    }
  });
});

// Helper pentru jurnalizarea tuturor încercărilor de scanare și pontaj (separate pe tenanți)
async function logScanEvent({
  tenant_id,
  tenant_name,
  kiosk_id,
  location_id,
  location_name,
  employee_id,
  employee_code,
  employee_name,
  action_type,
  status,
  failure_reason,
  req,
  metadata
}) {
  try {
    const ip_address = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress || null;
    const user_agent = req?.headers['user-agent'] || null;

    let resolvedTenantName = tenant_name;
    if (!resolvedTenantName && tenant_id) {
      const tRes = await pool.query('SELECT name FROM qrp_tenants WHERE id = $1', [tenant_id]);
      resolvedTenantName = tRes.rows[0]?.name || null;
    }

    let resolvedLocationId = location_id || null;
    let resolvedLocationName = location_name || null;

    if (kiosk_id && (!resolvedLocationId || !resolvedLocationName || resolvedLocationName === '1')) {
      try {
        const kRes = await pool.query(
          `SELECT k.location_id, l.name as loc_name 
           FROM qrp_kiosks k 
           LEFT JOIN qrp_locations l ON k.location_id = l.id 
           WHERE k.id = $1`,
          [kiosk_id]
        );
        if (kRes.rows.length > 0) {
          if (!resolvedLocationId) resolvedLocationId = kRes.rows[0].location_id;
          if (!resolvedLocationName || resolvedLocationName === '1') {
            resolvedLocationName = (kRes.rows[0].loc_name && kRes.rows[0].loc_name !== '1') ? kRes.rows[0].loc_name : 'Sediul Central';
          }
        }
      } catch (kErr) {
        console.warn('Eroare rezolvare locatie kiosk:', kErr.message);
      }
    }

    await pool.query(
      `INSERT INTO qrp_scan_logs 
        (tenant_id, tenant_name, kiosk_id, location_id, location_name, employee_id, employee_code, employee_name, action_type, status, failure_reason, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        tenant_id || null,
        resolvedTenantName,
        kiosk_id || null,
        resolvedLocationId,
        resolvedLocationName,
        employee_id || null,
        employee_code || null,
        employee_name || null,
        action_type || null,
        status,
        failure_reason || null,
        ip_address,
        user_agent,
        metadata ? JSON.stringify(metadata) : null
      ]
    );
  } catch (err) {
    console.error('Eroare logScanEvent:', err.message);
  }
}

// Explica motivul exact al esecului la autentificare: cod inexistent sau PIN gresit.
// Daca codul introdus difera doar prin zerouri (ex. UND0052 vs UND052), sugereaza varianta existenta.
async function describeLoginFailure(employee_code, tenant_id) {
  try {
    return await describeLoginFailureInner(employee_code, tenant_id);
  } catch (err) {
    console.error('Eroare describeLoginFailure:', err.message);
    return { error: 'Cod angajat sau PIN incorect.', reason: 'Cod angajat sau PIN incorect' };
  }
}

async function describeLoginFailureInner(employee_code, tenant_id) {
  const code = String(employee_code || '').trim().slice(0, 30);
  const exists = await pool.query(
    'SELECT 1 FROM qrp_employees WHERE employee_code = $1 AND tenant_id = $2 LIMIT 1',
    [code, tenant_id]
  );
  if (exists.rows.length > 0) {
    return { error: 'PIN incorect.', reason: 'PIN incorect' };
  }
  let hint = '';
  const m = code.match(/^([A-Za-z]+)0*(\d+)$/);
  if (m) {
    const prefix = m[1].toUpperCase();
    const candidates = [2, 3, 4, 5].map(w => prefix + m[2].padStart(w, '0')).filter(c => c !== code);
    const found = await pool.query(
      'SELECT employee_code FROM qrp_employees WHERE employee_code = ANY($1) AND tenant_id = $2 LIMIT 1',
      [candidates, tenant_id]
    );
    if (found.rows.length > 0) {
      hint = ` Vouliez-vous dire ${found.rows[0].employee_code} ?`;
    }
  }
  return {
    error: `Le code ${code} n’existe pas.${hint || ' Vérifiez le code saisi.'}`,
    reason: 'Code employé inexistant'
  };
}

// Vérification du statut avant le pointage
router.post('/status', async (req, res) => {
  const { employee_code, pin_code, tenant_id, kiosk_id, ts, otp } = req.body;

  if (ts) {
    const nowSec = Math.floor(Date.now() / 1000);
    const parsedTs = parseInt(ts, 10);
    if (!isNaN(parsedTs) && (nowSec - parsedTs > 75 || parsedTs - nowSec > 45)) {
      return res.status(400).json({ error: 'Le QR code a expiré. Veuillez scanner le code affiché actuellement sur l’écran.' });
    }
  }

  const tokenKey = (otp && typeof otp === 'string' && otp.trim()) ? `${tenant_id}_${kiosk_id || 'loc'}_${otp.trim()}` : null;
  if (tokenKey) {
    const alreadyUsed = await isQrTokenConsumed(tokenKey);
    if (alreadyUsed) {
      return res.status(400).json({ error: 'Ce QR code a déjà été utilisé. Veuillez scanner le nouveau code affiché sur l’écran.' });
    }
  }

  try {
    if (tenant_id) {
      const tenantCheck = await pool.query(
        'SELECT id, name, subscription_status, demo_expires_at FROM qrp_tenants WHERE id = $1',
        [tenant_id]
      );
      if (tenantCheck.rows.length > 0) {
        const t = tenantCheck.rows[0];
        if (t.subscription_status === 'SUSPENDED') {
          return res.status(403).json({ 
            error: 'L’accès pour cette entreprise est temporairement suspendu. Le pointage est désactivé.' 
          });
        }
        if (t.subscription_status === 'DEMO' && t.demo_expires_at && new Date(t.demo_expires_at) < new Date()) {
          return res.status(403).json({ 
            error: 'La période d’essai gratuit (démo) a expiré pour cette entreprise. Veuillez contacter la direction.' 
          });
        }
      }
    }

    const empResult = await pool.query(
      'SELECT id, first_name, last_name, avatar_path, is_archived FROM qrp_employees WHERE employee_code = $1 AND pin_code = $2 AND tenant_id = $3',
      [employee_code, pin_code, tenant_id]
    );

    if (empResult.rows.length === 0) {
      const failure = await describeLoginFailure(employee_code, tenant_id);
      await logScanEvent({
        tenant_id,
        kiosk_id,
        employee_code,
        action_type: 'STATUS_CHECK',
        status: 'FAILED',
        failure_reason: `${failure.reason} lors de la vérification`,
        req
      });
      return res.status(404).json({ error: failure.error });
    }

    const employee = empResult.rows[0];

    if (employee.is_archived) {
      await logScanEvent({
        tenant_id,
        kiosk_id,
        employee_id: employee.id,
        employee_code,
        employee_name: `${employee.first_name} ${employee.last_name}`,
        action_type: 'STATUS_CHECK',
        status: 'REJECTED',
        failure_reason: 'Le compte de cet employé a été archivé',
        req
      });
      return res.status(403).json({ error: 'Le compte de cet employé a été archivé et ne peut pas effectuer de pointage.' });
    }

    // Autentificare reusita: se jurnalizeaza ca sa se vada ca angajatul a intrat in aplicatie
    await logScanEvent({
      tenant_id,
      kiosk_id,
      employee_id: employee.id,
      employee_code,
      employee_name: `${employee.first_name} ${employee.last_name}`,
      action_type: 'LOGIN',
      status: 'SUCCESS',
      req
    });
    const lastEntryRes = await pool.query(
      'SELECT action_type FROM qrp_timesheets WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 1',
      [employee.id]
    );

    let lastAction = 'OUT';
    if (lastEntryRes.rows.length > 0) {
      lastAction = lastEntryRes.rows[0].action_type;
      const lastCreated = new Date(lastEntryRes.rows[0].created_at);
      const diffHours = (Date.now() - lastCreated.getTime()) / (1000 * 3600);
      // Daca a uitat sa ponteze IESIRE si au trecut >14 ore, tratam ca OUT pentru a-i permite INTRARE in noua tura
      if (lastAction === 'IN' && diffHours > 14) {
        lastAction = 'OUT';
      }
    }
    
    // Obține setarea kiosk_show_photo și denumirea locației
    let showPhoto = true;
    let location_name = null;
    if (kiosk_id) {
      const kioskRes = await pool.query(
        `SELECT k.location_id, k.kiosk_show_photo, l.name as location_name 
         FROM qrp_kiosks k 
         LEFT JOIN qrp_locations l ON k.location_id = l.id 
         WHERE k.id = $1`,
        [kiosk_id]
      );
      if (kioskRes.rows.length > 0) {
        showPhoto = kioskRes.rows[0].kiosk_show_photo;
        location_name = kioskRes.rows[0].location_name;
      }
    }

    // Obține setările tenant-ului (țară și pauze)
    const tenantRes = await pool.query(
      `SELECT country_code, allow_breaks FROM qrp_tenants WHERE id = $1`,
      [tenant_id]
    );
    const allowBreaks = tenantRes.rows[0]?.allow_breaks || tenantRes.rows[0]?.country_code === 'BE';

    res.json({ 
      employee: {
        first_name: employee.first_name,
        last_name: employee.last_name,
        avatar_path: employee.avatar_path
      },
      lastAction,
      showPhoto,
      location_name,
      allowBreaks: !!allowBreaks,
      country_code: tenantRes.rows[0]?.country_code || 'BE'
    });
  } catch (error) {
    console.error('Error checking status:', error);
    res.status(500).json({ error: 'Erreur lors de la vérification du statut' });
  }
});

// Enregistrement du pointage
router.post('/', async (req, res) => {
  const { employee_code, pin_code, tenant_id, kiosk_id, type, ts, otp } = req.body;

  // 1. Validation expiration du QR code dynamique
  if (ts) {
    const nowSec = Math.floor(Date.now() / 1000);
    const parsedTs = parseInt(ts, 10);
    if (!isNaN(parsedTs) && (nowSec - parsedTs > 75 || parsedTs - nowSec > 45)) {
      await logScanEvent({
        tenant_id,
        kiosk_id,
        employee_code,
        action_type: type,
        status: 'REJECTED',
        failure_reason: 'QR code expiré (> 75 secondes)',
        req
      });
      return res.status(400).json({ error: 'Le QR code a expiré. Veuillez scanner le code affiché actuellement sur l’écran.' });
    }
  }

  // 2. Validation jeton à usage unique (OTP)
  const tokenKey = (otp && typeof otp === 'string' && otp.trim()) ? `${tenant_id}_${kiosk_id || 'loc'}_${otp.trim()}` : null;
  if (tokenKey) {
    const alreadyUsed = await isQrTokenConsumed(tokenKey);
    if (alreadyUsed) {
      await logScanEvent({
        tenant_id,
        kiosk_id,
        employee_code,
        action_type: type,
        status: 'REJECTED',
        failure_reason: 'QR code déjà utilisé',
        req
      });
      return res.status(400).json({ 
        error: 'Ce QR code a déjà été utilisé. Veuillez scanner le nouveau code affiché sur l’écran.' 
      });
    }
  }

  try {
    // 0. Statut de l'entreprise
    if (tenant_id) {
      const tenantCheck = await pool.query(
        'SELECT id, name, subscription_status, demo_expires_at FROM qrp_tenants WHERE id = $1',
        [tenant_id]
      );
      if (tenantCheck.rows.length > 0) {
        const t = tenantCheck.rows[0];
        if (t.subscription_status === 'SUSPENDED') {
          await logScanEvent({
            tenant_id,
            kiosk_id,
            employee_code,
            action_type: type,
            status: 'BLOCKED',
            failure_reason: 'Accès entreprise suspendu par l’administrateur',
            req
          });
          return res.status(403).json({ 
            error: 'L’accès pour cette entreprise est temporairement suspendu. Le pointage est désactivé.' 
          });
        }
        if (t.subscription_status === 'DEMO' && t.demo_expires_at && new Date(t.demo_expires_at) < new Date()) {
          await logScanEvent({
            tenant_id,
            kiosk_id,
            employee_code,
            action_type: type,
            status: 'BLOCKED',
            failure_reason: 'Période d’essai expirée',
            req
          });
          return res.status(403).json({ 
            error: 'La période d’essai gratuit (démo) a expiré pour cette entreprise. Veuillez contacter la direction.' 
          });
        }
      }
    }

    // 1. Recherche de l'employé
    const empResult = await pool.query(
      'SELECT id, first_name, last_name, avatar_path, job_title, birth_date, is_archived FROM qrp_employees WHERE employee_code = $1 AND pin_code = $2 AND tenant_id = $3',
      [employee_code, pin_code, tenant_id]
    );

    if (empResult.rows.length === 0) {
      const failure = await describeLoginFailure(employee_code, tenant_id);
      await logScanEvent({
        tenant_id,
        kiosk_id,
        employee_code,
        action_type: type,
        status: 'FAILED',
        failure_reason: `${failure.reason} lors du pointage`,
        req
      });
      return res.status(404).json({ error: failure.error });
    }

    const employee = empResult.rows[0];

    if (employee.is_archived) {
      await logScanEvent({
        tenant_id,
        kiosk_id,
        employee_id: employee.id,
        employee_code,
        employee_name: `${employee.first_name} ${employee.last_name}`,
        action_type: type,
        status: 'REJECTED',
        failure_reason: 'Le compte de cet employé a été archivé',
        req
      });
      return res.status(403).json({ error: 'Le compte de cet employé a été archivé et ne peut pas effectuer de pointage.' });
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

    // 2. Prévention des doublons + délai anti-rebond
    const lastEntryRes = await pool.query(
      'SELECT action_type, created_at FROM qrp_timesheets WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 1',
      [employee.id]
    );
    if (lastEntryRes.rows.length > 0) {
      const lastAction = lastEntryRes.rows[0].action_type;
      const lastTime = new Date(lastEntryRes.rows[0].created_at);
      const secondsSince = (Date.now() - lastTime.getTime()) / 1000;
      
      const minCooldown = (type === 'BREAK_START' || type === 'BREAK_END') ? 15 : 60;
      if (secondsSince < minCooldown) {
        const errMsg = `Vous avez scanné trop rapidement. Patientez ${Math.ceil(minCooldown - secondsSince)} secondes.`;
        await logScanEvent({
          tenant_id,
          kiosk_id,
          employee_id: employee.id,
          employee_code,
          employee_name: `${employee.first_name} ${employee.last_name}`,
          action_type: type,
          status: 'REJECTED',
          failure_reason: errMsg,
          req
        });
        return res.status(400).json({ error: errMsg });
      }
      
      const isStaleIn = lastAction === 'IN' && (secondsSince > 14 * 3600);

      if (type === 'IN' && lastAction === 'IN' && !isStaleIn) {
        const errMsg = 'Vous êtes déjà pointé à l’entrée !';
        await logScanEvent({
          tenant_id,
          kiosk_id,
          employee_id: employee.id,
          employee_code,
          employee_name: `${employee.first_name} ${employee.last_name}`,
          action_type: type,
          status: 'REJECTED',
          failure_reason: errMsg,
          req
        });
        return res.status(400).json({ error: errMsg });
      }
      if (type === 'OUT' && lastAction === 'OUT') {
        const errMsg = 'Vous êtes déjà pointé à la sortie !';
        await logScanEvent({
          tenant_id,
          kiosk_id,
          employee_id: employee.id,
          employee_code,
          employee_name: `${employee.first_name} ${employee.last_name}`,
          action_type: type,
          status: 'REJECTED',
          failure_reason: errMsg,
          req
        });
        return res.status(400).json({ error: errMsg });
      }
      if (type === 'BREAK_START' && lastAction !== 'IN' && lastAction !== 'BREAK_END') {
        const errMsg = 'Vous devez d’abord pointer votre entrée avant de prendre une pause !';
        await logScanEvent({
          tenant_id,
          kiosk_id,
          employee_id: employee.id,
          employee_code,
          employee_name: `${employee.first_name} ${employee.last_name}`,
          action_type: type,
          status: 'REJECTED',
          failure_reason: errMsg,
          req
        });
        return res.status(400).json({ error: errMsg });
      }
      if (type === 'BREAK_END' && lastAction !== 'BREAK_START') {
        const errMsg = 'Vous n’êtes pas en pause pour reprendre le travail !';
        await logScanEvent({
          tenant_id,
          kiosk_id,
          employee_id: employee.id,
          employee_code,
          employee_name: `${employee.first_name} ${employee.last_name}`,
          action_type: type,
          status: 'REJECTED',
          failure_reason: errMsg,
          req
        });
        return res.status(400).json({ error: errMsg });
      }
    }

    // 2.5 Résolution location_id et show_photo depuis kiosk_id
    let location_id = null;
    let location_name = null;
    let showPhoto = true;
    if (kiosk_id) {
      const kioskRes = await pool.query(
        `SELECT k.location_id, k.kiosk_show_photo, l.name as location_name 
         FROM qrp_kiosks k 
         LEFT JOIN qrp_locations l ON k.location_id = l.id 
         WHERE k.id = $1`,
        [kiosk_id]
      );
      if (kioskRes.rows.length > 0) {
        location_id = kioskRes.rows[0].location_id;
        showPhoto = kioskRes.rows[0].kiosk_show_photo;
        location_name = kioskRes.rows[0].location_name;
      }
    }

    if (!location_id) {
      const errMsg = 'Cette borne Kiosk n’est rattachée à aucun site de travail valide.';
      await logScanEvent({
        tenant_id,
        kiosk_id,
        employee_id: employee.id,
        employee_code,
        employee_name: `${employee.first_name} ${employee.last_name}`,
        action_type: type,
        status: 'REJECTED',
        failure_reason: errMsg,
        req
      });
      return res.status(400).json({ error: errMsg });
    }

    // 3. Inserare timesheet cu location_id (site_id in db)
    let newTimesheet;
    try {
      const tsResult = await pool.query(
        'INSERT INTO qrp_timesheets (tenant_id, employee_id, action_type, site_id) VALUES ($1, $2, $3, $4) RETURNING *',
        [tenant_id, employee.id, type, location_id]
      );
      newTimesheet = tsResult.rows[0];

      // 3b. Marcare token QR de unică folosință ca și consumat
      if (tokenKey) {
        await markQrTokenConsumed(tokenKey);
      }
    } catch (insertErr) {
      console.error("Eroare la inserare in qrp_timesheets:", insertErr);
      throw insertErr;
    }

    // Daca s-a înregistrat o IESIRE, calculăm automat nr de ore pentru schimbul respectiv
    if (type === 'OUT') {
      const previousInRes = await pool.query(
        'SELECT id, created_at FROM qrp_timesheets WHERE employee_id=$1 AND action_type=$2 ORDER BY created_at DESC LIMIT 1',
        [employee.id, 'IN']
      );
      
      if (previousInRes.rows.length > 0) {
        // qrp_timesheets doesn't have an hours_worked column in the current schema
        // The hours worked calculation should be done at query time for reporting,
        // or a migration should be created to add this column.
      }
    }

    // 4. Salvare in istoric detalii
    await pool.query(
      'INSERT INTO qrp_employee_history (employee_id, change_type, new_value) VALUES ($1, $2, $3)',
      [employee.id, 'pontaj', `Pointage ${type === 'IN' ? 'ENTRÉE' : 'SORTIE'} enregistré via QR. Kiosk ID : ${kiosk_id}`]
    );

    const eventPayload = {
      type: type,
      employee: {
        first_name: employee.first_name,
        last_name: employee.last_name,
        avatar_path: employee.avatar_path,
        showPhoto: showPhoto,
        is_birthday: isBirthday
      }
    };

    // Check if late (only for IN)
    let isLate = false;
    let shiftStart = null;
    let expectedTimeFormatted = null;

    if (type === 'IN') {
      const shiftRes = await pool.query(
        'SELECT start_time FROM qrp_shifts WHERE employee_id = $1 AND date = CURRENT_DATE LIMIT 1',
        [employee.id]
      );
      if (shiftRes.rows.length > 0) {
        shiftStart = shiftRes.rows[0].start_time; // e.g. "09:00:00"
        expectedTimeFormatted = shiftStart.substring(0, 5);
        
        // Time calculations (timezone independent, using local server time for simple matching)
        const now = new Date();
        const scanTime = now.getHours() * 60 + now.getMinutes(); 
        const [h, m] = shiftStart.split(':');
        const expectedTime = parseInt(h) * 60 + parseInt(m);
        
        // Late if scanned more than 5 minutes after shift start
        if (scanTime > expectedTime + 5) {
          isLate = true;
        }
      }
    }



    const adminEventPayload = {
      type: type, // 'IN' or 'OUT'
      timesheet_id: newTimesheet ? newTimesheet.id : null,
      timestamp: new Date().toISOString(),
      isLate: isLate,
      shiftStart: expectedTimeFormatted,
      employee: {
        first_name: employee.first_name,
        last_name: employee.last_name,
        avatar_path: employee.avatar_path,
        job_title: employee.job_title || 'Employé'
      }
    };

    router.notifyAdmin(tenant_id, adminEventPayload);

    if (kiosk_id && sseClients[kiosk_id]) {
      sseClients[kiosk_id].forEach(client => {
        try {
          client.write(`data: ${JSON.stringify(eventPayload)}\n\n`);
        } catch(e) {}
      });
    }

    await logScanEvent({
      tenant_id,
      kiosk_id,
      location_id,
      location_name,
      employee_id: employee.id,
      employee_code,
      employee_name: `${employee.first_name} ${employee.last_name}`,
      action_type: type,
      status: 'SUCCESS',
      req
    });

    res.status(201).json({
      success: true,
      message: 'Pointage enregistré avec succès',
      timesheet_id: newTimesheet.id,
      timestamp: newTimesheet.created_at || new Date().toISOString(),
      location_name: location_name || 'Site attribué',
      action_type: type,
      employee: {
        first_name: employee.first_name,
        last_name: employee.last_name,
        avatar_path: employee.avatar_path,
        showPhoto,
        is_birthday: isBirthday
      }
    });
  } catch (err) {
    console.error('Erreur pointage:', err);
    res.status(500).json({ error: 'Erreur lors de l’enregistrement du pointage.' });
  }
});

// Demande de réinitialisation du code PIN par l'employé
router.post('/reset-pin-request', async (req, res) => {
  const { employee_code, tenant_id } = req.body;
  if (!employee_code || !tenant_id) {
    return res.status(400).json({ error: 'Le code employé et l’identifiant entreprise sont obligatoires.' });
  }

  try {
    const empResult = await pool.query(
      'SELECT id FROM qrp_employees WHERE employee_code = $1 AND tenant_id = $2 AND (is_archived IS FALSE OR is_archived IS NULL)',
      [employee_code, tenant_id]
    );

    if (empResult.rows.length === 0) {
      return res.status(404).json({ error: 'Code employé invalide ou compte archivé.' });
    }

    await pool.query(
      'UPDATE qrp_employees SET pin_reset_requested = TRUE WHERE id = $1',
      [empResult.rows[0].id]
    );

    res.json({ success: true, message: 'La demande de réinitialisation a été envoyée à l’administrateur.' });
  } catch (err) {
    console.error('Erreur demande réinitialisation PIN:', err);
    res.status(500).json({ error: 'Erreur interne du serveur.' });
  }
});


router.notifyAdmin = (tenantId, eventData) => {
  const tId = String(tenantId);
  if (adminSseClients[tId]) {
    adminSseClients[tId].forEach(client => {
      try {
        client.write(`data: ${JSON.stringify(eventData)}\n\n`);
      } catch (e) {}
    });
  }
};
module.exports = router;

