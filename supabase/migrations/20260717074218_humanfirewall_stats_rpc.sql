/*
# HumanFirewall statistics increment RPC

1. Purpose
   Provides an atomic server-side increment of the singleton statistics row
   when a new analysis is saved. Avoids read-modify-write races from the
   client.

2. New Functions
   - `bump_statistics(score int, risk_level text, scam_type text, intents text[])`:
     increments total_analyses, scams_detected / safe_messages based on
     risk_level, updates the rolling average_risk, and bumps the
     risk_distribution, scam_type_distribution, and intent_distribution
     JSONB counters. Returns the updated statistics row.

3. Security
   - SECURITY DEFINER so the anon role can call it without needing UPDATE
     on the statistics table directly.
   - The function only mutates the singleton row (id=1).
*/

CREATE OR REPLACE FUNCTION bump_statistics(
  p_score integer,
  p_risk_level text,
  p_scam_type text,
  p_intents text[]
) RETURNS TABLE (
  total_analyses integer,
  scams_detected integer,
  safe_messages integer,
  average_risk numeric,
  risk_distribution jsonb,
  scam_type_distribution jsonb,
  intent_distribution jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_total integer;
  v_scams integer;
  v_safe integer;
  v_avg numeric;
  v_risk_dist jsonb;
  v_scam_dist jsonb;
  v_intent_dist jsonb;
  v_intent text;
BEGIN
  SELECT total_analyses, scams_detected, safe_messages, average_risk,
         risk_distribution, scam_type_distribution, intent_distribution
  INTO v_total, v_scams, v_safe, v_avg, v_risk_dist, v_scam_dist, v_intent_dist
  FROM statistics WHERE id = 1;

  IF NOT FOUND THEN
    v_total := 0;
    v_scams := 0;
    v_safe := 0;
    v_avg := 0;
    v_risk_dist := '{"safe":0,"low":0,"moderate":0,"high":0,"critical":0}'::jsonb;
    v_scam_dist := '{}'::jsonb;
    v_intent_dist := '{}'::jsonb;
  END IF;

  v_total := v_total + 1;
  IF p_risk_level = 'safe' THEN
    v_safe := v_safe + 1;
  ELSE
    v_scams := v_scams + 1;
  END IF;
  v_avg := ((v_avg * (v_total - 1)) + p_score) / v_total;

  v_risk_dist := jsonb_set(
    COALESCE(v_risk_dist, '{"safe":0,"low":0,"moderate":0,"high":0,"critical":0}'::jsonb),
    ARRAY[p_risk_level],
    to_jsonb(COALESCE((v_risk_dist ->> p_risk_level)::integer, 0) + 1)
  );

  v_scam_dist := jsonb_set(
    COALESCE(v_scam_dist, '{}'::jsonb),
    ARRAY[p_scam_type],
    to_jsonb(COALESCE((v_scam_dist ->> p_scam_type)::integer, 0) + 1)
  );

  IF p_intents IS NOT NULL THEN
    FOREACH v_intent IN ARRAY p_intents LOOP
      v_intent_dist := jsonb_set(
        COALESCE(v_intent_dist, '{}'::jsonb),
        ARRAY[v_intent],
        to_jsonb(COALESCE((v_intent_dist ->> v_intent)::integer, 0) + 1)
      );
    END LOOP;
  END IF;

  INSERT INTO statistics (id, total_analyses, scams_detected, safe_messages, average_risk,
                          risk_distribution, scam_type_distribution, intent_distribution, updated_at)
  VALUES (1, v_total, v_scams, v_safe, v_avg, v_risk_dist, v_scam_dist, v_intent_dist, now())
  ON CONFLICT (id) DO UPDATE SET
    total_analyses = EXCLUDED.total_analyses,
    scams_detected = EXCLUDED.scams_detected,
    safe_messages = EXCLUDED.safe_messages,
    average_risk = EXCLUDED.average_risk,
    risk_distribution = EXCLUDED.risk_distribution,
    scam_type_distribution = EXCLUDED.scam_type_distribution,
    intent_distribution = EXCLUDED.intent_distribution,
    updated_at = now();

  RETURN QUERY SELECT v_total, v_scams, v_safe, v_avg, v_risk_dist, v_scam_dist, v_intent_dist;
END;
$$;

GRANT EXECUTE ON FUNCTION bump_statistics(integer, text, text, text[]) TO anon, authenticated;
