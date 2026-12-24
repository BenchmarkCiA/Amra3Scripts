import type { Challenge, ChallengeCompletion, Child, Language, QuizQuestion } from '../../types';
import { englishWords, type EnglishWord } from '../../data/englishWords';
import { footballTrivia, riddles, type TriviaItem } from '../../data/weeklyTrivia';
import { hashString, mulberry32, seededShuffle } from '../seededRandom';
import { currentLevel, engineSubject } from './levels';
import { olderTemplates, pictureTemplates, youngTemplates } from './mathGenerators';
import { type GeneratedQuestion, type Rng, type Template } from './types';

const COUNT = 10;
const MAX_REVIEW = 2;

interface Seen {
  lastDate: string;
  correct: boolean;
}

export interface DailyQuiz {
  questions: QuizQuestion[];
  level?: number;
}

// What this child was already asked, by question key. Records from before
// the engine have no key, so English ones are recovered from their text.
function readHistory(results: ChallengeCompletion[]): Map<string, Seen> {
  const seen = new Map<string, Seen>();
  for (const c of [...results].sort((a, b) => a.date.localeCompare(b.date))) {
    for (const d of c.score?.details ?? []) {
      const old = d.question.match(/^What does "(.+)" mean\?$/);
      const key = d.key ?? (old ? `e:${old[1].toLowerCase()}:t` : null);
      if (key) seen.set(key, { lastDate: c.date, correct: d.correct });
    }
  }
  return seen;
}

function toQuestion(r: Rng, key: string, question: string, answer: string, wrong: string[], exampleSentence?: string): QuizQuestion {
  const choices = seededShuffle([answer, ...wrong], `${key}${r()}`);
  return { key, question, choices, correctIndex: choices.indexOf(answer), ...(exampleSentence ? { exampleSentence } : {}) };
}

function fromTemplates(r: Rng, templates: Template[], level: number, seen: Map<string, Seen>, lang: Language): QuizQuestion[] {
  // The top level also keeps the hardest kinds from the level below it.
  const usable = templates.filter((t) => t.min <= level && t.max >= Math.min(level, 5));
  const out: GeneratedQuestion[] = [];
  const add = (t: Template, allowSeen = false) => {
    for (let tries = 0; tries < 40; tries++) {
      const g = t.make(r, Math.min(level, t.max));
      if ((!allowSeen && seen.has(g.key)) || out.some((x) => x.key === g.key)) continue;
      out.push(g);
      return;
    }
  };
  // A recent mistake brings back the same kind of exercise with new numbers.
  const missed = [...seen].filter(([, s]) => !s.correct).sort((a, b) => b[1].lastDate.localeCompare(a[1].lastDate));
  const review = [...new Set(missed.map(([k]) => k.split(':')[1]))]
    .map((id) => usable.find((t) => t.id === id))
    .filter((t): t is Template => Boolean(t))
    .slice(0, MAX_REVIEW);
  review.forEach((t) => add(t));
  const rest = seededShuffle(usable, String(r()));
  // Small templates can run out of new questions; move on to the others and
  // only reuse an old question if every template is exhausted.
  for (let i = 0; out.length < COUNT; i++) add(rest[i % rest.length], i >= rest.length * 4);
  return seededShuffle(out, String(r())).map((g) => toQuestion(r, g.key, lang === 'he' ? g.he : g.en, g.answer, g.wrong));
}

