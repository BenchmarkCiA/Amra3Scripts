import type { AppState } from '../state/store';
import type { Badge, QuizSubject } from '../types';
import { currentLevel, engineSubject, startLevel } from './quizEngine/levels';

const QUALIFYING_STATUSES = new Set(['completed', 'approved']);

// How many levels this child is above their starting level, best subject.
function levelsGained(state: AppState, childId: string): number {
  const child = state.children.find((c) => c.id === childId);
  if (!child) return 0;
  // A level the parent set by hand isn't an achievement.
  const auto = { ...child, quizLevels: {} };
  let best = 0;
  for (const challenge of state.challenges) {
    if (!challenge.assignedTo.includes(childId)) continue;
    const subject = engineSubject(challenge, child);
    if (!subject || subject === 'weekly') continue;
    const results = state.completions.filter((c) => c.childId === childId && c.challengeId === challenge.id);
    best = Math.max(best, currentLevel(auto, subject as QuizSubject, results) - startLevel(auto, subject));
  }
  return best;
}

export function badgeProgress(state: AppState, childId: string, badge: Badge): number {
  if (badge.rule === 'streak') return state.streaks[childId]?.longestStreak ?? 0;
  if (badge.rule === 'level') return levelsGained(state, childId);
  return state.completions.filter((c) => {
    if (c.childId !== childId || !QUALIFYING_STATUSES.has(c.status)) return false;
    if (badge.rule === 'quizzes') return Boolean(c.score);
    if (badge.rule === 'perfect') return Boolean(c.score && c.score.total > 0 && c.score.correct === c.score.total);
    if (!badge.category) return true;
    return state.challenges.find((ch) => ch.id === c.challengeId)?.category === badge.category;
  }).length;
}
