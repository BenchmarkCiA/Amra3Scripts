import type { Challenge, Child, ChallengeCompletion, QuizSubject } from '../../types';

export const MAX_LEVEL = 6;
const UP_AFTER = 3; // quizzes at a level averaging >= 90% on the first try
const DOWN_AFTER = 2; // quizzes at a level averaging <= 60%

export function isYoung(child: Child): boolean {
  return child.age <= 7;
}

// Which quizzes the engine generates. Parent-made quizzes and the young
// child's picture-word quiz keep their stored questions.
export function engineSubject(challenge: Challenge, child: Child): QuizSubject | 'weekly' | null {
  if (challenge.kind !== 'quiz' || challenge.createdBy !== 'system') return null;
  if (challenge.recurrence === 'weekly' && challenge.weekday === undefined) return 'weekly';
  if (challenge.category === 'math') return 'math';
  if (challenge.category === 'english' && !isYoung(child)) return 'english';
  if (challenge.category === 'creative' && isYoung(child)) return 'creative';
  return null;
}

export function startLevel(child: Child, subject: QuizSubject): number {
  if (isYoung(child)) return 1;
  if (subject === 'math') return child.age >= 13 ? 4 : child.age >= 10 ? 3 : 1;
  return child.age >= 10 ? 3 : 1;
}

// Replays the child's results rather than storing a running level, so two
// devices always agree. A parent's choice restarts the count from that point.
export function currentLevel(child: Child, subject: QuizSubject, results: ChallengeCompletion[]): number {
  const override = child.quizLevels?.[subject];
  let level = override?.level ?? startLevel(child, subject);
  let window: number[] = [];
  const scored = results
    .filter((c) => c.score?.level !== undefined && c.score.total > 0 && (!override || (c.completedAt ?? c.date) > override.since))
    .sort((a, b) => a.date.localeCompare(b.date));
  for (const c of scored) {
    window.push((c.score!.correct / c.score!.total) * 100);
    const avg = (n: number) => window.slice(-n).reduce((s, x) => s + x, 0) / n;
    if (window.length >= UP_AFTER && avg(UP_AFTER) >= 90 && level < MAX_LEVEL) {
      level += 1;
      window = [];
    } else if (window.length >= DOWN_AFTER && avg(DOWN_AFTER) <= 60 && level > 1) {
      level -= 1;
      window = [];
    }
  }
  return level;
}
