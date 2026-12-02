// Contextual action patterns. A topic or an entity alone is never an intent.
import type { IntentHit } from '../lib/types';
import type { PreprocessedText } from './preprocessing';

interface Rule { name: string; weight: number; patterns: RegExp[] }

// Keep punctuation and negation. Do not use preprocessing's emoji-expanded tokens.
export function contextText(pp: PreprocessedText): string {
  return pp.raw.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
}

export function affirmativeText(pp: PreprocessedText): string {
  // Remove only explicit prohibitions on a risky action, not the entire message.
  // A warning followed by a new affirmative request still gets analyzed.
  return contextText(pp).replace(/\b(?:do not|don't|never|must not|should not|shouldn't|not to)\s+(?:ever\s+)?(?:share|send|provide|give|reveal|disclose|forward|tell|read out|pay|transfer|click|open|install|download|enter|submit|buy|scan)\b[^.!?;\n]*?(?=\s+(?:but|however|instead|then|except|unless|and\s+(?:please\s+)?(?:share|send|provide|give|pay|click|install|enter))\b|[.!?;]|$)/g, ' ');
}

const RULES: Rule[] = [
  { name: 'OTP', weight: 65, patterns: [
    /\b(?:share|send|forward|provide|give|tell|read out|reveal|disclose|reply with|text me|message me)\b[^.!?;]{0,75}\b(?:otp(?:s)?|one[- ]time (?:password|code)|verification code|security code|passcode|pin|cvv|password)\b/,
    /\b(?:what is|what's|i need|we need|can i have)\b[^.!?;]{0,45}\b(?:your|the)\s+(?:otp|pin|cvv|password|verification code)\b/,
    /\b(?:otp|verification code|pin|cvv|password)\b[^.!?;]{0,35}\b(?:send it|share it|tell me|reply with it)\b/,
  ]},
  { name: 'Money Request', weight: 16, patterns: [
    /(?:^|[.!?;—:]\s*|\b(?:please|must|need to|have to|kindly|to claim your prize|to receive your reward|you should|can you|could you)\s+)\s*(?:pay|send|transfer|wire|deposit)\b[^.!?;]{0,90}(?:₹|\$|£|€|\b(?:money|cash|fee|funds?|amount|rupees|rs\.?|inr|usd|bitcoin|usdt)\b|\d)/,
    /\b(?:send|transfer|wire|deposit)\s+(?:me\s+|us\s+|the\s+|your\s+)?(?:money|cash|funds)\b/,
    /\b(?:pay|send|transfer|deposit)\s+(?:an?\s+|the\s+)?(?:processing|registration|customs(?: clearance)?|release|activation|verification|advance|security)\s+fee\b/,
  ]},
  { name: 'Advance Fee', weight: 43, patterns: [
    /\b(?:pay|send|transfer|deposit)\b[^.!?;]{0,65}\b(?:processing|registration|customs(?: clearance)?|release|activation|verification|advance|security)\s+fee\b/,
    /\b(?:pay|send|transfer)\b[^.!?;]{0,75}\b(?:to claim|to unlock|to release|to disburse|to receive (?:your|the) (?:prize|reward|loan|subsidy))\b/,
  ]},
  { name: 'Verification', weight: 43, patterns: [
    /\b(?:verify|confirm|update|validate|authenticate)\s+(?:your|the)\s+(?:bank\s+)?(?:account|identity|kyc|card|details)\b[^.!?;]{0,100}\b(?:at|via|using|through|on)\s+(?:this\s+)?(?:link|website|portal|https?:\/\/|[a-z0-9-]+\.[a-z]{2,})/,
    /\b(?:click|open|follow|visit|use)\b[^.!?;]{0,90}\b(?:link|website|portal|https?:\/\/|[a-z0-9-]+\.[a-z]{2,})[^.!?;]{0,80}\b(?:verify|confirm|update|login|log in|claim|kyc)\b/,
    /\b(?:verify|confirm|update)\s+your\s+(?:bank\s+)?(?:account|identity|kyc|card)\b[^.!?;]{0,70}\b(?:avoid suspension|avoid (?:an? )?account block|prevent (?:suspension|closure|blocking))\b/,
    /\b(?:enter|submit|share|send|provide|upload)\s+(?:your\s+|the\s+)?(?:aadhaar|aadhar|pan|card details|bank details|account details|identity documents|personal details)\b/,
  ]},
  { name: 'Threat', weight: 40, patterns: [
    /\b(?:your\s+)?(?:account|card|service|subsidy)\s+(?:will|shall)\s+be\s+(?:blocked|suspended|closed|cancelled|canceled|disabled|deactivated)\b/,
    /\b(?:you will be arrested|legal action will be taken|we will arrest you|i will leak|we will leak|i will expose|we will expose|failure to (?:verify|pay|comply) will|or (?:we|i) will (?:block|report|leak|expose))\b/,
    /\b(?:pay|send|transfer|share|verify)\b[^.!?;]{0,100}\bor\b[^.!?;]{0,60}\b(?:blocked|suspended|arrested|leak|expose|cancelled|legal action)\b/,
  ]},
  { name: 'Remote Access', weight: 38, patterns: [
    /\b(?:install|download|open|run|use)\s+(?:the\s+)?(?:anydesk|teamviewer|quick support|quicksupport|remote (?:access|support) (?:app|tool))\b/,
    /\b(?:share your screen|grant (?:me|us) (?:remote )?access|give (?:me|us) control)\b/,
  ]},
  { name: 'Gift Card', weight: 58, patterns: [
    /\b(?:buy|purchase|send)\b[^.!?;]{0,55}\b(?:gift cards?|itunes cards?|steam cards?|google play cards?)\b[^!;]{0,140}\b(?:send|share|provide|scratch|codes?|reimburse)\b/,
    /\b(?:send|share|provide)\b[^.!?;]{0,55}\b(?:scratch codes?|gift card codes?|voucher codes?)\b/,
  ]},
  { name: 'Investment', weight: 42, patterns: [
    /\b(?:guaranteed\s+(?:daily\s+)?(?:profit|returns?|income)|double (?:your money|it|your investment)|risk[- ]free\s+(?:profit|returns?|investment)|\d{2,}%\s+(?:daily\s+)?(?:return|profit))\b/,
  ]},
  { name: 'Reward', weight: 27, patterns: [
    /\b(?:you (?:have |just )?won|you (?:are|have been) selected)\b[^.!?;]{0,100}\b(?:lottery|prize|jackpot|reward|part[- ]time|work[- ]from[- ]home)\b/,
    /\b(?:claim|unlock|receive)\s+(?:your|the)\s+(?:prize|winnings|reward|subsidy)\b/,
  ]},
  { name: 'Tech Support', weight: 32, patterns: [
    /\b(?:your (?:computer|device|pc) (?:has been |is )?infected|your (?:computer|device|pc) (?:has|contains) (?:a )?virus)\b[^!;]{0,180}\b(?:call|contact|install|download)\b/,
  ]},
];

export function detectIntents(pp: PreprocessedText): IntentHit[] {
  const text = affirmativeText(pp);
  const hits = RULES.flatMap(rule => {
    const evidence = rule.patterns.flatMap(p => { const match = text.match(p); return match ? [match[0].trim()] : []; });
    return evidence.length ? [{ intent: rule.name, weight: rule.weight, evidence: [...new Set(evidence)] }] : [];
  });
  const raw = contextText(pp);
  // Resolve simple references across sentences, without exempting messages
  // containing a genuine-looking OTP notification followed by a demand.
  const indirectOTP = /\b(?:otp|verification code|pin|cvv|password)\b[^;]{0,110}\b(?:share|send|give|tell|forward|reply with)\s+(?:it|that code|the code)\s+(?:to\s+|with\s+)?(?:me|us)\b/.exec(text);
  const exceptionOTP = /\b(?:do not|don't|never)\s+(?:share|send|give|tell)\b[^.!?;]{0,65}\b(?:otp|verification code|pin|cvv|password)\b[^.!?;]{0,50}\b(?:except (?:me|us)|other than (?:me|us))\b/.exec(raw);
  if (!hits.some(h => h.intent === 'OTP') && (indirectOTP || exceptionOTP)) {
    hits.push({ intent: 'OTP', weight: 65, evidence: [(indirectOTP || exceptionOTP)![0]] });
  }
  // An otherwise ordinary money request becomes coercive when paired with
  // an explicit demand for secrecy or a personal emergency appeal.
  if (hits.some(h => h.intent === 'Money Request')) {
    const coercion = /\b(?:do not|don't|never)\s+(?:tell|inform)\s+(?:anyone|your family|your friends|the police|your bank)\b|\b(?:keep (?:this|it) (?:secret|confidential)|this is our secret)\b/.exec(raw);
    if (coercion) hits.push({ intent: 'Concealment', weight: 34, evidence: [coercion[0]] });
  }
  return hits;
}
export const ALL_INTENT_NAMES = RULES.map(r => r.name).concat('Concealment');
