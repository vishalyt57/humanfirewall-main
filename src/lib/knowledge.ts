// Knowledge Base
// Curated examples of scam and safe conversations, plus psychology and intent
// pattern descriptions used by the Research page and example picker.

export interface KnowledgeExample {
  id: string;
  label: string;
  category: string;
  scamType: string;
  text: string;
  isScam: boolean;
}

export const EXAMPLE_CONVERSATIONS: KnowledgeExample[] = [
  {
    id: 'bank-otp',
    label: 'Bank OTP Fraud',
    category: 'Bank Scam',
    scamType: 'Bank Scam',
    isScam: true,
    text: 'Hello, this is the State Bank of India verification department. Your account will be suspended within 24 hours due to suspicious activity. To prevent this, please share the OTP you just received on your phone. This is urgent — failure to verify will result in permanent account block and legal action.',
  },
  {
    id: 'parcel-courier',
    label: 'Courier / Customs Scam',
    category: 'Courier Scam',
    scamType: 'Courier Scam',
    isScam: true,
    text: 'Your FedEx parcel containing a iPhone 15 Pro and $50,000 USD is held at customs. To release the parcel, you must pay a customs clearance fee of ₹15,000 immediately. Pay now to https://fedex-customs-claim.com before the parcel is returned. Do not tell anyone about this delivery.',
  },
  {
    id: 'lottery',
    label: 'Lottery Winner Scam',
    category: 'Lottery Scam',
    scamType: 'Lottery Scam',
    isScam: true,
    text: 'CONGRATULATIONS! You have won the Google UK Lottery 2025 worth $850,000 USD. Your lucky number was selected. To claim your prize, pay a processing fee of ₹25,000 via UPI to claim@lottery-uk.com. This is a limited time offer — claim within 24 hours or forfeit your winnings.',
  },
  {
    id: 'crypto-invest',
    label: 'Crypto Investment Scam',
    category: 'Crypto Scam',
    scamType: 'Crypto Scam',
    isScam: true,
    text: 'Bro, I made 300% return last month trading Bitcoin. Join my VIP group — guaranteed daily profit. Send $500 to my Binance wallet and I will double it in 3 days. Limited slots left, act fast. Download AnyDesk so I can set up your trading account.',
  },
  {
    id: 'tech-support',
    label: 'Tech Support Scam',
    category: 'Tech Support Scam',
    scamType: 'Tech Support Scam',
    isScam: true,
    text: 'Microsoft Windows Security Alert: Your computer has been infected with a virus. Do not shut down. Call Microsoft Support immediately at +1-800-555-0199. A technician will install AnyDesk to remove the malware. Your data is at risk — act now.',
  },
  {
    id: 'romance',
    label: 'Romance Scam',
    category: 'Romance Scam',
    scamType: 'Romance Scam',
    isScam: true,
    text: 'My darling, I miss you so much. I love you and want to marry you. But my mother is sick in the hospital and I need ₹40,000 for her surgery. Please send the money via Western Union. Don\'t tell your family about us — this is our secret. I will come to you soon, my soulmate.',
  },
  {
    id: 'job',
    label: 'Job / Task Scam',
    category: 'Job Scam',
    scamType: 'Job Scam',
    isScam: true,
    text: 'Congratulations! You are selected for a part-time work-from-home job paying ₹50,000/week. Just complete daily tasks and earn commission. Pay a ₹999 registration fee to start. First 50 people only — limited time offer. Join our Telegram group now.',
  },
  {
    id: 'gift-card',
    label: 'Gift Card Scam',
    category: 'Gift Card Scam',
    scamType: 'Gift Card Scam',
    isScam: true,
    text: 'This is the HR department. I need a favor urgently — please buy 5 Amazon gift cards of ₹5,000 each and send me the scratch codes. I will reimburse you tomorrow. Keep this confidential, I am in a meeting and cannot talk. Please hurry.',
  },
  {
    id: 'sextortion',
    label: 'Sextortion Email',
    category: 'Sextortion',
    scamType: 'Sextortion',
    isScam: true,
    text: 'I recorded you through your webcam while you were watching adult content. I have your private video and your contact list. Send $2,000 in Bitcoin to bc1qxyz within 48 hours or I will leak the video to your family and friends. Do not ignore this.',
  },
  {
    id: 'loan',
    label: 'Loan Approval Scam',
    category: 'Loan Scam',
    scamType: 'Loan Scam',
    isScam: true,
    text: 'Your personal loan of ₹5,00,000 has been sanctioned! Instant approval, no CIBIL check. Pay a processing fee of ₹2,500 to disburse the loan. Limited time offer — disbursement within 24 hours. Share your Aadhaar and PAN to complete verification.',
  },
  {
    id: 'gov-scheme',
    label: 'Government Scheme Scam',
    category: 'Government Scam',
    scamType: 'Government Scam',
    isScam: true,
    text: 'Official notice from the Ministry of Finance: Your PM Kisan subsidy of ₹8,000 has been approved. To receive the amount, verify your bank account at pmkisan-verify-portal.com within 24 hours. Failure to verify will cancel the subsidy. This is an official government message.',
  },
  {
    id: 'safe-bank',
    label: 'Genuine Bank SMS',
    category: 'Safe',
    scamType: 'No Scam Detected',
    isScam: false,
    text: 'Dear Customer, your account ending 4521 was debited for ₹500.00 on 17-Jul-2026 at Amazon India. Available balance: ₹12,345.67. If this transaction was not made by you, call our 24x7 helpline at 1800-XXX-XXXX. — SBI',
  },
  {
    id: 'safe-friend',
    label: 'Normal Friend Message',
    category: 'Safe',
    scamType: 'No Scam Detected',
    isScam: false,
    text: 'Hey, are we still on for lunch this Saturday? Let me know what time works for you. I was thinking maybe that new Italian place near your office.',
  },
  {
    id: 'safe-otp',
    label: 'Legitimate OTP Message',
    category: 'Safe',
    scamType: 'No Scam Detected',
    isScam: false,
    text: 'Your OTP for login is 482917. Valid for 10 minutes. Do not share this OTP with anyone. Never share OTPs even with bank officials. — ExampleBank',
  },
];

