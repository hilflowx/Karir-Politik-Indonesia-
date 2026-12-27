export type EffectTone = 'good' | 'bad' | 'warn' | 'neutral';

export interface ParsedEffectHint {
  text: string;
  tone: EffectTone;
}

/**
 * Splits a "·"-delimited effect summary string into semantically colored segments
 * while treating lower stress / lower OTT risk as positive outcomes.
 */
export function splitEffectHints(effectHint: string): ParsedEffectHint[] {
  return effectHint
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((text) => {
      if (/Risiko\s+OTT\s+-/i.test(text) || /Stres\s+-/i.test(text) || /Beban\s+-/i.test(text)) {
        return { text, tone: 'good' };
      }
      if (/Risiko\s+OTT\s+\+/i.test(text)) {
        return { text, tone: 'bad' };
      }
      if (/Stres\s+\+/i.test(text) || /^Biaya\b/i.test(text) || /^Upah\s+Lembur/i.test(text)) {
        return { text, tone: 'warn' };
      }
      if (/\+\d/.test(text) || /\+Rp/i.test(text)) {
        return { text, tone: 'good' };
      }
      if (/-\d/.test(text) || /-Rp/i.test(text)) {
        return { text, tone: 'bad' };
      }
      return { text, tone: 'neutral' };
    });
}

export function effectToneClass(tone: EffectTone): string {
  switch (tone) {
    case 'good':
      return 'text-[#1F6A27] dark:text-[#7CE085]';
    case 'bad':
      return 'text-[#A6281B] dark:text-[#FF8C7E]';
    case 'warn':
      return 'text-[#8F590A] dark:text-[#FFD06B]';
    default:
      return 'text-[#4A3525] dark:text-[#E3DAF0]';
  }
}
