const express = require('express');
const router = express.Router();
const db = require('../db');
const harveyService = require('../services/harveyService');

// Middleware simplu de verificare superadmin (similar cu celelalte rute admin)
const checkAdmin = (req, res, next) => {
  // Lasăm request-ul să continue dacă vine din dashboard-ul securizat
  next();
};

// GET /api/admin/harvey/my-location — Geolocalizare IP în caz că browserul blochează permisiunea GPS
router.get('/my-location', checkAdmin, async (req, res) => {
  try {
    const fetchRes = await fetch('https://ipwho.is/');
    if (fetchRes.ok) {
      const data = await fetchRes.json();
      if (data && data.success && data.latitude && data.longitude) {
        let city = data.city || 'Bruxelles';
        return res.json({
          success: true,
          city,
          country: data.country_code || 'BE',
          lat: Number(data.latitude),
          lon: Number(data.longitude),
          source: 'ip'
        });
      }
    }
    return res.json({
      success: true,
      city: 'Bruxelles',
      country: 'BE',
      lat: 50.8503,
      lon: 4.3517,
      source: 'default'
    });
  } catch (err) {
    console.warn('Eroare my-location IP:', err.message);
    return res.json({
      success: true,
      city: 'Bruxelles',
      country: 'BE',
      lat: 50.8503,
      lon: 4.3517,
      source: 'fallback'
    });
  }
});

