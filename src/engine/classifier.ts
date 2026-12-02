// Scenario classification never adds risk. It requires a suspicious action first.
import type { IntentHit, PsychologyHit } from '../lib/types';
import type { PreprocessedText } from './preprocessing';
import { contextText } from './intents';

export interface ScamClassification { scamType: string; confidence: number; signals: string[] }
export const ALL_SCAM_TYPES = ['Bank Scam', 'UPI Scam', 'Investment Scam', 'Crypto Scam', 'Courier Scam', 'Lottery Scam', 'Job Scam', 'Romance Scam', 'Identity Theft', 'Government Scam', 'Tech Support Scam', 'Gift Card Scam', 'Loan Scam', 'Sextortion', 'Unknown Scam', 'No Scam Detected'];

export function classifyScam(pp: PreprocessedText, hits: IntentHit[], _psychologyHits: PsychologyHit[], score = 100): ScamClassification {
  const t = contextText(pp);
  const has = (name: string) => hits.some(h => h.intent === name);
  const result = (scamType: string): ScamClassification => ({ scamType, confidence: 0, signals: hits.map(h => `intent:${h.intent}`) });
  if (!hits.length || score <= 20) return result('No Scam Detected');
  if (has('Threat') && /\b(?:recorded you|private video|webcam|leak the video)\b/.test(t)) return result('Sextortion');
  if (has('Gift Card')) return result('Gift Card Scam');
  if (has('Tech Support') || (has('Remote Access') && /\b(?:microsoft|windows|virus|computer is infected)\b/.test(t))) return result('Tech Support Scam');
  if ((has('Advance Fee') || has('Money Request')) && /\b(?:parcel|customs|courier|fedex|dhl)\b/.test(t)) return result('Courier Scam');
  if ((has('Reward') || has('Advance Fee')) && /\b(?:lottery|jackpot|winnings|lucky draw)\b/.test(t)) return result('Lottery Scam');
  if ((has('Money Request') || has('Advance Fee') || has('Reward')) && /\b(?:job|work[- ]from[- ]home|daily tasks|recruitment)\b/.test(t)) return result('Job Scam');
  if ((has('Advance Fee') || has('Verification')) && /\b(?:loan|disburse|disbursement)\b/.test(t)) return result('Loan Scam');
  if ((has('Verification') || has('Advance Fee') || has('Threat')) && /\b(?:subsidy|pm kisan|government scheme|ministry of finance)\b/.test(t)) return result('Government Scam');
  if ((has('Investment') || has('Money Request')) && /\b(?:bitcoin|crypto|binance|usdt|ethereum)\b/.test(t)) return result('Crypto Scam');
  if (has('Investment')) return result('Investment Scam');
  if (has('Money Request') && /\b(?:i love you|my darling|my soulmate|marry you|miss you)\b/.test(t)) return result('Romance Scam');
  if ((has('OTP') || has('Money Request') || has('Verification')) && /\b(?:upi|gpay|phonepe|paytm|scan qr)\b/.test(t)) return result('UPI Scam');
  if ((has('OTP') || has('Verification') || has('Threat')) && /\b(?:bank|account|otp|debit card|credit card|cvv|pin)\b/.test(t)) return result('Bank Scam');
  if (has('OTP') || has('Verification')) return result('Identity Theft');
  return result('Unknown Scam');
}
