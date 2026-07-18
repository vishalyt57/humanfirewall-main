// Psychology Engine
// Detects psychological manipulation tactics used by social engineers:
// fear, urgency, authority, greed, trust, scarcity, isolation, curiosity,
// emotion, reciprocity, loss aversion, social proof.

import type { PsychologyHit } from '../lib/types';
import type { PreprocessedText } from './preprocessing';

interface TacticDef {
  tactic: string;
  weight: number;
  keywords: string[];
  phrases?: string[];
}

const TACTICS: TacticDef[] = [
  {
    tactic: 'Fear',
    weight: 18,
    keywords: ['fear', 'afraid', 'scared', 'danger', 'threat', 'suspend', 'block', 'arrest', 'police', 'legal', 'court', 'lose', 'loss', 'fraud'],
    phrases: ['you will be arrested', 'account will be suspended', 'legal action', 'you will lose', 'criminal case', 'you are in danger'],
  },
  {
    tactic: 'Urgency',
    weight: 17,
    keywords: ['urgent', 'immediately', 'now', 'asap', 'hurry', 'quick', 'expires', 'deadline', 'limited', 'today', 'within hours', 'right now'],
    phrases: ['act now', 'within 24 hours', 'before it expires', 'last chance', 'do it now', 'hurry up', 'right away'],
  },
  {
    tactic: 'Authority',
    weight: 16,
    keywords: ['official', 'government', 'bank', 'manager', 'officer', 'executive', 'department', 'ministry', 'rbi', 'irs', 'police', 'cyber', 'verify', 'authorized'],
    phrases: ['i am calling from', 'this is the bank', 'official notice', 'government official', 'i am from the police', 'authorized officer'],
  },
  {
    tactic: 'Greed',
    weight: 14,
    keywords: ['win', 'prize', 'reward', 'money', 'cash', 'profit', 'return', 'bonus', 'free', 'double', 'guaranteed', 'rich', 'lucky'],
    phrases: ['double your money', 'guaranteed return', 'you have won', 'free cash', 'high profit', 'get rich'],
  },
  {
    tactic: 'Trust',
    weight: 12,
    keywords: ['trust', 'honest', 'genuine', 'verified', 'official', 'safe', 'secure', 'guarantee', 'promise', 'dear', 'friend', 'sir', 'madam'],
    phrases: ['trust me', 'i am genuine', 'verified seller', '100 safe', 'i promise', 'my dear friend'],
  },
  {
    tactic: 'Scarcity',
    weight: 12,
    keywords: ['limited', 'only', 'few', 'stock', 'left', 'last', 'expires', 'today only', 'one time', 'rare', 'first come'],
    phrases: ['only a few left', 'limited time', 'today only', 'one time offer', 'first come first serve', 'only today'],
  },
  {
    tactic: 'Isolation',
    weight: 14,
    keywords: ['secret', 'don\'t tell', 'dont tell', 'confidential', 'private', 'alone', 'only you', 'nobody else', 'hide', 'between us', 'don\'t share'],
    phrases: ['don\'t tell anyone', 'keep it secret', 'between us', 'don\'t share', 'only you can help', 'don\'t inform family'],
  },
  {
    tactic: 'Curiosity',
    weight: 8,
    keywords: ['see', 'check', 'open', 'view', 'reveal', 'surprise', 'secret', 'hidden', 'leaked', 'exposed', 'click', 'discover'],
    phrases: ['click to see', 'open this', 'see what happens', 'you won\'t believe', 'leaked video', 'hidden truth'],
  },
  {
    tactic: 'Emotion',
    weight: 12,
    keywords: ['love', 'miss', 'family', 'child', 'mother', 'father', 'sick', 'hospital', 'accident', 'emergency', 'help', 'please', 'cry', 'death'],
    phrases: ['my mother is sick', 'in the hospital', 'please help me', 'i miss you', 'family emergency', 'my child is sick'],
  },
  {
    tactic: 'Reciprocity',
    weight: 10,
    keywords: ['gift', 'free', 'bonus', 'reward', 'help you', 'favor', 'return', 'because i helped', 'small favor'],
    phrases: ['i helped you', 'return the favor', 'small favor', 'i will give you', 'free gift for you', 'as a reward'],
  },
  {
    tactic: 'Loss Aversion',
    weight: 14,
    keywords: ['lose', 'loss', 'forfeit', 'cancel', 'deactivate', 'expire', 'block', 'discontinue', 'miss out', 'gone'],
    phrases: ['you will lose', 'account will be closed', 'don\'t miss out', 'will be forfeited', 'will be cancelled', 'lose your money'],
  },
  {
    tactic: 'Social Proof',
    weight: 10,
    keywords: ['others', 'everyone', 'many', 'thousands', 'people', 'customers', 'rated', 'reviews', 'trusted by', 'join'],
    phrases: ['thousands have joined', 'everyone is using', 'trusted by millions', '5 star rated', 'many people have', 'join thousands'],
  },
];

export function detectPsychology(pp: PreprocessedText): PsychologyHit[] {
  const hits: PsychologyHit[] = [];
  const text = ` ${pp.normalized} `;
  const tokenSet = new Set(pp.tokens);

  for (const def of TACTICS) {
    const evidence: string[] = [];
    let matched = false;

    for (const phrase of def.phrases ?? []) {
      if (text.includes(phrase)) {
        evidence.push(phrase);
        matched = true;
      }
    }
    for (const kw of def.keywords) {
      if (kw.includes(' ')) {
        if (text.includes(kw)) {
          evidence.push(kw);
          matched = true;
        }
      } else if (tokenSet.has(kw)) {
        evidence.push(kw);
        matched = true;
      }
    }

    if (matched) {
      hits.push({
        tactic: def.tactic,
        weight: def.weight,
        evidence: Array.from(new Set(evidence)).slice(0, 6),
      });
    }
  }

  return hits;
}

export const ALL_TACTIC_NAMES = TACTICS.map((d) => d.tactic);
