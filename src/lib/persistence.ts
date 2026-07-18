// Data access layer — saves analyses to Supabase and updates aggregate stats.
// Falls back to localStorage when Supabase is unavailable so the app still works.

import { supabase, isSupabaseConfigured } from './supabase';
import type { AnalysisResult, AnalysisRecord, RiskLevel } from './types';

const LOCAL_KEY = 'humanfirewall:history';
const STATS_KEY = 'humanfirewall:stats';

export interface SavedAnalysis {
  id: string;
  created_at: string;
  conversation: string;
  score: number;
  confidence: number;
  risk_level: RiskLevel;
  scam_type: string;
  detected_intents: string[];
  psychology_flags: string[];
  reasoning: string;
  recommendation: string;
}

function toRecord(result: AnalysisResult, conversation: string, id: string, createdAt: string): SavedAnalysis {
  return {
    id,
    created_at: createdAt,
    conversation,
    score: result.score,
    confidence: result.confidence,
    risk_level: result.riskLevel,
    scam_type: result.scamType,
    detected_intents: result.detectedIntents,
    psychology_flags: result.psychologyFlags,
    reasoning: result.reasoning,
    recommendation: result.recommendation,
  };
}

interface LocalStats {
  total_analyses: number;
  scams_detected: number;
  safe_messages: number;
  average_risk: number;
  risk_distribution: Record<RiskLevel, number>;
  scam_type_distribution: Record<string, number>;
  intent_distribution: Record<string, number>;
}

function emptyStats(): LocalStats {
  return {
    total_analyses: 0,
    scams_detected: 0,
    safe_messages: 0,
    average_risk: 0,
    risk_distribution: { safe: 0, low: 0, moderate: 0, high: 0, critical: 0 },
    scam_type_distribution: {},
    intent_distribution: {},
  };
}

function readLocalStats(): LocalStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return emptyStats();
    return { ...emptyStats(), ...JSON.parse(raw) };
  } catch {
    return emptyStats();
  }
}

function writeLocalStats(s: LocalStats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

function readLocalHistory(): SavedAnalysis[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedAnalysis[];
  } catch {
    return [];
  }
}

function writeLocalHistory(items: SavedAnalysis[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, 500)));
  } catch {
    // ignore
  }
}

function mergeStats(prev: LocalStats, result: AnalysisResult): LocalStats {
  const next: LocalStats = {
    total_analyses: prev.total_analyses + 1,
    scams_detected: prev.scams_detected + (result.riskLevel === 'safe' ? 0 : 1),
    safe_messages: prev.safe_messages + (result.riskLevel === 'safe' ? 1 : 0),
    average_risk:
      (prev.average_risk * prev.total_analyses + result.score) / (prev.total_analyses + 1),
    risk_distribution: { ...prev.risk_distribution },
    scam_type_distribution: { ...prev.scam_type_distribution },
    intent_distribution: { ...prev.intent_distribution },
  };
  next.risk_distribution[result.riskLevel] = (next.risk_distribution[result.riskLevel] ?? 0) + 1;
  next.scam_type_distribution[result.scamType] =
    (next.scam_type_distribution[result.scamType] ?? 0) + 1;
  for (const intent of result.detectedIntents) {
    next.intent_distribution[intent] = (next.intent_distribution[intent] ?? 0) + 1;
  }
  next.average_risk = Number(next.average_risk.toFixed(2));
  return next;
}

