// Manipulation patterns are evaluated only alongside a detected action.
import type { IntentHit, PsychologyHit } from '../lib/types';
import type { PreprocessedText } from './preprocessing';
import { affirmativeText, contextText, detectIntents } from './intents';

const TACTICS: { tactic: string; weight: number; patterns: RegExp[] }[] = [
  { tactic: 'Fear', weight: 16, patterns: [/\b(?:will be (?:arrested|suspended|blocked|closed|cancelled|canceled)|legal action|i will leak|failure to (?:verify|pay|comply) will)\b/] },
  { tactic: 'Urgency', weight: 15, patterns: [/\b(?:act (?:now|fast)|pay (?:now|immediately)|do it now|within \d+ hours|last chance|please hurry|urgently|this is urgent|(?:share|send|provide|verify|transfer)\b[^.!?;]{0,45}\b(?:immediately|right now))\b/] },
  { tactic: 'Authority', weight: 12, patterns: [/\b(?:this is (?:the|your) (?:state bank|bank|hr department|police)|official notice from the ministry|i am (?:calling )?from (?:the bank|the police|microsoft))\b/] },
  { tactic: 'Greed', weight: 13, patterns: [/\b(?:guaranteed (?:daily )?(?:profit|returns?)|double (?:your money|it)|claim your prize|you have won)\b/] },
  { tactic: 'Trust', weight: 9, patterns: [/\b(?:trust me|i am genuine|i promise (?:you|to)|i will reimburse you)\b/] },
  { tactic: 'Scarcity', weight: 10, patterns: [/\b(?:limited (?:time offer|slots left)|only \d+ (?:spots|slots) left|first \d+ people only|last chance)\b/] },
  { tactic: 'Isolation', weight: 16, patterns: [/\b(?:do not|don't|never)\s+(?:tell|inform|contact)\s+(?:anyone|your family|your friends|the police|your bank)\b|\b(?:keep (?:this|it) (?:secret|confidential)|this is our secret|between us only)\b/] },
  { tactic: 'Emotion', weight: 12, patterns: [/\b(?:my mother is sick|my child is sick|family emergency|need .{0,45} for (?:her|his|their) surgery|i love you.{0,50}marry you)\b/] },
  { tactic: 'Loss Aversion', weight: 12, patterns: [/\b(?:forfeit your winnings|will cancel the subsidy|you will lose your money|permanent account block)\b/] },
  { tactic: 'Social Proof', weight: 8, patterns: [/\b(?:thousands have joined|everyone is making money|trusted by millions)\b/] },
];

export function detectPsychology(pp: PreprocessedText, intents: IntentHit[] = detectIntents(pp)): PsychologyHit[] {
  if (!intents.length) return [];
  return TACTICS.flatMap(rule => {
    const text = rule.tactic === 'Isolation' ? contextText(pp) : affirmativeText(pp);
    const evidence = rule.patterns.flatMap(p => { const m = text.match(p); return m ? [m[0]] : []; });
    return evidence.length ? [{ tactic: rule.tactic, weight: rule.weight, evidence }] : [];
  });
}
export const ALL_TACTIC_NAMES = TACTICS.map(r => r.tactic);
