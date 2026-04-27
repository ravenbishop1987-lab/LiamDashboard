const express = require('express');
const router = express.Router();
const systeme = require('../services/systemeService');
const { isConfigured: isDbConfigured, getDb } = require('../config/db');

// GET /api/systeme/status
router.get('/status', (req, res) => {
  res.json({ configured: systeme.isConfigured() });
});

// GET /api/systeme/contacts – list contacts (supports ?tagId=X)
router.get('/contacts', async (req, res, next) => {
  try {
    if (!systeme.isConfigured()) return res.status(400).json({ error: 'SYSTEME_API_KEY not configured' });
    const contacts = await systeme.getContacts(req.query);
    res.json(contacts);
  } catch (err) {
    next(err);
  }
});

// GET /api/systeme/tags – list all tags
router.get('/tags', async (req, res, next) => {
  try {
    if (!systeme.isConfigured()) return res.status(400).json({ error: 'SYSTEME_API_KEY not configured' });
    const tags = await systeme.getTags();
    res.json(tags);
  } catch (err) {
    next(err);
  }
});

// POST /api/systeme/sync – sync available REST data (contacts count only)
// Revenue + email stats come through webhooks, not REST
router.post('/sync', async (req, res, next) => {
  try {
    if (!systeme.isConfigured()) {
      return res.status(400).json({ error: 'SYSTEME_API_KEY not configured in server/.env' });
    }

    const stats = await systeme.syncAll();

    res.json({
      success: true,
      synced_at: new Date().toISOString(),
      note: 'Revenue and email stats update automatically via webhook (customer.sale.completed)',
      stats,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
