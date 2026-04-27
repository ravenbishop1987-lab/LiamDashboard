require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;

if (!SUPABASE_URL || SUPABASE_URL.includes('your-project-ref')) {
  console.error('✗ SUPABASE_URL not set in server/.env');
  process.exit(1);
}
if (!SUPABASE_SERVICE_ROLE_KEY || SUPABASE_SERVICE_ROLE_KEY.includes('your-service-role-key')) {
  console.error('✗ SUPABASE_SERVICE_ROLE_KEY not set in server/.env');
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const STEPS_DATA = [
  {
    name: 'Homepage',
    url: 'https://www.focusstepadhd.com/',
    order: 1,
    color: '#3b82f6',
    type: 'homepage',
    visitCount: 0,
    links: [
      {
        name: 'Go to Free Tool',
        destination_url: 'https://www.focusstepadhd.com/free-tool',
        params: [{ key: 'src', value: 'homepage_cta' }],
        click_count: 0,
      },
    ],
  },
  {
    name: 'Bridge / Free Tool',
    url: 'https://www.focusstepadhd.com/free-tool',
    order: 2,
    color: '#22c55e',
    type: 'bridge',
    visitCount: 0,
    links: [
      {
        name: 'Tool CTA (task-randomizer)',
        destination_url: 'https://www.focusstepadhd.com/free-tool',
        params: [{ key: 'tool', value: 'task-randomizer' }, { key: 'src', value: 'cta' }],
        click_count: 0,
      },
    ],
  },
  {
    name: 'Sales Page',
    url: 'https://www.focusstepadhd.com/sales',
    order: 3,
    color: '#a855f7',
    type: 'sales',
    visitCount: 0,
    links: [
      {
        name: 'Get Instant Access',
        destination_url: 'https://www.focusstepadhd.com/order',
        params: [{ key: 'src', value: 'sales_cta' }],
        click_count: 0,
      },
    ],
  },
  {
    name: 'Order Page',
    url: 'https://www.focusstepadhd.com/order',
    order: 4,
    color: '#f59e0b',
    type: 'order',
    visitCount: 0,
    links: [
      {
        name: 'Place My Order',
        destination_url: 'https://www.focusstepadhd.com/thank-you',
        params: [{ key: 'src', value: 'order_cta' }],
        click_count: 0,
      },
    ],
  },
  {
    name: 'Thank You',
    url: 'https://www.focusstepadhd.com/thank-you',
    order: 5,
    color: '#3b82f6',
    type: 'thankyou',
    visitCount: 0,
    links: [
      {
        name: 'Access Your Product',
        destination_url: 'https://www.focusstepadhd.com/members',
        params: [{ key: 'src', value: 'thankyou_cta' }],
        click_count: 0,
      },
    ],
  },
];

async function seed() {
  console.log('Seeding Supabase with real funnel data...\n');

  for (const table of ['events', 'links', 'steps', 'funnels']) {
    const { error } = await db.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) console.warn(`  Clearing ${table}:`, error.message);
    else console.log(`  Cleared ${table}`);
  }

  const { data: funnel, error: fErr } = await db
    .from('funnels')
    .insert({
      name: 'FocusStep ADHD Funnel',
      description: 'Main funnel for focusstepadhd.com',
      emails_sent: 0,
      email_open_rate: 0,
      email_click_rate: 0,
      revenue: 0,
    })
    .select()
    .single();

  if (fErr) { console.error('Failed to create funnel:', fErr.message); process.exit(1); }
  console.log(`\n  Created funnel: ${funnel.name} (${funnel.id})`);
  console.log('\n  ⚠  Copy these IDs into your tracking scripts:\n');

  for (const s of STEPS_DATA) {
    const { data: step, error: sErr } = await db
      .from('steps')
      .insert({
        funnel_id: funnel.id,
        name: s.name,
        url: s.url,
        order: s.order,
        color: s.color,
        type: s.type,
        visit_count: s.visitCount,
      })
      .select()
      .single();

    if (sErr) { console.error(`  Step "${s.name}" failed:`, sErr.message); continue; }
    console.log(`  Step ${s.order}: ${s.name}`);
    console.log(`    STEP_ID = "${step.id}"`);

    for (const l of s.links) {
      const { data: link, error: lErr } = await db.from('links').insert({
        step_id: step.id,
        funnel_id: funnel.id,
        name: l.name,
        destination_url: l.destination_url,
        params: l.params,
        click_count: l.click_count,
      }).select().single();

      if (lErr) console.error(`    Link "${l.name}" failed:`, lErr.message);
      else console.log(`    LINK_ID = "${link.id}"  (${l.name})`);
    }
    console.log('');
  }

  console.log(`  FUNNEL_ID = "${funnel.id}"\n`);
  console.log('✓ Seed complete — paste the IDs above into your tracking scripts.');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
