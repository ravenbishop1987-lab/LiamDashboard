// Systeme.io REST API — https://developer.systeme.io
// Available endpoints: contacts, tags, subscriptions
// Revenue + email stats are WEBHOOK-only (no REST endpoints exist yet)

const BASE = 'https://api.systeme.io/api';

function getHeaders() {
  const key = process.env.SYSTEME_API_KEY;
  if (!key || key.includes('your-api-key')) {
    throw new Error('SYSTEME_API_KEY not configured in server/.env');
  }
  return { 'X-API-Key': key, 'Content-Type': 'application/json' };
}

function isConfigured() {
  const key = process.env.SYSTEME_API_KEY;
  return !!(key && !key.includes('your-api-key') && key.length > 10);
}

// Fetch all pages from a paginated endpoint
async function fetchAll(path, params = {}) {
  const items = [];
  let page = 1;

  while (true) {
    const qs = new URLSearchParams({ ...params, page, per_page: 100 }).toString();
    const res = await fetch(`${BASE}${path}?${qs}`, { headers: getHeaders() });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Systeme.io ${path} → ${res.status}: ${text.slice(0, 120)}`);
    }

    const json = await res.json();
    const rows = json.items ?? json.data ?? (Array.isArray(json) ? json : []);
    items.push(...rows);

    const total = json.total ?? json.meta?.total ?? rows.length;
    if (rows.length < 100 || items.length >= total) break;
    page++;
  }

  return items;
}

// Total subscriber/contact count
async function getContactCount() {
  const res = await fetch(`${BASE}/contacts?per_page=1&page=1`, { headers: getHeaders() });
  if (!res.ok) throw new Error(`contacts → ${res.status}`);
  const json = await res.json();
  return json.total ?? json.meta?.total ?? 0;
}

// All tags (useful for segmentation)
async function getTags() {
  return fetchAll('/tags');
}

// Contacts with optional tag filter
async function getContacts(params = {}) {
  return fetchAll('/contacts', params);
}

// Sync what the REST API actually provides
async function syncAll() {
  const result = { contacts: null, tags: null, errors: [] };

  try {
    result.contacts = await getContactCount();
  } catch (err) {
    result.errors.push(`contacts: ${err.message}`);
  }

  try {
    const tags = await getTags();
    result.tags = tags.length;
  } catch (err) {
    result.errors.push(`tags: ${err.message}`);
  }

  return result;
}

module.exports = { isConfigured, syncAll, getContacts, getTags, getContactCount };
