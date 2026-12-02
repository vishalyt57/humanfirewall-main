// Explain observed evidence without asserting sender authenticity or criminal intent.
import type { IntentHit, PsychologyHit } from '../lib/types';

export function generateSummary(
  scamType: string, riskLevel: string, intentHits: IntentHit[], psychologyHits: PsychologyHit[],
  _entities: { urls: string[]; phones: string[]; currencies: string[] },
): string {
  if (riskLevel === 'safe') {
    return intentHits.length
      ? 'A possible ordinary request was detected, but there is insufficient evidence of manipulation. The sender has not been verified. Confirm unfamiliar requests independently.'
      : 'No affirmative request for sensitive information, coercive demand, or other supported manipulation pattern was detected. Notifications and security advice do not increase risk by themselves. This does not verify the sender or guarantee safety.';
  }
  const actions = intentHits.map(h => h.intent.toLowerCase()).join(', ');
  const tactics = psychologyHits.map(h => h.tactic.toLowerCase()).join(', ');
  return `The text contains ${actions} patterns and is assessed as ${riskLevel.toUpperCase()} risk. Possible category: ${scamType}. ${tactics ? `Supporting manipulation cues: ${tactics}. ` : ''}These are contextual rule-based indicators, not proof of fraud. Verify requests through an independently trusted channel.`;
}