const meanings = (he: string) => he.split(/[,(]/).map((s) => s.replace(')', '').trim());

function wordQuestion(r: Rng, w: EnglishWord, type: 't' | 's'): QuizQuestion {
  const key = `e:${w.key}:${type}`;
  if (type === 's' || w.he === null) {
    const note = w.he ? `${w.sentence}\n\u2068${w.word} = ${w.he}\u2069` : w.sentence;
    return toQuestion(r, key, `Complete the sentence:\n${w.gapped}`, w.answer, w.wrong, note);
  }
  const mine = meanings(w.he);
  const wrong: string[] = [];
  const near = seededShuffle(englishWords.filter((x) => x.he && x.pos === w.pos && x.topic !== w.topic && Math.abs(x.level - w.level) <= 1), String(r()));
  const fallback = seededShuffle(englishWords.filter((x) => x.he && x.topic !== w.topic), String(r()));
  for (const x of [...near, ...fallback]) {
    if (wrong.length === 2) break;
    if (!wrong.includes(x.he!) && !meanings(x.he!).some((m) => mine.includes(m))) wrong.push(x.he!);
  }
  return toQuestion(r, key, `What does "${w.word}" mean?`, w.he, wrong, w.sentence);
}

function englishQuiz(r: Rng, level: number, seen: Map<string, Seen>): QuizQuestion[] {
  const lastSeen = (w: EnglishWord) => [seen.get(`e:${w.key}:t`)?.lastDate ?? '', seen.get(`e:${w.key}:s`)?.lastDate ?? ''].sort()[1];
  const typesFor = (w: EnglishWord): ('t' | 's')[] => (w.he === null ? ['s'] : ['t', 's']);
  // Never-seen words first (empty date sorts lowest), then the longest unseen.
  const order = (words: EnglishWord[]) => seededShuffle(words, String(r())).sort((a, b) => lastSeen(a).localeCompare(lastSeen(b)));

  const bank = Math.min(level, 5);
  const chosen: { w: EnglishWord; type: 't' | 's' }[] = [];
  const has = (w: EnglishWord) => chosen.some((c) => c.w.word === w.word);

  const missed = [...seen].filter(([k, s]) => k.startsWith('e:') && !s.correct).sort((a, b) => b[1].lastDate.localeCompare(a[1].lastDate));
  for (const [k] of missed) {
    if (chosen.length === MAX_REVIEW) break;
    const w = englishWords.find((x) => k === `e:${x.key}:t` || k === `e:${x.key}:s`);
    if (w && w.level <= bank && !has(w)) chosen.push({ w, type: k.endsWith(':t') && w.he ? 't' : 's' });
  }

  let sentences = chosen.filter((c) => c.type === 's').length;
  const take = (words: EnglishWord[], until: number) => {
    for (const w of words) {
      if (chosen.length >= until) return;
      if (has(w)) continue;
      const fresh = typesFor(w).filter((t) => !seen.has(`e:${w.key}:${t}`));
      const asked = (t: 't' | 's') => seen.get(`e:${w.key}:${t}`)?.lastDate ?? '';
      const options = fresh.length > 0 ? fresh : typesFor(w).sort((a, b) => asked(a).localeCompare(asked(b))).slice(0, 1);
      const want = sentences * 2 <= chosen.length ? 's' : 't';
      const type = options.includes(want) ? want : options[0];
      if (type === 's') sentences += 1;
      chosen.push({ w, type });
    }
  };
  // Mostly this level plus 3 easier words for confidence. The ends of the
  // scale borrow from a neighbour so there is always enough that's new.
  const at = (...levels: number[]) => order(englishWords.filter((w) => levels.includes(w.level)));
  if (level === 1) take(at(2), chosen.length + 5);
  else if (level < 6) take(at(...[1, 2, 3, 4].filter((l) => l < level && l >= level - 2)), chosen.length + 3);
  take(level === 6 ? at(4, 5) : at(bank), COUNT);
  return seededShuffle(chosen, String(r())).map(({ w, type }) => wordQuestion(r, w, type));
}

function weeklyQuiz(r: Rng, seen: Map<string, Seen>, lang: Language): QuizQuestion[] {
  const take = (items: TriviaItem[]) =>
    seededShuffle(items, String(r()))
      .sort((a, b) => (seen.get(a.key)?.lastDate ?? '').localeCompare(seen.get(b.key)?.lastDate ?? ''))
      .slice(0, COUNT / 2);
  return seededShuffle([...take(footballTrivia), ...take(riddles)], String(r())).map((x) => {
    const [answer, ...wrong] = lang === 'he' ? x.choicesHe : x.choicesEn;
    return toQuestion(r, x.key, lang === 'he' ? x.he : x.en, answer, wrong);
  });
}

// Today's quiz for this child, or null when the challenge isn't one the
// engine generates. Same child + challenge + day always gives the same quiz;
// only results from earlier days count, so finishing can't reshuffle it.
export function buildDailyQuiz(args: {
  child: Child;
  challenge: Challenge;
  completions: ChallengeCompletion[];
  lang: Language;
  dateISO: string;
}): DailyQuiz | null {
  const { child, challenge, lang, dateISO } = args;
  const subject = engineSubject(challenge, child);
  if (!subject) return null;
  const results = args.completions.filter((c) => c.childId === child.id && c.challengeId === challenge.id && c.date < dateISO);
  const seen = readHistory(results);
  const r = mulberry32(hashString(`${child.id}-${challenge.id}-${dateISO}`));
  if (subject === 'weekly') return { questions: weeklyQuiz(r, seen, lang) };
  const level = currentLevel(child, subject, results);
  if (subject === 'english') return { questions: englishQuiz(r, level, seen), level };
  const templates = subject === 'creative' ? pictureTemplates : child.age <= 7 ? youngTemplates : olderTemplates;
  return { questions: fromTemplates(r, templates, level, seen, lang), level };
}
