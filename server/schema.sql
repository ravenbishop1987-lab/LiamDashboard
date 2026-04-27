-- ============================================================
-- Funnel Analytics Dashboard – Supabase Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor
-- ============================================================

-- Tables

CREATE TABLE IF NOT EXISTS funnels (
  id                UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name              TEXT NOT NULL DEFAULT 'Sales Funnel',
  description       TEXT DEFAULT '',
  emails_sent       INTEGER DEFAULT 0,
  email_open_rate   NUMERIC(5,2) DEFAULT 0,
  email_click_rate  NUMERIC(5,2) DEFAULT 0,
  revenue           NUMERIC(10,2) DEFAULT 0,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS steps (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  funnel_id   UUID REFERENCES funnels(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  url         TEXT DEFAULT '/',
  "order"     INTEGER NOT NULL,
  color       TEXT DEFAULT '#3b82f6',
  type        TEXT CHECK (type IN ('homepage','bridge','sales','order','thankyou')) DEFAULT 'homepage',
  visit_count INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS links (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  step_id         UUID REFERENCES steps(id) ON DELETE CASCADE,
  funnel_id       UUID REFERENCES funnels(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  params          JSONB DEFAULT '[]',
  click_count     INTEGER DEFAULT 0,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type        TEXT CHECK (type IN ('visit','click')) NOT NULL,
  funnel_id   UUID REFERENCES funnels(id) ON DELETE SET NULL,
  step_id     UUID REFERENCES steps(id) ON DELETE SET NULL,
  link_id     UUID REFERENCES links(id) ON DELETE SET NULL,
  session_id  TEXT NOT NULL,
  params      JSONB DEFAULT '{}',
  user_agent  TEXT,
  ip          TEXT,
  timestamp   TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes

CREATE INDEX IF NOT EXISTS idx_steps_funnel_order ON steps(funnel_id, "order");
CREATE INDEX IF NOT EXISTS idx_links_step         ON links(step_id);
CREATE INDEX IF NOT EXISTS idx_links_funnel       ON links(funnel_id, click_count DESC);
CREATE INDEX IF NOT EXISTS idx_events_step        ON events(step_id, type);
CREATE INDEX IF NOT EXISTS idx_events_link        ON events(link_id, type);
CREATE INDEX IF NOT EXISTS idx_events_funnel_ts   ON events(funnel_id, timestamp DESC);

-- Atomic increment functions (used by the tracking endpoints)

CREATE OR REPLACE FUNCTION increment_step_visits(step_id_val UUID)
RETURNS VOID LANGUAGE SQL AS $$
  UPDATE steps SET visit_count = visit_count + 1 WHERE id = step_id_val;
$$;

CREATE OR REPLACE FUNCTION increment_link_clicks(link_id_val UUID)
RETURNS VOID LANGUAGE SQL AS $$
  UPDATE links SET click_count = click_count + 1 WHERE id = link_id_val;
$$;

-- Row Level Security
-- The server uses the SERVICE_ROLE key, which bypasses RLS automatically.
-- Enable RLS so anonymous/anon keys cannot read/write data directly.

ALTER TABLE funnels ENABLE ROW LEVEL SECURITY;
ALTER TABLE steps   ENABLE ROW LEVEL SECURITY;
ALTER TABLE links   ENABLE ROW LEVEL SECURITY;
ALTER TABLE events  ENABLE ROW LEVEL SECURITY;
