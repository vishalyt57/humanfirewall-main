// Intent Detection Engine
// Detects high-level intents in the conversation: money request, OTP, urgency,
// threat, reward, bank, KYC, investment, crypto, delivery, police, government,
// remote access, gift card, loan, lottery, verification, etc.

import type { IntentHit } from '../lib/types';
import type { PreprocessedText } from './preprocessing';

interface IntentDef {
  name: string;
  weight: number;
  keywords: string[];
  phrases?: string[];
  entityKeys?: (keyof PreprocessedText['entities'])[];
}

const INTENTS: IntentDef[] = [
  {
    name: 'Money Request',
    weight: 18,
    keywords: ['pay', 'payment', 'transfer', 'send money', 'cash', 'fund', 'deposit', 'wire', 'amount', 'rupees', 'rs'],
    phrases: ['send the money', 'transfer now', 'pay immediately', 'pay now', 'wire the money'],
    entityKeys: ['currencies'],
  },
  {
    name: 'OTP',
    weight: 22,
    keywords: ['otp', 'one time password', 'code', 'passcode', 'pin', 'cvv', 'verification code'],
    phrases: ['share the otp', 'tell me the otp', 'otp will expire', 'otp expires', 'enter the otp', 'forward the otp'],
  },
  {
    name: 'Verification',
    weight: 14,
    keywords: ['verify', 'verification', 'authenticate', 'confirm your', 'validate', 'kyc'],
    phrases: ['verify your account', 'confirm your identity', 'complete verification', 'kyc pending'],
  },
  {
    name: 'Urgency',
    weight: 16,
    keywords: ['urgent', 'immediately', 'now', 'asap', 'right away', 'hurry', 'quick', 'soon', 'expires', 'deadline', 'limited time'],
    phrases: ['act now', 'within 24 hours', 'before it expires', 'last chance', 'do it now', 'hurry up'],
  },
  {
    name: 'Threat',
    weight: 20,
    keywords: ['suspend', 'block', 'disable', 'deactivate', 'arrest', 'legal action', 'police', 'court', 'fine', 'penalty', 'lawsuit', 'fraud case', 'discontinue'],
    phrases: ['account will be suspended', 'will be arrested', 'legal action will be taken', 'discontinue service', 'block your account'],
  },
  {
    name: 'Reward',
    weight: 12,
    keywords: ['win', 'winner', 'prize', 'reward', 'gift', 'bonus', 'lucky', 'selected', 'congratulations', 'free'],
    phrases: ['you have won', 'congratulations you have', 'selected for a prize', 'free gift', 'cash reward'],
  },
  {
    name: 'Bank',
    weight: 16,
    keywords: ['bank', 'account', 'card', 'debit', 'credit', 'atm', 'cheque', 'ifsc', 'upi', 'transaction', 'balance', 'statement'],
    phrases: ['bank account', 'debit card', 'credit card', 'account number', 'upi id', 'transaction failed'],
  },
  {
    name: 'KYC',
    weight: 15,
    keywords: ['kyc', 'know your customer', 'pan', 'aadhaar', 'aadhar', 'document', 'identity proof', 'address proof'],
    phrases: ['update kyc', 'kyc verification', 'submit aadhaar', 'pan card required'],
  },
  {
    name: 'Investment',
    weight: 16,
    keywords: ['invest', 'investment', 'trading', 'stock', 'portfolio', 'return', 'profit', 'broker', 'shares', 'mutual fund', 'doubled'],
    phrases: ['double your money', 'guaranteed return', 'high return', 'invest now', 'trading tips', 'low risk high return'],
  },
  {
    name: 'Crypto',
    weight: 16,
    keywords: ['bitcoin', 'crypto', 'ethereum', 'btc', 'eth', 'wallet', 'blockchain', 'mining', 'token', 'usdt', 'binance', 'coinbase', 'metamask'],
    phrases: ['crypto wallet', 'bitcoin investment', 'send bitcoin', 'connect wallet', 'seed phrase'],
  },
  {
    name: 'Delivery',
    weight: 12,
    keywords: ['delivery', 'parcel', 'package', 'courier', 'shipment', 'customs', 'package held', 'fedex', 'dhl', 'tracking'],
    phrases: ['parcel held', 'package held at customs', 'delivery pending', 'courier charge', 'customs fee'],
  },
  {
    name: 'Police',
    weight: 18,
    keywords: ['police', 'cybercrime', 'cyber cell', 'interrogation', 'interrogation', 'complaint', 'fir', 'custody', 'investigation'],
    phrases: ['cyber crime', 'police complaint', 'under investigation', 'cyber cell', 'case filed'],
  },
  {
    name: 'Government',
    weight: 14,
    keywords: ['government', 'income tax', 'gst', 'official', 'ministry', 'department', 'subsidy', 'scheme', 'government scheme'],
    phrases: ['government scheme', 'income tax department', 'official notice', 'subsidy approved'],
  },
  {
    name: 'Remote Access',
    weight: 22,
    keywords: ['anydesk', 'teamviewer', 'remote', 'screen share', 'screen sharing', 'install app', 'support tool', 'quick support'],
    phrases: ['install anydesk', 'install teamviewer', 'share your screen', 'remote access', 'grant access'],
  },
  {
    name: 'Gift Card',
    weight: 16,
    keywords: ['gift card', 'amazon card', 'itunes card', 'google play card', 'steam card', 'voucher', 'redeem code'],
    phrases: ['buy gift card', 'purchase gift card', 'send gift card', 'scratch card', 'redeem voucher'],
  },
  {
    name: 'Loan',
    weight: 14,
    keywords: ['loan', 'emi', 'credit score', 'sanctioned', 'approved loan', 'personal loan', 'instant loan', 'disbursement'],
    phrases: ['loan approved', 'instant loan', 'loan sanctioned', 'processing fee', 'disburse loan'],
  },
  {
    name: 'Lottery',
    weight: 16,
    keywords: ['lottery', 'lucky draw', 'raffle', 'jackpot', 'lucky winner', 'draw', 'winner'],
    phrases: ['won the lottery', 'lucky draw winner', 'jackpot winner', 'lottery result'],
  },
  {
    name: 'Romance',
    weight: 14,
    keywords: ['love', 'darling', 'babe', 'honey', 'sweetheart', 'relationship', 'miss you', 'marry', 'soulmate', 'dear'],
    phrases: ['i love you', 'my darling', 'will you marry me', 'my soulmate', 'send me money for ticket'],
  },
  {
    name: 'Sextortion',
    weight: 20,
    keywords: ['video', 'camera', 'recorded', 'nude', 'private video', 'webcam', 'leaked', 'exposed', 'explicit'],
    phrases: ['recorded you', 'private video', 'leaked video', 'webcam footage', 'i have your video'],
  },
  {
    name: 'Tech Support',
    weight: 16,
    keywords: ['microsoft', 'windows', 'support', 'virus', 'malware', 'hacked', 'security alert', 'pop-up', 'error code', 'tech support'],
    phrases: ['your computer is infected', 'microsoft support', 'windows support', 'virus detected', 'call support'],
  },
];

export function detectIntents(pp: PreprocessedText): IntentHit[] {
  const hits: IntentHit[] = [];
  const text = ` ${pp.normalized} `;
  const tokenSet = new Set(pp.tokens);

  for (const def of INTENTS) {
    const evidence: string[] = [];
    let matched = false;

    for (const phrase of def.phrases ?? []) {
      if (text.includes(` ${phrase} `) || text.includes(phrase)) {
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
    for (const key of def.entityKeys ?? []) {
      const ents = pp.entities[key];
      if (ents && ents.length > 0) {
        evidence.push(`${key}: ${ents.slice(0, 2).join(', ')}`);
        matched = true;
      }
    }

    if (matched) {
      hits.push({
        intent: def.name,
        weight: def.weight,
        evidence: Array.from(new Set(evidence)).slice(0, 6),
      });
    }
  }

  return hits;
}

export const ALL_INTENT_NAMES = INTENTS.map((d) => d.name);
