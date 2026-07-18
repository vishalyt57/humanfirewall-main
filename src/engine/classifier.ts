// Scam Classification Engine
// Maps detected intents + psychology tactics + keyword signals to a scam type.

import type { IntentHit } from '../lib/types';
import type { PsychologyHit } from '../lib/types';
import type { PreprocessedText } from './preprocessing';

export interface ScamClassification {
  scamType: string;
  confidence: number;
  signals: string[];
}

interface ScamDef {
  name: string;
  intents: string[];
  keywords: string[];
  minIntents?: number;
}

const SCAM_TYPES: ScamDef[] = [
  {
    name: 'Bank Scam',
    intents: ['Bank', 'Money Request', 'OTP', 'Verification'],
    keywords: ['bank', 'account', 'debit', 'credit', 'upi', 'ifsc', 'cheque', 'transaction'],
  },
  {
    name: 'UPI Scam',
    intents: ['Money Request', 'OTP', 'Bank'],
    keywords: ['upi', 'gpay', 'phonepe', 'paytm', 'bhim', 'upi id', 'scan qr', 'payment link'],
  },
  {
    name: 'Investment Scam',
    intents: ['Investment', 'Reward', 'Urgency'],
    keywords: ['invest', 'trading', 'return', 'profit', 'broker', 'stock', 'portfolio', 'doubled'],
  },
  {
    name: 'Crypto Scam',
    intents: ['Crypto', 'Investment', 'Remote Access'],
    keywords: ['bitcoin', 'crypto', 'ethereum', 'wallet', 'binance', 'metamask', 'seed phrase', 'usdt'],
  },
  {
    name: 'Courier Scam',
    intents: ['Delivery', 'Money Request', 'Threat'],
    keywords: ['parcel', 'courier', 'package', 'customs', 'fedex', 'dhl', 'shipment', 'delivery'],
  },
  {
    name: 'Lottery Scam',
    intents: ['Lottery', 'Reward', 'Money Request'],
    keywords: ['lottery', 'lucky draw', 'jackpot', 'winner', 'prize', 'raffle'],
  },
  {
    name: 'Job Scam',
    intents: ['Money Request', 'Reward', 'Verification'],
    keywords: ['job', 'work from home', 'part time', 'salary', 'hiring', 'recruitment', 'task', 'commission', 'data entry'],
  },
  {
    name: 'Romance Scam',
    intents: ['Romance', 'Money Request', 'Emotion'],
    keywords: ['love', 'darling', 'soulmate', 'relationship', 'miss you', 'marry', 'dating'],
  },
  {
    name: 'Identity Theft',
    intents: ['KYC', 'Verification', 'Remote Access'],
    keywords: ['aadhaar', 'pan', 'identity', 'document', 'kyc', 'personal details', 'ssn'],
  },
  {
    name: 'Government Scam',
    intents: ['Government', 'Threat', 'Verification'],
    keywords: ['government', 'income tax', 'rbi', 'gst', 'scheme', 'subsidy', 'ministry', 'official'],
  },
  {
    name: 'Tech Support Scam',
    intents: ['Tech Support', 'Remote Access', 'Threat'],
    keywords: ['microsoft', 'windows', 'virus', 'malware', 'support', 'hacked', 'pop-up', 'error code'],
  },
  {
    name: 'Gift Card Scam',
    intents: ['Gift Card', 'Money Request', 'Reward'],
    keywords: ['gift card', 'amazon card', 'itunes card', 'google play card', 'steam card', 'voucher', 'redeem'],
  },
  {
    name: 'Loan Scam',
    intents: ['Loan', 'Money Request', 'Verification'],
    keywords: ['loan', 'emi', 'sanctioned', 'processing fee', 'instant loan', 'credit score', 'disbursement'],
  },
  {
    name: 'Sextortion',
    intents: ['Sextortion', 'Threat', 'Isolation'],
    keywords: ['webcam', 'recorded', 'private video', 'leaked', 'nude', 'explicit', 'camera'],
  },
];

export function classifyScam(
  pp: PreprocessedText,
  intentHits: IntentHit[],
  _psychologyHits: PsychologyHit[],
): ScamClassification {
  const intentNames = new Set(intentHits.map((h) => h.intent));
  const text = ` ${pp.normalized} `;
  const tokenSet = new Set(pp.tokens);

  let best: { name: string; score: number; signals: string[] } = {
    name: 'Unknown Scam',
    score: 0,
    signals: [],
  };

  for (const def of SCAM_TYPES) {
    let score = 0;
    const signals: string[] = [];

    for (const intent of def.intents) {
      if (intentNames.has(intent)) {
        score += 2;
        signals.push(`intent:${intent}`);
      }
    }
    for (const kw of def.keywords) {
      if (kw.includes(' ')) {
        if (text.includes(kw)) {
          score += 1;
          signals.push(`kw:${kw}`);
        }
      } else if (tokenSet.has(kw)) {
        score += 1;
        signals.push(`kw:${kw}`);
      }
    }

    if (score > best.score) {
      best = { name: def.name, score, signals };
    }
  }

  // Confidence: how dominant the best match is. Scale 0..1.
  const totalIntentMatches = best.signals.filter((s) => s.startsWith('intent:')).length;
  const confidence = Math.min(1, (best.score / 8) * (0.5 + totalIntentMatches * 0.2));

  return {
    scamType: best.score === 0 ? 'Unknown Scam' : best.name,
    confidence: Number.isFinite(confidence) ? Number(confidence.toFixed(3)) : 0,
    signals: best.signals.slice(0, 8),
  };
}

export const ALL_SCAM_TYPES = SCAM_TYPES.map((s) => s.name).concat(['Unknown Scam']);
