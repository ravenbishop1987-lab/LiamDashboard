const express = require('express');
const router = express.Router();
const { isConfigured, getDb } = require('../config/db');

// ─── Systeme.io webhook ───────────────────────────────────────────────────────
// Setup in Systeme.io:
//   Automations → Webhooks → Add webhook
//   URL: https://api.focusstepadhd.com/api/webhooks/systeme
//   Events to subscribe: customer.sale.completed, optin.created, email.link.clicked
//
// Webhook payload docs: https://help.systeme.io/article/2930
// ─────────────────────────────────────────────────────────────────────────────

router.post('/systeme', async (req, res) => {
  // Verify secret token from query string: ?secret=YOUR_WEBHOOK_SECRET
  const expectedSecret = process.env.WEBHOOK_SECRET;
  if (expectedSecret && req.query.secret !== expectedSecret) {
    console.warn('[Systeme webhook] rejected – bad secret');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const body = req.body;
  const event = body.event_type ?? body.event ?? body.type ?? 'unknown';
  console.log(`[Systeme webhook] ${event}`, JSON.stringify(body).slice(0, 300));

  try {
    if (isConfigured()) {
      const db = getDb();

      // ── Sale completed → add revenue to funnel ──────────────────────────
      if (event === 'customer.sale.completed' || event === 'sale.completed') {
        const amount = parseFloat(
          body.direct_charge_amount ?? body.amount ?? body.total ?? 0
        );
        const email  = body.customer?.email ?? body.contact?.email ?? null;
        const orderId = body.order_id ?? body.id ?? null;

        if (amount > 0) {
          const { data: funnels } = await db.from('funnels').select('id, revenue').limit(1);
          if (funnels?.length) {
            await db
              .from('funnels')
              .update({ revenue: (funnels[0].revenue ?? 0) + amount })
              .eq('id', funnels[0].id);
          }
        }

        // Log as event
        await db.from('events').insert({
          type: 'click',
          session_id: body.customer?.contact_id ?? body.order_id ?? 'systeme-sale',
          params: {
            source: 'systeme.io',
            event_type: event,
            amount: String(amount),
            order_id: orderId,
            email,
          },
        });
      }

      // ── Opt-in / contact created → log as funnel visit ──────────────────
      else if (
        event === 'optin.created' ||
        event === 'contact.subscribed' ||
        event === 'contact.created'
      ) {
        const email    = body.contact?.email ?? body.email ?? null;
        const funnelId = body.funnel_id ?? body.funnel?.id ?? null;
        const stepId   = body.funnel_step_id ?? body.step?.id ?? null;

        await db.from('events').insert({
          type: 'visit',
          funnel_id: funnelId ?? null,
          step_id: stepId ?? null,
          session_id: body.contact?.id ?? email ?? 'systeme-optin',
          params: {
            source: 'systeme.io',
            event_type: event,
            email,
            tags: Array.isArray(body.tags)
              ? body.tags.map((t) => t.name ?? t).join(',')
              : '',
          },
        });

        // Increment visit count on the matched step if we have an ID
        if (stepId) {
          await db.rpc('increment_step_visits', { step_id_val: stepId }).catch(() => {});
        }
      }

      // ── Email link clicked → log as link click ───────────────────────────
      else if (event === 'email.link.clicked' || event === 'email.clicked') {
        const email  = body.contact?.email ?? body.email ?? null;
        const linkId = body.link_id ?? null;

        await db.from('events').insert({
          type: 'click',
          link_id: linkId ?? null,
          session_id: body.contact?.id ?? email ?? 'systeme-email-click',
          params: {
            source: 'systeme.io',
            event_type: event,
            email,
            url: body.url ?? body.link_url ?? '',
            campaign: body.email_campaign_id ?? '',
          },
        });

        if (linkId) {
          await db.rpc('increment_link_clicks', { link_id_val: linkId }).catch(() => {});
        }
      }

      // ── Any other event → log generically ───────────────────────────────
      else {
        await db.from('events').insert({
          type: 'click',
          session_id: body.contact?.id ?? body.contact?.email ?? 'systeme-event',
          params: {
            source: 'systeme.io',
            event_type: event,
            raw: JSON.stringify(body).slice(0, 500),
          },
        });
      }
    }

    res.status(200).json({ received: true, event });
  } catch (err) {
    console.error('[Systeme webhook error]', err.message);
    // Always return 200 so Systeme.io doesn't retry indefinitely
    res.status(200).json({ received: true, error: err.message });
  }
});

module.exports = router;
