// AI Summary Engine
// Generates a plain-English explanation of WHY the conversation is dangerous,
// referencing the detected intents, psychology tactics, and scam type.

import type { IntentHit, PsychologyHit } from '../lib/types';

export function generateSummary(
  scamType: string,
  riskLevel: string,
  intentHits: IntentHit[],
  psychologyHits: PsychologyHit[],
  entities: { urls: string[]; phones: string[]; currencies: string[] },
): string {
  const parts: string[] = [];

  const topIntents = intentHits.slice(0, 3).map((h) => h.intent.toLowerCase());
  const topTactics = psychologyHits.slice(0, 3).map((h) => h.tactic.toLowerCase());

  if (riskLevel === 'safe') {
    return 'No significant psychological manipulation was detected in this conversation. The language does not exhibit the urgency, fear, or authority cues typical of social-engineering attacks. Continue to apply standard caution when sharing personal or financial information.';
  }

  // Opening: scam type + risk level.
  parts.push(
    `This conversation shows strong indicators of a ${scamType.toLowerCase()} and has been classified as ${riskLevel.toUpperCase()} risk.`,
  );

  // Tactics.
  if (topTactics.length > 0) {
    parts.push(
      `The scammer attempts to exploit ${topTactics.join(', ')} to pressure the target into compliance.`,
    );
  }

  // Intents.
  if (topIntents.length > 0) {
    parts.push(
      `Key intents detected include ${topIntents.join(', ')}, which are commonly used to extract sensitive information or money.`,
    );
  }

  // Entities.
  const entitySignals: string[] = [];
  if (entities.urls.length > 0) {
    entitySignals.push(`unverified links (${entities.urls.length})`);
  }
  if (entities.phones.length > 0) {
    entitySignals.push(`off-platform contact numbers (${entities.phones.length})`);
  }
  if (entities.currencies.length > 0) {
    entitySignals.push(`monetary references (${entities.currencies.length})`);
  }
  if (entitySignals.length > 0) {
    parts.push(`The message contains ${entitySignals.join(', ')}, which raises the risk of off-platform fraud.`);
  }

  // Closing: synthesis sentence.
  const leadTactic = topTactics[0] ?? 'manipulation';
  const leadIntent = topIntents[0] ?? 'sensitive requests';
  parts.push(
    `Combined, the ${leadTactic} framing and the ${leadIntent} intent form a classic social-engineering pattern designed to bypass rational decision-making.`,
  );

  return parts.join(' ');
}
