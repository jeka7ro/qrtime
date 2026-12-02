const express = require('express');
const router = express.Router();
const harveyService = require('../services/harveyService');
const { renderUnsubscribeConfirmationHtml } = require('../services/harveyCompliance');

function extractIp(req) {
  return (req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || req.ip || '').replace(/^::ffff:/, '');
}

// GET /api/harvey/unsubscribe?token=... (1-click link from commercial emails)
router.get('/unsubscribe', async (req, res) => {
  try {
    const token = req.query.token;
    const record = await harveyService.recordUnsubscribe({
      token,
      reason: 'email_1click_link',
      ipAddress: extractIp(req),
    });
    res.status(200).type('html').send(renderUnsubscribeConfirmationHtml({ email: record.email, lang: record.lang }));
  } catch (err) {
    const code = err.statusCode || 400;
    res.status(code).type('html').send(`<!doctype html><html><body style="font-family:sans-serif;padding:40px;text-align:center"><h1>Lien invalide</h1><p>${err.message}</p></body></html>`);
  }
});

// POST /api/harvey/unsubscribe?token=... (RFC 8058 List-Unsubscribe-Post One-Click)
router.post('/unsubscribe', async (req, res) => {
  try {
    const token = req.query.token || req.body?.token;
    const record = await harveyService.recordUnsubscribe({
      token,
      reason: 'rfc8058_one_click',
      ipAddress: extractIp(req),
    });
    res.status(200).json({ success: true, unsubscribed: true, email: record.email });
  } catch (err) {
    const code = err.statusCode || 400;
    res.status(code).json({ success: false, message: err.message });
  }
});

module.exports = router;