export async function saveAnalysis(
  conversation: string,
  result: AnalysisResult,
): Promise<SavedAnalysis | null> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('analyses').insert({
        id,
        conversation,
        processed_text: result.processedText,
        score: result.score,
        confidence: result.confidence,
        risk_level: result.riskLevel,
        scam_type: result.scamType,
        detected_intents: result.detectedIntents,
        psychology_flags: result.psychologyFlags,
        reasoning: result.reasoning,
        recommendation: result.recommendation,
        threat_timeline: result.threatTimeline,
        chart_data: result.chartData,
      });
      if (error) throw error;

      // Update aggregate statistics server-side via SECURITY DEFINER RPC.
      const { error: rpcError } = await supabase.rpc('bump_statistics', {
        p_score: result.score,
        p_risk_level: result.riskLevel,
        p_scam_type: result.scamType,
        p_intents: result.detectedIntents,
      });
      if (rpcError) {
        // Fallback: client-side stats update if RPC is unavailable.
        const { data } = await supabase
          .from('statistics')
          .select('*')
          .eq('id', 1)
          .maybeSingle();
        const prev: LocalStats = data
          ? {
              ...emptyStats(),
              total_analyses: data.total_analyses,
              scams_detected: data.scams_detected,
              safe_messages: data.safe_messages,
              average_risk: Number(data.average_risk),
              risk_distribution: { ...emptyStats().risk_distribution, ...((data.risk_distribution ?? {}) as Record<string, number>) },
              scam_type_distribution: ((data.scam_type_distribution ?? {}) as Record<string, number>),
              intent_distribution: ((data.intent_distribution ?? {}) as Record<string, number>),
            }
          : emptyStats();
        const merged = mergeStats(prev, result);
        await supabase.from('statistics').upsert({
          id: 1,
          total_analyses: merged.total_analyses,
          scams_detected: merged.scams_detected,
          safe_messages: merged.safe_messages,
          average_risk: merged.average_risk,
          risk_distribution: merged.risk_distribution,
          scam_type_distribution: merged.scam_type_distribution,
          intent_distribution: merged.intent_distribution,
        });
      }
    } catch (err) {
      console.warn('Supabase save failed, falling back to local storage', err);
      const local = readLocalHistory();
      const record = toRecord(result, conversation, id, createdAt);
      writeLocalHistory([record, ...local]);
      const stats = mergeStats(readLocalStats(), result);
      writeLocalStats(stats);
    }
  } else {
    const local = readLocalHistory();
    const record = toRecord(result, conversation, id, createdAt);
    writeLocalHistory([record, ...local]);
    const stats = mergeStats(readLocalStats(), result);
    writeLocalStats(stats);
  }

  return toRecord(result, conversation, id, createdAt);
}

export async function fetchHistory(limit = 100): Promise<SavedAnalysis[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .select(
          'id, created_at, conversation, score, confidence, risk_level, scam_type, detected_intents, psychology_flags, reasoning, recommendation',
        )
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      if (data && data.length > 0) return data as SavedAnalysis[];
    } catch (err) {
      console.warn('Supabase fetch failed, falling back to local storage', err);
    }
  }
  return readLocalHistory().slice(0, limit);
}

export async function deleteAnalysis(id: string): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('analyses').delete().eq('id', id);
      if (error) throw error;
      return;
    } catch (err) {
      console.warn('Supabase delete failed, falling back to local storage', err);
    }
  }
  const local = readLocalHistory().filter((a) => a.id !== id);
  writeLocalHistory(local);
}

export async function fetchStats(): Promise<LocalStats> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('statistics')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      if (error) throw error;
      if (data) {
        return {
          total_analyses: data.total_analyses,
          scams_detected: data.scams_detected,
          safe_messages: data.safe_messages,
          average_risk: Number(data.average_risk),
          risk_distribution: { ...emptyStats().risk_distribution, ...((data.risk_distribution ?? {}) as Record<string, number>) },
          scam_type_distribution: ((data.scam_type_distribution ?? {}) as Record<string, number>),
          intent_distribution: ((data.intent_distribution ?? {}) as Record<string, number>),
        };
      }
    } catch (err) {
      console.warn('Supabase stats fetch failed, falling back to local storage', err);
    }
  }
  return readLocalStats();
}

export async function fetchFullAnalysis(id: string): Promise<AnalysisRecord | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      if (data) return data as AnalysisRecord;
    } catch (err) {
      console.warn('Supabase fetch failed', err);
    }
  }
  return null;
}

export type { LocalStats };
