import { taskVariants } from '../data/taskVariants';
import type { Challenge, Child, Language } from '../types';
import { dailyCycleIndex, dayNumber } from './seededRandom';

// Today's mission for a young child's explorer / movement / adventure slot:
// a different one each day, none repeating until the whole list was used.
// Undefined for every other task (including chores the parent chose).
export function todaysVariant(challenge: Challenge, child: Child, lang: Language, dateISO: string): string | undefined {
  if (challenge.kind !== 'selfreport' || challenge.createdBy !== 'system' || child.age > 7) return undefined;
  const list = taskVariants[challenge.category];
  if (!list) return undefined;
  return list[dailyCycleIndex(list.length, challenge.id, dayNumber(dateISO))][lang];
}

const TITLES: Record<string, { he: string; en: string }> = {
  explorer: { he: 'חוקרים', en: 'Explorer' },
  physical: { he: 'משימת תנועה', en: 'Movement Mission' },
  adventure: { he: 'הרפתקת היום', en: 'Daily Adventure' },
};

export function variantTitle(challenge: Challenge, lang: Language): string {
  return TITLES[challenge.category][lang];
}