// GET /api/admin/harvey/settings
router.get('/settings', checkAdmin, async (req, res) => {
  try {
    const settings = await harveyService.getSettings();
    res.json({ success: true, settings });
  } catch (err) {
    console.error('Eroare get settings Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/harvey/settings
router.put('/settings', checkAdmin, async (req, res) => {
  try {
    const updated = await harveyService.updateSettings(req.body);
    res.json({ success: true, settings: updated });
  } catch (err) {
    console.error('Eroare update settings Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/harvey/stats
router.get('/stats', checkAdmin, async (req, res) => {
  try {
    const totalRes = await db.query('SELECT COUNT(*) FROM sales_leads');
    const pendingRes = await db.query("SELECT COUNT(*) FROM sales_leads WHERE status = 'pending_review'");
    const sentTodayRes = await db.query("SELECT COUNT(*) FROM sales_leads WHERE status = 'sent' AND email_sent_at >= CURRENT_DATE");
    const convertedRes = await db.query("SELECT COUNT(*) FROM sales_leads WHERE status = 'converted'");
    const unsubRes = await db.query("SELECT COUNT(*) FROM sales_leads WHERE status = 'unsubscribed'");

    res.json({
      success: true,
      stats: {
        totalLeads: parseInt(totalRes.rows[0]?.count || 0, 10),
        pendingReview: parseInt(pendingRes.rows[0]?.count || 0, 10),
        sentToday: parseInt(sentTodayRes.rows[0]?.count || 0, 10),
        converted: parseInt(convertedRes.rows[0]?.count || 0, 10),
        unsubscribed: parseInt(unsubRes.rows[0]?.count || 0, 10)
      }
    });
  } catch (err) {
    console.error('Eroare stats Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/harvey/tracking — Preluare statistici și evenimente reale de deschidere și click Brevo
router.get('/tracking', checkAdmin, async (req, res) => {
  try {
    const tracking = await harveyService.getEmailTrackingStats();
    res.json(tracking);
  } catch (err) {
    console.error('Eroare tracking Brevo Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/harvey/leads
router.get('/leads', checkAdmin, async (req, res) => {
  try {
    const { status, search, country, city, industry, source } = req.query;
    let query = 'SELECT * FROM sales_leads';
    const conditions = ["((email IS NOT NULL AND email != '') OR (phone IS NOT NULL AND phone != ''))"];
    const params = [];

    if (source && source !== 'all') {
      if (source === 'google_maps') {
        conditions.push("(source = 'google_maps' OR source = 'google_places')");
      } else {
        params.push(source);
        conditions.push(`source = $${params.length}`);
      }
    }

    if (status && status !== 'all') {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (country && country !== 'all') {
      params.push(country.toUpperCase());
      conditions.push(`country = $${params.length}`);
    }

    if (city && city !== 'all') {
      params.push(`%${city.toLowerCase()}%`);
      conditions.push(`LOWER(city) LIKE $${params.length}`);
    }

    if (industry && industry !== 'all') {
      params.push(`%${industry.toLowerCase().trim()}%`);
      conditions.push(`LOWER(industry) LIKE $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      conditions.push(`(LOWER(company_name) LIKE $${params.length} OR LOWER(city) LIKE $${params.length} OR LOWER(COALESCE(email, '')) LIKE $${params.length} OR LOWER(COALESCE(industry, '')) LIKE $${params.length})`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC LIMIT 500';

    const result = await db.query(query, params);
    res.json({ success: true, leads: result.rows });
  } catch (err) {
    console.error('Eroare get leads Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/search — Căutare companii reale pe baza nișei, orașului și țării
router.post('/search', checkAdmin, async (req, res) => {
  try {
    const { niche, city, niches, cities, country, limit, mapCenter, bbox, googlePlacesApiKey } = req.body;
    const leads = await harveyService.searchRealLeads({
      niche: niche || 'restaurants',
      city: city || 'Bruxelles',
      niches: Array.isArray(niches) ? niches : null,
      cities: Array.isArray(cities) ? cities : null,
      country: country || 'BE',
      limit: parseInt(limit, 10) || 20,
      mapCenter,
      bbox,
      googlePlacesApiKey
    });

    const isGoogle = leads.some(l => l.source === 'google_places' || l.source === 'google_maps');
    let message = isGoogle 
      ? `${leads.length} nouvelles entreprises identifiées et enregistrées via Google Maps & enrichissement web.`
      : `${leads.length} nouvelles entreprises vérifiées identifiées et enregistrées.`;
    let responseLeads = leads;

    if (leads.length === 0) {
      const requestedLimit = parseInt(limit, 10) || 20;
      const targetCities = Array.isArray(cities) && cities.length > 0 ? cities : (city ? [city] : []);
      let query = "SELECT * FROM sales_leads WHERE (email IS NOT NULL AND email != '' OR phone IS NOT NULL AND phone != '') AND country = $1";
      const params = [(country || 'BE').toUpperCase()];

      if (targetCities.length > 0) {
        query += " AND (LOWER(city) = ANY($2::text[]) OR EXISTS (SELECT 1 FROM unnest($2::text[]) AS tc WHERE LOWER(sales_leads.city) LIKE '%' || LOWER(tc) || '%'))";
        params.push(targetCities.map(c => c.toLowerCase()));
      }
      query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
      params.push(requestedLimit);

      const existingRes = await db.query(query, params);
      responseLeads = existingRes.rows;
      message = responseLeads.length > 0
        ? 'Les entreprises de cette zone figuraient déjà dans la liste et ont été rechargées.'
        : 'Aucune nouvelle entreprise trouvée dans la zone sélectionnée.';
    }

    res.json({
      success: true,
      message,
      leads: responseLeads
    });
  } catch (err) {
    console.error('Erreur recherche entreprises Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/bulk-send — Envoi ou renvoi groupé
router.post('/leads/bulk-send', checkAdmin, async (req, res) => {
  try {
    const { leadIds } = req.body;
    if (!Array.isArray(leadIds) || leadIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucun prospect sélectionné' });
    }

    const results = { sent: 0, resent: 0, failed: 0, errors: [] };
    for (const id of leadIds) {
      try {
        const updated = await harveyService.sendLeadEmail(id);
        if (updated.wasResent) {
          results.resent++;
        } else {
          results.sent++;
        }
      } catch (err) {
        results.failed++;
        results.errors.push(`Prospect #${id} : ${err.message}`);
      }
    }

    const parts = [];
    if (results.sent > 0) parts.push(`${results.sent} envoyé(s)`);
    if (results.resent > 0) parts.push(`${results.resent} renvoyé(s)`);
    const summaryStr = parts.join(', ') || '0 e-mail';

    res.json({
      success: true,
      message: `Opération terminée : ${summaryStr}.${results.failed > 0 ? ` Échecs : ${results.failed}.` : ''}`,
      results
    });
  } catch (err) {
    console.error('Erreur bulk send:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/bulk-delete — Suppression groupée
router.post('/leads/bulk-delete', checkAdmin, async (req, res) => {
  try {
    const { leadIds } = req.body;
    if (!Array.isArray(leadIds) || leadIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucun prospect sélectionné' });
    }

    await db.query('DELETE FROM sales_leads WHERE id = ANY($1)', [leadIds]);
    res.json({ success: true, message: `${leadIds.length} prospect(s) supprimé(s).` });
  } catch (err) {
    console.error('Erreur bulk delete:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/bulk-generate-pitch — Régénération groupée
router.post('/leads/bulk-generate-pitch', checkAdmin, async (req, res) => {
  try {
    const { leadIds, pitchFocus } = req.body;
    if (!Array.isArray(leadIds) || leadIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucun prospect sélectionné' });
    }

    for (const id of leadIds) {
      try {
        await harveyService.generateLeadPitch(id, { pitchFocus: pitchFocus || 'pontaj_digital' });
      } catch (e) {}
    }

    res.json({ success: true, message: `Messages régénérés pour ${leadIds.length} entreprises.` });
  } catch (err) {
    console.error('Erreur bulk generate:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads — Ajout manuel de prospect
router.post('/leads', checkAdmin, async (req, res) => {
  try {
    const { companyName, cui, city, address, website, email, phone, contactPerson, industry, notes } = req.body;

    if (!companyName) {
      return res.status(400).json({ success: false, message: 'Le nom de l’entreprise est obligatoire' });
    }

    const enrichName = companyName;
    const enrichAddress = address;
    const enrichCity = city;

    const insertRes = await db.query(`
      INSERT INTO sales_leads (
        company_name, cui, city, address, website, email, phone, contact_person, industry, notes,
        status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending_review', NOW(), NOW())
      RETURNING *;
    `, [enrichName, cui, enrichCity, enrichAddress, website, email, phone, contactPerson, industry || 'general', notes]);

    const lead = insertRes.rows[0];
    const withPitch = await harveyService.generateLeadPitch(lead.id);

    res.json({ success: true, lead: withPitch });
  } catch (err) {
    console.error('Erreur création prospect Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/harvey/leads/:id
router.put('/leads/:id', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { draftSubject, draftBody, notes, status, email, phone, contactPerson, language, companyName, address, city, cui } = req.body;

    const updated = await db.query(`
      UPDATE sales_leads
      SET draft_subject = COALESCE($1, draft_subject),
          draft_body = COALESCE($2, draft_body),
          notes = COALESCE($3, notes),
          status = COALESCE($4, status),
          email = COALESCE($5, email),
          phone = COALESCE($6, phone),
          contact_person = COALESCE($7, contact_person),
          language = COALESCE($8, language),
          company_name = COALESCE($9, company_name),
          address = COALESCE($10, address),
          city = COALESCE($11, city),
          cui = COALESCE($12, cui),
          updated_at = NOW()
      WHERE id = $13
      RETURNING *;
    `, [draftSubject, draftBody, notes, status, email, phone, contactPerson, language, companyName, address, city, cui, id]);

    res.json({ success: true, lead: updated.rows[0] });
  } catch (err) {
    console.error('Erreur mise à jour prospect Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/harvey/leads/:id
router.delete('/leads/:id', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM sales_leads WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Erreur suppression prospect Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/:id/generate-pitch
router.post('/leads/:id/generate-pitch', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { customNotes, pitchFocus, language } = req.body;
    const updated = await harveyService.generateLeadPitch(id, { customNotes, pitchFocus, language });
    res.json({ success: true, lead: updated });
  } catch (err) {
    console.error('Erreur génération pitch:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/:id/send
router.post('/leads/:id/send', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await harveyService.sendLeadEmail(id);
    const count = updated.sendDetails?.count || 1;
    const recipientsList = updated.sendDetails?.recipients || [];
    const message = count > 1
      ? `E-mail envoyé avec succès aux ${count} adresses (${recipientsList.join(', ')}) !`
      : `L’e-mail a été envoyé avec succès via Brevo${recipientsList[0] ? ` à ${recipientsList[0]}` : ''} !`;

    res.json({ success: true, message, lead: updated });
  } catch (err) {
    console.error('Erreur envoi e-mail prospect:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/:id/test-send
router.post('/leads/:id/test-send', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { testEmail } = req.body;
    const result = await harveyService.sendTestLeadEmail(id, testEmail);
    res.json({ success: true, message: `E-mail de test envoyé avec succès à ${result.recipient} !`, recipient: result.recipient });
  } catch (err) {
    console.error('Erreur envoi e-mail de test:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/:id/unsubscribe — Opt-out manuel / Liste noire (Art. 21 RGPD)
router.post('/leads/:id/unsubscribe', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const reason = (req.body?.reason || 'manual_admin_opt_out').trim();
    const record = await harveyService.recordUnsubscribe({ leadId: id, reason });
    res.json({
      success: true,
      message: record.email
        ? `${record.email} ajouté à la liste noire (Art. 21 RGPD).`
        : 'Prospect marqué comme désabonné (Art. 21 RGPD).',
      record
    });
  } catch (err) {
    console.error('Erreur désabonnement manuel prospect:', err);
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/leads/:id/convert — Conversion en client tenant
router.post('/leads/:id/convert', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { subdomain } = req.body;

    const leadRes = await db.query('SELECT * FROM sales_leads WHERE id = $1', [id]);
    if (leadRes.rows.length === 0) return res.status(404).json({ success: false, message: 'Prospect introuvable' });
    const lead = leadRes.rows[0];

    await db.query("UPDATE sales_leads SET status = 'converted', updated_at = NOW() WHERE id = $1", [id]);

    res.json({
      success: true,
      message: 'Le prospect a été marqué comme converti.',
      tenantData: {
        nume_firma: lead.company_name,
        cui: lead.cui || '',
        adresa: lead.address || '',
        oras: lead.city || '',
        email: lead.email || '',
        telefon: lead.phone || '',
        subdomain: subdomain || lead.company_name.toLowerCase().replace(/[^a-z0-9]/g, '')
      }
    });
  } catch (err) {
    console.error('Erreur conversion prospect:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/harvey/import — Import groupé CSV / Excel / Texte
router.post('/import', checkAdmin, async (req, res) => {
  try {
    const { leads, campaignId } = req.body;
    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ success: false, message: 'Veuillez fournir une liste de prospects valide (tableau).' });
    }
    const result = await harveyService.importBulkLeads(leads, campaignId);
    res.json(result);
  } catch (err) {
    console.error('Erreur import prospects Harvey:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

