/*
# HumanFirewall Core Schema (single-tenant, no auth)

1. Purpose
   Stores AI-powered psychological scam detection analyses, user feedback,
   downloadable reports, and aggregate statistics. Single-tenant app — no
   sign-in screen — so policies allow anon + authenticated CRUD.

2. New Tables
   - `analyses`: one row per analyzed conversation. Stores the raw conversation,
     processed text, risk score (0-100), confidence (0-1), risk_level
     (safe/low/moderate/high/critical), scam_type, detected_intents (text[]),
     psychology_flags (text[]), reasoning (text), recommendation (text),
     threat_timeline (jsonb), chart data (jsonb), and timestamps.
   - `feedback`: user-submitted feedback on an analysis (was this correct?
     actual_scam_type, notes). Optional reference to analyses.id.
   - `reports`: generated downloadable reports. Stores format (pdf/json/csv),
     file_name, payload (jsonb snapshot of the analysis), and created_at.
   - `statistics`: rolling aggregate statistics (total_analyses, scams_detected,
     safe_messages, average_risk, risk_distribution jsonb, scam_type_distribution
     jsonb, intent_distribution jsonb). Single row keyed by id=1.

3. Security
   - RLS enabled on every table.
   - All tables use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`
     because this is a single-tenant app with no sign-in and intentionally shared data.
   - No user_id columns, no auth.uid() references.

4. Indexes
   - analyses.created_at desc for history listing.
   - analyses.risk_level for dashboard filtering.
   - analyses.scam_type for statistics grouping.

5. Notes
   - `analyses.threat_timeline` stores ordered list of {time, event, severity}.
   - `analyses.chart_data` stores precomputed chart payloads (intents, psychology,
     risk breakdown) so the UI doesn't recompute on every view.
   - `statistics` is a singleton row (id=1) updated on each analysis.
*/

CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation text NOT NULL,
  processed_text text,
  score integer NOT NULL DEFAULT 0,
  confidence numeric(5,4) NOT NULL DEFAULT 0.0000,
  risk_level text NOT NULL DEFAULT 'safe',
  scam_type text NOT NULL DEFAULT 'Unknown',
  detected_intents text[] NOT NULL DEFAULT '{}',
  psychology_flags text[] NOT NULL DEFAULT '{}',
  reasoning text NOT NULL DEFAULT '',
  recommendation text NOT NULL DEFAULT '',
  threat_timeline jsonb NOT NULL DEFAULT '[]'::jsonb,
  chart_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_analyses" ON analyses;
CREATE POLICY "anon_select_analyses" ON analyses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_analyses" ON analyses;
CREATE POLICY "anon_insert_analyses" ON analyses FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_analyses" ON analyses;
CREATE POLICY "anon_update_analyses" ON analyses FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_analyses" ON analyses;
CREATE POLICY "anon_delete_analyses" ON analyses FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analyses_risk_level ON analyses (risk_level);
CREATE INDEX IF NOT EXISTS idx_analyses_scam_type ON analyses (scam_type);

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id uuid REFERENCES analyses(id) ON DELETE SET NULL,
  is_correct boolean,
  actual_scam_type text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_feedback" ON feedback;
CREATE POLICY "anon_select_feedback" ON feedback FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_feedback" ON feedback;
CREATE POLICY "anon_insert_feedback" ON feedback FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_feedback" ON feedback;
CREATE POLICY "anon_delete_feedback" ON feedback FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_feedback_analysis_id ON feedback (analysis_id);

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id uuid REFERENCES analyses(id) ON DELETE SET NULL,
  format text NOT NULL DEFAULT 'json',
  file_name text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_reports" ON reports;
CREATE POLICY "anon_select_reports" ON reports FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_reports" ON reports;
CREATE POLICY "anon_insert_reports" ON reports FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_reports" ON reports;
CREATE POLICY "anon_delete_reports" ON reports FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports (created_at DESC);

CREATE TABLE IF NOT EXISTS statistics (
  id integer PRIMARY KEY DEFAULT 1,
  total_analyses integer NOT NULL DEFAULT 0,
  scams_detected integer NOT NULL DEFAULT 0,
  safe_messages integer NOT NULL DEFAULT 0,
  average_risk numeric(5,2) NOT NULL DEFAULT 0.00,
  risk_distribution jsonb NOT NULL DEFAULT '{"safe":0,"low":0,"moderate":0,"high":0,"critical":0}'::jsonb,
  scam_type_distribution jsonb NOT NULL DEFAULT '{}'::jsonb,
  intent_distribution jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT statistics_singleton CHECK (id = 1)
);

ALTER TABLE statistics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_statistics" ON statistics;
CREATE POLICY "anon_select_statistics" ON statistics FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_statistics" ON statistics;
CREATE POLICY "anon_insert_statistics" ON statistics FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_statistics" ON statistics;
CREATE POLICY "anon_update_statistics" ON statistics FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

INSERT INTO statistics (id) VALUES (1)
  ON CONFLICT (id) DO NOTHING;
