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
  const psychologyHits = detectPsychology(pp);
  const classification = classifyScam(pp, intentHits, psychologyHits);
  const risk = assessRisk(pp, intentHits, psychologyHits);
  const reasoning = generateSummary(
    classification.scamType,
    risk.riskLevel,
    intentHits,
    psychologyHits,
    pp.entities,
  );

  const chartData: ChartData = {
    intents: intentHits.map((h) => ({ label: h.intent, value: h.weight })),
    psychology: psychologyHits.map((h) => ({ label: h.tactic, value: h.weight })),
    riskBreakdown: [
      { label: 'Intents', value: intentHits.reduce((a, h) => a + h.weight, 0) },
      { label: 'Psychology', value: psychologyHits.reduce((a, h) => a + h.weight, 0) },
      {
        label: 'Entities',
        value:
          pp.entities.urls.length * 6 +
          pp.entities.phones.length * 4 +
          pp.entities.currencies.length * 4 +
          pp.entities.emails.length * 2,
      },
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
