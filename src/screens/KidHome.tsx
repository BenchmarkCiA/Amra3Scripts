import { useEffect, useRef, useState } from 'react';
import type { Child } from '../types';
import { useStore } from '../state/store';
import { getTodayItemsForChild, isDone } from '../lib/selectors';
import { computeReward } from '../lib/scoring';
import { challengeIcon } from '../lib/categoryIcons';
import { characterEmoji } from '../lib/xpShop';
import { countGraphemes } from '../lib/pictures';
import { localizeChallengeText, localizeRewardName, t } from '../lib/i18n';
import { todayISO } from '../lib/id';
import { todaysVariant, variantTitle } from '../lib/taskVariants';

interface Props {
  child: Child;
  // A task is open on top: the character waits, then walks on when it closes.
  taskOpen: boolean;
  onOpenTask: (challengeId: string) => void;
}

const ROW = 124;
const centerY = (i: number) => i * ROW + ROW / 2;
const sideOf = (i: number) => (i % 2 === 0 ? 'right' : 'left');
const centerX = (i: number) => (sideOf(i) === 'right' ? 77 : 23);

// Winds through every station and ends in the middle, at the gift.
function trailPath(count: number): string {
  let d = `M${centerX(0)} ${centerY(0)}`;
  for (let i = 1; i <= count; i++) {
    const x = i === count ? 50 : centerX(i);
    d += ` C${centerX(i - 1)} ${centerY(i - 1) + 74} ${x} ${centerY(i) - 74} ${x} ${centerY(i)}`;
  }
  return d;
}

export function KidHome({ child, taskOpen, onOpenTask }: Props) {
  const { state } = useStore();
  const lang = state.language;
  const items = getTodayItemsForChild(state, child.id, todayISO());
  const count = items.length;
  const doneCount = items.filter((i) => isDone(i.completion)).length;

  // Any station can be opened in any order. The character only points at the
  // first one still waiting, or stands at the end when all are done.
  const firstOpen = items.findIndex((i) => !isDone(i.completion));
  const next = firstOpen === -1 ? count : firstOpen;
  const [standingAt, setStandingAt] = useState(next);
  const journeyRef = useRef<HTMLDivElement>(null);
  const arrivedRef = useRef(false);

  useEffect(() => {
    if (taskOpen) return;
    setStandingAt(next);
    const journey = journeyRef.current;
    if (!journey) return;
    const y = journey.getBoundingClientRect().top + window.scrollY + centerY(next);
    const smooth = arrivedRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    arrivedRef.current = true;
    window.scrollTo({ top: Math.max(0, y - window.innerHeight * 0.5), behavior: smooth ? 'smooth' : 'auto' });
  }, [next, taskOpen]);

  const nextReward = state.rewards
    .filter((r) => r.active && (r.assignedTo.length === 0 || r.assignedTo.includes(child.id)) && r.cost > child.stars)
    .sort((a, b) => a.cost - b.cost)[0];

  const character = characterEmoji(state, child);
  const atEnd = standingAt >= count;
  const travelerLeft = atEnd ? 'calc(50% - 116px)' : sideOf(standingAt) === 'right' ? 'calc(77% + 8px)' : 'calc(23% - 68px)';

  return (
    <>
      <div className="home-row">
        <div className="home-hi">
          {t(lang, 'hey')} {child.name}
        </div>
        {count > 0 && (
          <div className="home-count">
            {doneCount} {t(lang, 'of')} {count} {t(lang, 'doneToday')}
          </div>
        )}
      </div>

      {nextReward && (
        <div className="next-reward">
          <span className="next-reward-name">🎁 {localizeRewardName(lang, nextReward.name)}</span>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(child.stars / nextReward.cost) * 100}%` }} />
          </div>
          <span className="next-reward-count" dir="ltr">
            {child.stars} / {nextReward.cost}
          </span>
        </div>
      )}

      {count === 0 && <div className="empty-state">{t(lang, 'noQuestsYet')}</div>}

      {count > 0 && (
        <div className="journey" ref={journeyRef} style={{ height: count * ROW + 190 }}>
          <svg className="trail" viewBox={`0 0 100 ${count * ROW + 190}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={trailPath(count)} vectorEffect="non-scaling-stroke" />
          </svg>
          {items.map(({ challenge, completion }, i) => {
            const done = isDone(completion);
            const waiting = completion?.status === 'awaiting_approval';
            const reward = computeReward(state.scoringConfig, challenge.difficulty, challenge.category);
            const title = todaysVariant(challenge, child, lang, todayISO())
              ? variantTitle(challenge, lang)
              : localizeChallengeText(lang, challenge).title;
            return (
              <button
                key={challenge.id}
                className={`station ${sideOf(i)}${done ? ' done' : ''}${i === next ? ' next' : ''}`}
                style={{ top: centerY(i) }}
                onClick={() => onOpenTask(challenge.id)}
                disabled={done}
              >
                <span className="station-icon">
                  {challengeIcon(challenge)}
                  {done && <span className="station-check">{waiting ? '⏳' : '✓'}</span>}
                </span>
                <span className="station-label" dir={lang === 'he' ? 'rtl' : 'ltr'}>
                  <span className="station-title">{title}</span>
                  {waiting && <span className="station-sub">{t(lang, 'waitingApproval')}</span>}
                  {!done && (
                    <span className="station-sub">
                      ⭐ {reward.stars}
                      {challenge.recurrence === 'weekly' && challenge.weekday === undefined && ` ${t(lang, 'onceAWeek')}`}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
          <div className="journey-end" style={{ top: count * ROW + 14 }}>
            <div className="journey-gift">🎁</div>
            <div className="journey-end-label">{t(lang, doneCount === count ? 'dayDone' : 'dayEndsHere')}</div>
          </div>
          <div
            className={`traveler${countGraphemes(character) > 1 ? ' wide' : ''}`}
            style={{ left: travelerLeft, top: atEnd ? count * ROW + 40 : centerY(standingAt) - 90 }}
            aria-hidden="true"
          >
            <span className="character-avatar">{character}</span>
          </div>
        </div>
      )}
    </>
  );
}
