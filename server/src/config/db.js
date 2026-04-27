const { createClient } = require('@supabase/supabase-js');

let client = null;

const connectDB = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key || url.includes('your-project-ref')) {
    console.warn('⚠  Supabase not configured – running in demo mode');
    console.warn('   Fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env');
    return;
  }

  client = createClient(url, key, {
    auth: { persistSession: false },
  });
  console.log('✓ Supabase client ready');
};

const isConfigured = () => client !== null;
const getDb = () => client;

module.exports = { connectDB, isConfigured, getDb };
