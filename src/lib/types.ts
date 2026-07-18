// Core type definitions for the HumanFirewall detection pipeline.

export type RiskLevel = 'safe' | 'low' | 'moderate' | 'high' | 'critical';

export interface IntentHit {
  intent: string;
  weight: number;
  evidence: string[];
}

export interface PsychologyHit {
  tactic: string;
  weight: number;
  evidence: string[];
}

export interface TimelineEvent {
  time: string;
  event: string;
  severity: 'info' | 'warning' | 'danger';
}

export interface ChartData {
  intents: { label: string; value: number }[];
  psychology: { label: string; value: number }[];
  riskBreakdown: { label: string; value: number }[];
  scamTypeDistribution: { label: string; value: number }[];
}

export interface AnalysisResult {
  processedText: string;
  score: number;
  confidence: number;
  riskLevel: RiskLevel;
  scamType: string;
  detectedIntents: string[];
  psychologyFlags: string[];
  intentHits: IntentHit[];
  psychologyHits: PsychologyHit[];
  reasoning: string;
  recommendation: string;
  threatTimeline: TimelineEvent[];
  chartData: ChartData;
  extractedEntities: {
    urls: string[];
    emails: string[];
    phones: string[];
    numbers: string[];
    currencies: string[];
  };
}

export interface AnalysisRecord {
  id: string;
  conversation: string;
  processed_text: string | null;
  score: number;
  confidence: number;
  risk_level: RiskLevel;
  scam_type: string;
  detected_intents: string[];
  psychology_flags: string[];
  reasoning: string;
  recommendation: string;
  threat_timeline: TimelineEvent[];
  chart_data: ChartData;
  created_at: string;
}
