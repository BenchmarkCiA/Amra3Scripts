import type { Category, Challenge } from '../types';

const BY_CATEGORY: Record<Category, string> = {
  math: '🔢',
  english: '🔤',
  knowledge: '📚',
  discovery: '💡',
  reading: '📖',
  physical: '🤸',
  home: '🧹',
  kindness: '💖',
  sibling: '🤝',
  family: '🏡',
  creative: '🧩',
  memory: '🃏',
  logic: '🧠',
  explorer: '🧭',
  lifeskills: '💪',
  adventure: '🎒',
};

const BY_KIND: Partial<Record<Challenge['kind'], string>> = {
  bigger: '🐘',
  missing: '🔍',
  memory: '🃏',
  draw: '🎨',
};

// Parent-written tasks often share a category, so a clear word in the title
// gives them their own picture.
const BY_TITLE: [RegExp, string][] = [
  [/בינה מלאכותית|\bAI\b/, '🤖'],
  [/בלי מסכים|screen[- ]free|no screens/i, '☀️'],
];

// The picture a child who can't read yet recognises the task by.
export function challengeIcon(challenge: Challenge): string {
  if (challenge.recurrence === 'weekly' && challenge.kind === 'quiz') return '🏆';
  return BY_KIND[challenge.kind] ?? BY_TITLE.find(([re]) => re.test(challenge.title))?.[1] ?? BY_CATEGORY[challenge.category];
}
