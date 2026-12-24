// A generated question in both languages. `key` identifies the exact
// question in a child's history; everything before the last ':' is its
// template, used to bring back a *similar* exercise after a mistake.
export interface GeneratedQuestion {
  key: string;
  he: string;
  en: string;
  answer: string;
  wrong: string[];
}

export type Rng = () => number;

export interface Template {
  id: string;
  min: number; // first level this template appears at
  max: number;
  make: (r: Rng, level: number) => GeneratedQuestion;
}

export const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const pick = <T,>(r: Rng, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];

// Two distinct wrong answers: plausible slips first, then near misses.
// Never negative unless the real answer (or a given slip) already is.
export function wrongNumbers(r: Rng, answer: number, slips: number[], step = 1): string[] {
  const out: number[] = [];
  const add = (n: number) => {
    const v = Math.round(n * 100) / 100;
    if (out.length < 2 && Number.isFinite(v) && v !== answer && !out.includes(v) && (v >= 0 || answer < 0)) out.push(v);
  };
  slips.forEach(add);
  for (let d = 1; out.length < 2; d++) {
    const sign = r() < 0.5 ? 1 : -1;
    add(answer + sign * d * step);
    add(answer - sign * d * step);
  }
  return out.map(String);
}