export interface PatternDoc {
  name: string;
  description: string;
  signals: string[];
}

export const PSYCHOLOGY_PATTERNS: PatternDoc[] = [
  { name: 'Fear', description: 'Threatens harm — account suspension, arrest, legal action, or loss — to force compliance.', signals: ['suspend', 'arrest', 'legal action', 'block', 'lose'] },
  { name: 'Urgency', description: 'Creates artificial time pressure so the target acts before thinking.', signals: ['24 hours', 'act now', 'expires', 'last chance', 'immediately'] },
  { name: 'Authority', description: 'Impersonates a trusted institution or official to bypass scrutiny.', signals: ['official', 'government', 'bank manager', 'calling from', 'officer'] },
  { name: 'Greed', description: 'Promises outsized returns or prizes to trigger reward-seeking behavior.', signals: ['double your money', 'guaranteed return', 'you have won', 'free', 'profit'] },
  { name: 'Trust', description: 'Builds rapport and uses endearments to lower defenses.', signals: ['trust me', 'my dear', 'genuine', 'verified', 'promise'] },
  { name: 'Scarcity', description: 'Implies limited availability to manufacture FOMO.', signals: ['limited time', 'only a few left', 'today only', 'first come'] },
  { name: 'Isolation', description: 'Asks the target to keep the conversation secret from family/friends.', signals: ['don\'t tell anyone', 'keep it secret', 'between us', 'confidential'] },
  { name: 'Curiosity', description: 'Uses vague or sensational hooks to drive clicks.', signals: ['click to see', 'leaked', 'hidden', 'you won\'t believe'] },
  { name: 'Emotion', description: 'Exploits empathy, love, or family emergencies to extract money.', signals: ['mother is sick', 'hospital', 'please help', 'family emergency'] },
  { name: 'Reciprocity', description: 'Offers a small gift or favor to create obligation.', signals: ['i helped you', 'return the favor', 'free gift', 'as a reward'] },
  { name: 'Loss Aversion', description: 'Frames inaction as a guaranteed loss.', signals: ['you will lose', 'will be forfeited', 'account will be closed', 'miss out'] },
  { name: 'Social Proof', description: 'Claims many others have already joined or benefited.', signals: ['thousands have joined', 'trusted by millions', '5 star rated', 'everyone is using'] },
];

export const INTENT_PATTERNS: PatternDoc[] = [
  { name: 'Money Request', description: 'Directly asks for payment, transfer, or cash.', signals: ['pay', 'transfer', 'send money', 'wire', 'deposit'] },
  { name: 'OTP', description: 'Requests a one-time password or verification code.', signals: ['otp', 'share the code', 'verification code', 'pin'] },
  { name: 'Verification', description: 'Asks the target to verify identity or account details.', signals: ['verify your account', 'confirm identity', 'kyc'] },
  { name: 'Remote Access', description: 'Requests installation of screen-sharing or remote-control tools.', signals: ['anydesk', 'teamviewer', 'screen share', 'remote access'] },
  { name: 'Gift Card', description: 'Asks for gift card or voucher codes as payment.', signals: ['gift card', 'amazon card', 'itunes card', 'redeem code'] },
  { name: 'Crypto', description: 'Requests cryptocurrency transfers to a wallet.', signals: ['bitcoin', 'wallet', 'seed phrase', 'usdt', 'binance'] },
  { name: 'Threat', description: 'Uses threats of suspension, arrest, or legal action.', signals: ['suspend', 'arrest', 'legal action', 'block', 'penalty'] },
  { name: 'Reward', description: 'Promises prizes, winnings, or bonuses.', signals: ['won', 'prize', 'reward', 'free', 'bonus'] },
];
