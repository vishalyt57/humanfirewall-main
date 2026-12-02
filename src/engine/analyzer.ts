// Analyzer orchestrator — runs the full detection pipeline and returns an
// AnalysisResult ready for the UI and for persistence.

import { preprocess } from './preprocessing';
import { detectIntents } from './intents';
import { detectPsychology } from './psychology';
import { classifyScam } from './classifier';
import { assessRisk } from './risk';
import { generateSummary } from './summary';
import type { AnalysisResult, ChartData, TimelineEvent } from '../lib/types';

export function analyzeConversation(raw: string): AnalysisResult {
  const pp = preprocess(raw);
  const intentHits = detectIntents(pp);
  const psychologyHits = detectPsychology(pp, intentHits);
  const risk = assessRisk(pp, intentHits, psychologyHits);
  const classification = classifyScam(pp, intentHits, psychologyHits, risk.score);
  const reasoning = generateSummary(
    classification.scamType,
    risk.riskLevel,
    intentHits,
    psychologyHits,
    pp.entities,
  );

  const intentContribution = Math.min(risk.score, intentHits.reduce((a, h) => a + h.weight, 0));
  const chartData: ChartData = {
    intents: intentHits.map((h) => ({ label: h.intent, value: h.weight })),
    psychology: psychologyHits.map((h) => ({ label: h.tactic, value: h.weight })),
    riskBreakdown: [
      { label: 'Intents', value: intentContribution },
      { label: 'Psychology', value: risk.score - intentContribution },
      { label: 'Entities', value: 0 },
    ],
    scamTypeDistribution: [{ label: classification.scamType, value: risk.score }],
  };

  return {
    processedText: pp.normalized,
    score: risk.score,
    confidence: risk.confidence,
    riskLevel: risk.riskLevel,
    scamType: classification.scamType,
    detectedIntents: intentHits.map((h) => h.intent),
    psychologyFlags: psychologyHits.map((h) => h.tactic),
    intentHits,
    psychologyHits,
    reasoning,
    recommendation: risk.recommendation,
    threatTimeline: risk.threatTimeline as TimelineEvent[],
    chartData,
    extractedEntities: pp.entities,
  };
}
