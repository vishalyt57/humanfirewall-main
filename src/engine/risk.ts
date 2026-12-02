// Risk Engine
// Combines intent + psychology signals into a weighted 0-100 risk score,
// assigns a risk level, and produces a confidence value and recommendation.

import type { IntentHit, PsychologyHit, RiskLevel, TimelineEvent } from '../lib/types';
import type { PreprocessedText } from './preprocessing';

export interface RiskAssessment {
  score: number;
  riskLevel: RiskLevel;
  confidence: number;
  recommendation: string;
  threatTimeline: TimelineEvent[];
}

export function riskLevelFromScore(score: number): RiskLevel {
  if (score <= 20) return 'safe';
  if (score <= 40) return 'low';
  if (score <= 60) return 'moderate';
  if (score <= 80) return 'high';
  return 'critical';
}

const RECOMMENDATIONS: Record<RiskLevel, string> = {
  safe: 'No significant risky action detected in this text. This does not verify the sender. Continue normal caution and never share OTPs, PINs, or passwords with anyone.',
  low: 'Minor manipulation signals present. Verify the sender through an official channel before taking any action. Do not click unfamiliar links.',
  moderate: 'Multiple manipulation tactics detected. Stop and verify independently. Do not share personal or financial information. Contact the official helpline using a verified number.',
  high: 'Strong psychological manipulation detected. Do not respond, pay, or share any information. Report this conversation to the cybercrime helpline (1930 in India) and block the sender.',
  critical: 'Severe scam pattern detected. Cease all contact immediately. If money was shared, contact your bank and file a cybercrime report at cybercrime.gov.in. Preserve all evidence.',
};

function buildTimeline(
  intentHits: IntentHit[],
  psychologyHits: PsychologyHit[],
  entities: PreprocessedText['entities'],
): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  const now = new Date();

  const push = (offset: number, event: string, severity: TimelineEvent['severity']) => {
    const t = new Date(now.getTime() - offset * 1000);
    events.push({
      time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      event,
      severity,
    });
  };

  // Order: entities first (factual), then intents (tactical), then psychology (manipulation).
  let offset = 60;
  if (entities.urls.length > 0) {
    push(offset, `Unverified link extracted: ${entities.urls[0]}`, 'info');
    offset += 10;
  }
  if (entities.phones.length > 0) {
    push(offset, `Phone number extracted: ${entities.phones[0]}`, 'info');
    offset += 10;
  }
  if (entities.currencies.length > 0) {
    push(offset, `Money reference: ${entities.currencies.slice(0, 2).join(', ')}`, 'info');
    offset += 10;
  }
  for (const h of intentHits.slice(0, 5)) {
    push(offset, `Intent: ${h.intent}`, h.weight >= 18 ? 'danger' : 'warning');
    offset += 10;
  }
  for (const h of psychologyHits.slice(0, 5)) {
    push(offset, `Tactic: ${h.tactic}`, h.weight >= 16 ? 'danger' : 'warning');
    offset += 10;
  }
  return events.reverse();
}

export function assessRisk(
  pp: PreprocessedText,
  intentHits: IntentHit[],
  psychologyHits: PsychologyHit[],
): RiskAssessment {
  const intentSum = intentHits.reduce((acc, h) => acc + h.weight, 0);
  const psychSum = psychologyHits.reduce((acc, h) => acc + h.weight, 0);

  // Entity extraction is informational; it never increases risk.
  // Psychology is supporting evidence only. No risky action => no risk score.
  const score = Math.min(100, Math.round(intentSum + (intentHits.length ? Math.min(35, psychSum) : 0)));
  const riskLevel = riskLevelFromScore(score);
  // Heuristic signal-strength estimate, not a calibrated model probability.
  const confidence = intentHits.length ? Math.min(0.9, 0.45 + intentHits.length * 0.08 + psychologyHits.length * 0.04) : 0.6;

  const threatTimeline = buildTimeline(intentHits, psychologyHits, pp.entities);

  return {
    score,
    riskLevel,
    confidence: Number(confidence.toFixed(3)),
    recommendation: RECOMMENDATIONS[riskLevel],
    threatTimeline,
  };
}
