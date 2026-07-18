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
  safe: 'No significant manipulation detected. Continue normal caution and never share OTPs, PINs, or passwords with anyone.',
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
    push(offset, `Suspicious link detected: ${entities.urls[0]}`, 'warning');
    offset += 10;
  }
  if (entities.phones.length > 0) {
    push(offset, `Phone number extracted: ${entities.phones[0]}`, 'info');
    offset += 10;
  }
  if (entities.currencies.length > 0) {
    push(offset, `Money reference: ${entities.currencies.slice(0, 2).join(', ')}`, 'warning');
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

  // Entity bonuses — URLs, phones, and currencies in a manipulation context raise risk.
  let entityBonus = 0;
  if (pp.entities.urls.length > 0) entityBonus += 6 * Math.min(pp.entities.urls.length, 2);
  if (pp.entities.phones.length > 0) entityBonus += 4;
  if (pp.entities.currencies.length > 0) entityBonus += 4;
  if (pp.entities.emails.length > 0) entityBonus += 2;

  // Combined weighted score. Intents weighted slightly higher than psychology.
  const raw = intentSum * 1.2 + psychSum * 0.9 + entityBonus;

  // Normalize to 0..100 with a soft cap.
  const score = Math.max(0, Math.min(100, Math.round(raw * 1.1)));
  const riskLevel = riskLevelFromScore(score);

  // Confidence: based on signal density vs. text length, capped.
  const signalCount = intentHits.length + psychologyHits.length;
  const lenFactor = Math.min(1, pp.tokens.length / 40);
  const confidence = Math.min(
    0.99,
    Math.max(0.15, (0.35 + signalCount * 0.08) * (0.5 + lenFactor * 0.5)),
  );

  const threatTimeline = buildTimeline(intentHits, psychologyHits, pp.entities);

  return {
    score,
    riskLevel,
    confidence: Number(confidence.toFixed(3)),
    recommendation: RECOMMENDATIONS[riskLevel],
    threatTimeline,
  };
}
