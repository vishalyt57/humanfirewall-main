// Preprocessing Engine
// Normalizes raw conversation text for downstream detection engines.
// Steps: lowercase, unicode normalize, emoji handling, currency preservation,
// number/url/email/phone extraction, cleaning, tokenization.

const EMOJI_MAP: Record<string, string> = {
  '🔥': ' fire urgent ',
  '⚠️': ' warning urgent ',
  '🚨': ' alert emergency urgent ',
  '💰': ' money cash ',
  '🏦': ' bank ',
  '⏰': ' time urgent ',
  '❤️': ' love romance ',
  '😍': ' love romance ',
  '😱': ' fear panic ',
  '😭': ' cry fear ',
  '🙏': ' please urgent ',
  '✅': ' verified verified ',
  '🔒': ' secure locked ',
  '📲': ' phone mobile ',
  '💳': ' card bank ',
  '📧': ' email ',
  '🎁': ' gift reward ',
  '🏆': ' prize winner lottery ',
  '💸': ' money loss ',
  '🤑': ' money greed ',
  '⭐': ' reward ',
  '📞': ' phone call ',
  '👤': ' identity user ',
  '🛑': ' stop danger ',
  '❌': ' deny cancel ',
};

export interface ExtractedEntities {
  urls: string[];
  emails: string[];
  phones: string[];
  numbers: string[];
  currencies: string[];
}

export interface PreprocessedText {
  raw: string;
  normalized: string;
  tokens: string[];
  entities: ExtractedEntities;
}

const URL_RE = /\bhttps?:\/\/[^\s]+/gi;
const BARE_DOMAIN_RE = /\b(?:www\.)?[a-z0-9-]+\.(?:com|net|org|io|in|co|xyz|ai|app|me|info|biz|live|online|site|store|uk|us|ca|au|de|fr)\b(?:\/[^\s]*)?/gi;
const EMAIL_RE = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi;
const PHONE_RE = /(?:\+?\d{1,3}[\s-]?)?(?:\(\d{1,4}\)[\s-]?)?\d{3,4}[\s-]?\d{3,4}[\s-]?\d{0,4}/g;
const CURRENCY_RE = /(?:₹|\$|€|£|¥|Rs\.?|INR|USD|EUR)\s?\d[\d,]*\.?\d*/g;
const NUMBER_RE = /\b\d[\d,]*\.?\d*\b/g;
const OTP_RE = /\b\d{4,8}\b/g;

export function preprocess(raw: string): PreprocessedText {
  const original = raw ?? '';

  const urls = Array.from(original.matchAll(URL_RE), (m) => m[0]);
  const bareDomains = Array.from(original.matchAll(BARE_DOMAIN_RE), (m) => m[0]).filter(
    (d) => !urls.includes(d),
  );
  const emails = Array.from(original.matchAll(EMAIL_RE), (m) => m[0]);
  const phones = Array.from(
    original.matchAll(PHONE_RE),
    (m) => m[0].trim(),
  ).filter((p) => p.replace(/\D/g, '').length >= 7);
  const currencies = Array.from(original.matchAll(CURRENCY_RE), (m) => m[0]);
  const numbers = Array.from(original.matchAll(NUMBER_RE), (m) => m[0]);
  const otps = Array.from(original.matchAll(OTP_RE), (m) => m[0]);

  let text = original;

  // Unicode normalization (NFKC) — maps lookalikes to ASCII.
  text = text.normalize('NFKC');

  // Emoji handling — replace known emojis with semantic tokens.
  for (const [emoji, replacement] of Object.entries(EMOJI_MAP)) {
    text = text.split(emoji).join(replacement);
  }
  // Strip remaining emoji/symbol ranges.
  text = text.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu, ' ');

  // Lowercase.
  text = text.toLowerCase();

  // Preserve key entities before cleaning by tagging them.
  text = text.replace(URL_RE, () => ' url_token ');
  text = text.replace(EMAIL_RE, () => ' email_token ');
  text = text.replace(PHONE_RE, (m) => {
    if (m.replace(/\D/g, '').length >= 7) {
      return ' phone_token ';
    }
    return m;
  });
  text = text.replace(CURRENCY_RE, () => ' currency_token ');

  // Collapse whitespace and strip control chars.
  text = text.replace(/[\u0000-\u001F\u007F]/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();

  // Tokenize.
  const tokens = text
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9_]/g, ''))
    .filter((t) => t.length > 1);

  return {
    raw: original,
    normalized: text,
    tokens,
    entities: {
      urls: [...urls, ...bareDomains],
      emails,
      phones,
      numbers: [...numbers, ...otps],
      currencies,
    },
  };
}
