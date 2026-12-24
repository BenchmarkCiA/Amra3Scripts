import { useState } from 'react';
import type { Child, QuizSubject } from '../types';
import { useStore, type AppState } from '../state/store';
import { availableMonths, getMonthlyStats, getTodayItemsForChild, isDone } from '../lib/selectors';
import { CATEGORY_LABEL } from '../lib/scoring';
import { todayISO } from '../lib/id';
import { currentLevel, engineSubject, MAX_LEVEL } from '../lib/quizEngine/levels';
import { QuizAnswerDetails } from '../components/QuizAnswerDetails';

function formatMonthLabel(yearMonth: string): string {
  const [y, m] = yearMonth.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// Per-day review: which exact quiz questions a child got wrong on a given
// (any, including past/missed) date — not just the % correct. Reuses
// getTodayItemsForChild, which despite its name already takes an arbitrary
// dateISO.
function DayReview({ state, child }: { state: AppState; child: Child }) {
  const [date, setDate] = useState(todayISO());
  const items = getTodayItemsForChild(state, child.id, date);

  return (
    <div style={{ marginTop: 12 }}>
      <div className="quest-reward" style={{ marginBottom: 6 }}>
        Review a specific day
      </div>
      <input
        className="form-input"
        type="date"
        value={date}
        max={todayISO()}
        onChange={(e) => setDate(e.target.value)}
      />
      {items.length === 0 && (
        <div className="empty-state" style={{ padding: '10px 0' }}>No quests scheduled for {child.name} that day.</div>
      )}
      {items.map(({ challenge, completion }) => {
        const hasWrongAnswers = Boolean(completion?.score?.details?.some((d) => !d.correct));
        return (
          <div key={challenge.id} className="approval-row" style={{ flexDirection: 'column', alignItems: 'stretch', padding: '6px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <div className="quest-title" style={{ fontSize: 12.5 }}>
                {CATEGORY_LABEL[challenge.category]} — {challenge.title}
              </div>
              <div className="quest-reward">
                {completion
                  ? completion.score
                    ? `${completion.score.correct}/${completion.score.total} correct`
                    : isDone(completion)
                      ? 'Done'
                      : completion.status
                  : 'Not done'}
              </div>
            </div>
            {completion && <QuizAnswerDetails completion={completion} defaultOpen={hasWrongAnswers} />}
          </div>
        );
      })}
    </div>
  );
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending approval',
  approved: 'Approved',
  rejected: 'Rejected (refunded)',
  delivered: 'Delivered',
};

// A record of what a child actually redeemed and when — Stars are deducted
// the moment REDEEM_REWARD fires (not on approval), and once a pending
// redemption is resolved it drops off the Dashboard's "Pending" list with
// nowhere else showing it. This is that permanent, dated log.
function RedemptionHistory({ state, child, month }: { state: AppState; child: Child; month: string }) {
  const redemptions = state.redemptions
    .filter((r) => r.childId === child.id && r.createdAt.startsWith(month))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div style={{ marginTop: 12 }}>
      <div className="quest-reward" style={{ marginBottom: 6 }}>
        Reward redemptions this month
      </div>
      {redemptions.length === 0 && (
        <div className="empty-state" style={{ padding: '10px 0' }}>No rewards redeemed by {child.name} this month.</div>
      )}
      {redemptions.map((r) => (
        <div key={r.id} className="approval-row" style={{ padding: '6px 0' }}>
          <div>
            <div className="quest-title" style={{ fontSize: 12.5 }}>{r.rewardName}</div>
            <div className="quest-reward">{formatDateTime(r.createdAt)} · {STATUS_LABEL[r.status] ?? r.status}</div>
          </div>
          <div className="quest-reward">{r.cost} ⭐</div>
        </div>
      ))}
    </div>
  );
}

const SUBJECT_LABEL: Record<QuizSubject, string> = { math: 'Math', english: 'English', creative: 'Picture Puzzle' };

// Quizzes move up a level after 3 easy ones and down after 2 hard ones. A
// parent can move the level by hand; it keeps adapting from there.
function QuizLevels({ child }: { child: Child }) {
  const { state, dispatch } = useStore();
  const rows = state.challenges.flatMap((challenge) => {
    const subject = challenge.assignedTo.includes(child.id) && challenge.active ? engineSubject(challenge, child) : null;
    if (!subject || subject === 'weekly') return [];
    const results = state.completions.filter((c) => c.childId === child.id && c.challengeId === challenge.id);
    return [{ subject, level: currentLevel(child, subject, results) }];
  });
  if (rows.length === 0) return null;
  const set = (subject: QuizSubject, level: number) =>
    dispatch({ type: 'SET_QUIZ_LEVEL', childId: child.id, subject, level, since: new Date().toISOString() });

  return (
    <div style={{ marginTop: 12 }}>
      <div className="quest-reward" style={{ marginBottom: 6 }}>
        Quiz level (adapts by itself, 1 = easiest)
      </div>
      {rows.map(({ subject, level }) => (
        <div key={subject} className="approval-row" style={{ padding: '6px 0' }}>
          <div className="quest-title" style={{ fontSize: 12.5 }}>{SUBJECT_LABEL[subject]}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="small-btn btn-secondary" aria-label={`${SUBJECT_LABEL[subject]} easier`} disabled={level <= 1} onClick={() => set(subject, level - 1)}>
              −
            </button>
            <span dir="ltr" className="quest-title" data-testid={`level-${subject}`}>{level} / {MAX_LEVEL}</span>
            <button className="small-btn btn-secondary" aria-label={`${SUBJECT_LABEL[subject]} harder`} disabled={level >= MAX_LEVEL} onClick={() => set(subject, level + 1)}>
              +
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ParentStats() {
  const { state } = useStore();
  const months = availableMonths(state);
  const [month, setMonth] = useState(months[0]);

  return (
    <>
      <div className="screen-header">Monthly Stats</div>
      <div className="screen-subheader">How many quizzes and challenges each kid did this month.</div>

      <div className="form-group">
        <label className="form-label">Month</label>
        <select className="form-select" value={month} onChange={(e) => setMonth(e.target.value)}>
          {months.map((m) => (
            <option key={m} value={m}>
              {formatMonthLabel(m)}
            </option>
          ))}
        </select>
      </div>

      {state.children.map((child) => {
        const stats = getMonthlyStats(state, child.id, month);
        const categories = Object.entries(stats.byCategory) as [keyof typeof CATEGORY_LABEL, number][];
        return (
          <div key={child.id} className="card child-summary-card">
            <div className="child-summary-header">
              <div className="section-title">{child.name}</div>
              <div className="quest-reward">{stats.totalCompleted} completed</div>
            </div>

            <div className="approval-row">
              <div className="quest-title">Stars &amp; XP earned</div>
              <div className="quest-reward">
                ⭐ {stats.starsEarned} · ⚡ {stats.xpEarned} XP
              </div>
            </div>

            <div className="approval-row">
              <div className="quest-title">Quizzes taken</div>
              <div className="quest-reward">
                {stats.quizzesTaken}
                {stats.avgQuizAccuracyPct !== null ? ` · avg ${stats.avgQuizAccuracyPct}% correct` : ''}
              </div>
            </div>

            {categories.length > 0 ? (
              <div style={{ marginTop: 8 }}>
                <div className="quest-reward" style={{ marginBottom: 6 }}>
                  By category
                </div>
                {categories
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, count]) => (
                    <div key={cat} className="approval-row" style={{ padding: '4px 0' }}>
                      <div className="quest-title" style={{ fontSize: 12.5 }}>
                        {CATEGORY_LABEL[cat]}
                      </div>
                      <div className="quest-reward">{count}</div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '10px 0' }}>Nothing completed this month yet.</div>
            )}

            <QuizLevels child={child} />
            <RedemptionHistory state={state} child={child} month={month} />
            <DayReview state={state} child={child} />
          </div>
        );
      })}
    </>
  );
}
