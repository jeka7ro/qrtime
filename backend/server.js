const express = require('express');
const cors = require('cors');
const os = require('os');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const defaultDb = require('./db');
const authRoutes = require('./routes/auth');
const tenantsRoutes = require('./routes/tenants');
const tenantDashboardRoutes = require('./routes/tenantDashboard');
const scanRoutes = require('./routes/scan');

function isAllowedOrigin(origin) {
  if (!origin) return true;
  let parsed;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false;
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost')) {
    return true;
  }

  const baseDomain = (process.env.BASE_DOMAIN || 'qrtime.be').toLowerCase().trim();
  if (baseDomain && (host === baseDomain || host.endsWith(`.${baseDomain}`))) {
    return true;
  }

  if (host.endsWith('.up.railway.app')) {
    return true;
  }

  const extraOrigins = [process.env.FRONTEND_URL, ...(process.env.ALLOWED_ORIGINS || '').split(',')]
    .map((s) => (s || '').trim())
    .filter(Boolean);
  for (const allowed of extraOrigins) {
    try {
      if (new URL(allowed).origin === parsed.origin) return true;
    } catch {}
  }

  return false;
}

function createApp({
  dbClient = defaultDb,
  frontendDistDir = path.resolve(__dirname, '../frontend/dist'),
} = {}) {
  const app = express();
  app.set('trust proxy', 1);

  app.use(cors({
    origin(origin, callback) {
      callback(null, isAllowedOrigin(origin));
    },
    exposedHeaders: ['X-Active-Count', 'X-Archived-Count'],
  }));

  app.use(express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
      if (req.originalUrl && req.originalUrl.startsWith('/api/stripe/webhook')) {
        req.rawBody = buf;
      }
    }
  }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
  app.use('/logos', express.static(path.join(__dirname, 'uploads/branding')));

  // Rute
  app.use('/api/auth', authRoutes);
  app.use('/api/tenants', tenantsRoutes);
  app.use('/api/tenant/dashboard', tenantDashboardRoutes);
  app.use('/api/scan', scanRoutes);
  app.use('/api/employee', require('./routes/employee'));
  app.use('/api/admin/harvey', require('./routes/harveyRoutes'));
  app.use('/api/harvey', require('./routes/harveyPublicRoutes'));
  app.use('/api/admin', require('./routes/adminLogs'));
  app.use('/api/stripe', require('./routes/stripeBilling'));
  app.use('/api/accountants', require('./routes/accountantPartners'));
  app.use('/api/analytics', require('./routes/analytics'));
  app.use('/api/ai', require('./routes/aiAssistant'));

  app.get('/api/health', async (req, res) => {
    try {
      await dbClient.query('SELECT 1');
      res.json({ status: 'ok', database: 'connected', message: 'QR Time API is running' });
    } catch (err) {
      res.status(503).json({ status: 'error', database: 'disconnected', message: 'Database healthcheck failed' });
    }
  });

  app.get('/api/system/ip', (req, res) => {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return res.json({ ip: iface.address });
        }
      }
    }
    res.json({ ip: 'localhost' });
  });

  const distIndex = path.join(frontendDistDir, 'index.html');
  if (fs.existsSync(distIndex)) {
    app.use(express.static(frontendDistDir));
    app.get(/^(?!\/(?:api|uploads|logos)(?:\/|$)).*/, (req, res) => {
      res.sendFile(distIndex);
    });
  }

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 5001;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    try {
      const { startAutoCloseJob } = require('./jobs/autoCloseShiftsJob');
      startAutoCloseJob();
    } catch (err) {
      console.error('Eroare pornire job autoClose:', err.message);
    }

    try {
      const { startBackupJob } = require('./jobs/backupJob');
      startBackupJob();
    } catch (err) {
      console.error('Eroare pornire job backup:', err.message);
    }

    if (process.env.TELEGRAM_BOT_TOKEN) {
      try {
        const { startTelegramBotListener } = require('./services/telegramBot');
        startTelegramBotListener();
      } catch (err) {
        console.error('Eroare pornire Telegram Bot listener:', err.message);
      }
    }
  });
}

module.exports = { createApp, isAllowedOrigin };
