const { isConfigured, getDb } = require('../config/db');
const mockData = require('../mockData');

// Shared helper: build tracked URL from a link row
function buildTrackedUrl(link) {
  const params = Array.isArray(link.params) ? link.params : [];
  const qs = params
    .filter((p) => p.key)
    .map((p) => `${p.key}=${p.value}`)
    .join('&');
  return qs
    ? `${link.destination_url}${link.destination_url.includes('?') ? '&' : '?'}${qs}`
    : link.destination_url;
}

// Normalise a DB link row to the shape the client expects
function normaliseLink(link) {
  return {
    _id: link.id,
    stepId: link.step_id,
    name: link.name,
    destinationUrl: link.destination_url,
    params: Array.isArray(link.params) ? link.params : [],
    clickCount: link.click_count ?? 0,
    isActive: link.is_active,
    trackedUrl: buildTrackedUrl(link),
  };
}

const getStats = async (req, res, next) => {
  try {
    if (!isConfigured()) return res.json(mockData.stats);
    const db = getDb();

    const { data: funnels, error: fErr } = await db.from('funnels').select('*').limit(1);
    if (fErr || !funnels?.length) return res.json(mockData.stats);
    const funnel = funnels[0];

    const { data: steps = [] } = await db
      .from('steps')
      .select('*')
      .eq('funnel_id', funnel.id)
      .order('order');

    // Fetch links for all steps in one query
    const { data: allLinks = [] } = await db
      .from('links')
      .select('*')
      .eq('funnel_id', funnel.id)
      .eq('is_active', true);

    const linksByStep = {};
    for (const link of allLinks) {
      if (!linksByStep[link.step_id]) linksByStep[link.step_id] = [];
      linksByStep[link.step_id].push(normaliseLink(link));
    }

    const stepsWithData = steps.map((step) => ({
      _id: step.id,
      name: step.name,
      url: step.url,
      order: step.order,
      color: step.color,
      type: step.type,
      visitors: step.visit_count ?? 0,
      links: linksByStep[step.id] ?? [],
    }));

    // Enrich with conversion rates and drop-off
    const enriched = stepsWithData.map((step, i) => {
      const nextV = i < stepsWithData.length - 1 ? stepsWithData[i + 1].visitors : step.visitors;
      const prevV = i > 0 ? stepsWithData[i - 1].visitors : null;
      return {
        ...step,
        conversions: nextV,
        conversionRate:
          step.visitors > 0 ? parseFloat(((nextV / step.visitors) * 100).toFixed(1)) : 0,
        dropOff:
          prevV && prevV > 0
            ? parseFloat((((prevV - step.visitors) / prevV) * 100).toFixed(1))
            : null,
      };
    });

    // Top links sorted by click count
    const { data: topLinkRows = [] } = await db
      .from('links')
      .select('*')
      .eq('funnel_id', funnel.id)
      .order('click_count', { ascending: false })
      .limit(10);

    const topLinks = topLinkRows.map((l) => ({
      name: l.name,
      trackedUrl: buildTrackedUrl(l),
      clicks: l.click_count ?? 0,
    }));

    const emailOpened = Math.round(funnel.emails_sent * (funnel.email_open_rate / 100));
    const emailClicked = Math.round(funnel.emails_sent * (funnel.email_click_rate / 100));

    res.json({
      funnel: { _id: funnel.id, name: funnel.name },
      steps: enriched,
      totals: {
        visitors: enriched[0]?.visitors ?? 0,
        pageviews: enriched.reduce((s, x) => s + x.visitors, 0),
        emailsSent: funnel.emails_sent,
        emailOpenRate: funnel.email_open_rate,
        emailClickRate: funnel.email_click_rate,
        revenue: funnel.revenue,
      },
      emailEngagement: {
        opened: emailOpened,
        clicked: emailClicked,
        unopened: funnel.emails_sent - emailOpened,
      },
      topLinks,
    });
  } catch (err) {
    next(err);
  }
};

const updateLinks = async (req, res, next) => {
  try {
    if (!isConfigured()) return res.json({ success: true, message: 'Demo mode' });
    const db = getDb();

    const { stepId, funnelId, links } = req.body;
    if (!stepId || !Array.isArray(links)) {
      return res.status(400).json({ error: 'stepId and links array required' });
    }

    // Deactivate links that were removed
    const keptIds = links.filter((l) => l._id).map((l) => l._id);
    const deactivateQuery = db.from('links').update({ is_active: false }).eq('step_id', stepId);
    if (keptIds.length) deactivateQuery.not('id', 'in', `(${keptIds.join(',')})`);
    await deactivateQuery;

    // Upsert each link
    const saved = await Promise.all(
      links.map(async (link) => {
        if (link._id) {
          const { data } = await db
            .from('links')
            .update({
              name: link.name,
              destination_url: link.destinationUrl,
              params: link.params ?? [],
              is_active: true,
            })
            .eq('id', link._id)
            .select()
            .single();
          return data;
        }
        const { data } = await db
          .from('links')
          .insert({
            step_id: stepId,
            funnel_id: funnelId,
            name: link.name,
            destination_url: link.destinationUrl,
            params: link.params ?? [],
          })
          .select()
          .single();
        return data;
      })
    );

    res.json({ success: true, links: saved.filter(Boolean) });
  } catch (err) {
    next(err);
  }
};

const reorderSteps = async (req, res, next) => {
  try {
    if (!isConfigured()) return res.json({ success: true, message: 'Demo mode' });
    const db = getDb();

    const { stepOrder } = req.body;
    if (!Array.isArray(stepOrder)) {
      return res.status(400).json({ error: 'stepOrder array required' });
    }

    await Promise.all(
      stepOrder.map((id, index) =>
        db.from('steps').update({ order: index + 1 }).eq('id', id)
      )
    );

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

const updateStep = async (req, res, next) => {
  try {
    if (!isConfigured()) return res.json({ success: true, message: 'Demo mode' });
    const db = getDb();

    const { id } = req.params;
    const { url, name } = req.body;
    const { data, error } = await db
      .from('steps')
      .update({ ...(url !== undefined && { url }), ...(name !== undefined && { name }) })
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(404).json({ error: 'Step not found' });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

const getFunnel = async (req, res, next) => {
  try {
    if (!isConfigured()) return res.json(mockData.stats.funnel);
    const db = getDb();
    const { data } = await db.from('funnels').select('*').limit(1).single();
    res.json(data || mockData.stats.funnel);
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, updateLinks, reorderSteps, updateStep, getFunnel };
