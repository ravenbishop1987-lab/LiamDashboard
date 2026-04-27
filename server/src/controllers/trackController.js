const { isConfigured, getDb } = require('../config/db');

const postVisit = async (req, res, next) => {
  try {
    if (!isConfigured()) return res.json({ success: true, mode: 'demo' });
    const db = getDb();

    const { funnelId, stepId, sessionId, params = {} } = req.body;
    if (!stepId || !sessionId) {
      return res.status(400).json({ error: 'stepId and sessionId required' });
    }

    await db.from('events').insert({
      type: 'visit',
      funnel_id: funnelId || null,
      step_id: stepId,
      session_id: sessionId,
      params,
      user_agent: req.headers['user-agent'],
      ip: req.ip,
    });

    // Atomic increment via stored procedure (defined in schema.sql)
    await db.rpc('increment_step_visits', { step_id_val: stepId });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

const postClick = async (req, res, next) => {
  try {
    if (!isConfigured()) return res.json({ success: true, mode: 'demo' });
    const db = getDb();

    const { funnelId, stepId, linkId, sessionId, params = {} } = req.body;
    if (!linkId || !sessionId) {
      return res.status(400).json({ error: 'linkId and sessionId required' });
    }

    await db.from('events').insert({
      type: 'click',
      funnel_id: funnelId || null,
      step_id: stepId || null,
      link_id: linkId,
      session_id: sessionId,
      params,
      user_agent: req.headers['user-agent'],
      ip: req.ip,
    });

    // Atomic increment via stored procedure (defined in schema.sql)
    await db.rpc('increment_link_clicks', { link_id_val: linkId });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { postVisit, postClick };
