import { useLayoutEffect, useRef } from 'react';
import type { Language } from '../types';
import { t } from '../lib/i18n';
import { countGraphemes } from '../lib/pictures';

interface Props {
  lang: Language;
  character: string;
  reward: { stars: number; xp: number };
  score?: { correct: number; total: number };
  // Waiting for a parent: no stars yet, so none fly.
  waiting: boolean;
  onClose: () => void;
}

export function Celebration({ lang, character, reward, score, waiting, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  // Aim the flying stars at the star counter, wherever it is on this screen.
  useLayoutEffect(() => {
    const pill = document.querySelector('.coin-pill')?.getBoundingClientRect();
    if (!pill || !ref.current) return;
    ref.current.style.setProperty('--fly-x', `${pill.left + pill.width / 2 - window.innerWidth / 2}px`);
    ref.current.style.setProperty('--fly-y', `${pill.top + pill.height / 2 - window.innerHeight / 2}px`);
  }, []);

  return (
    <div className={`celebration${waiting ? ' waiting' : ''}`} ref={ref} role="status" onClick={onClose}>
      <div className={`celebration-character${countGraphemes(character) > 1 ? ' wide' : ''}`}>{character}</div>
      <div className="celebration-card">
        <div className="celebration-title">{t(lang, waiting ? 'sentToParent' : 'niceWork')}</div>
        {score && (
          <div className="celebration-line">
            <span dir="ltr">
              {score.correct} / {score.total}
            </span>{' '}
            {t(lang, 'correctWord')}
          </div>
        )}
        {waiting ? (
          <div className="celebration-line">{t(lang, 'starsAfterApproval')}</div>
        ) : (
          <div className="celebration-stars" dir="ltr">
            +{reward.stars} ⭐ &nbsp; +{reward.xp} XP
          </div>
        )}
      </div>
      {!waiting &&
        Array.from({ length: Math.min(6, Math.max(1, reward.stars)) }, (_, i) => (
          <span key={i} className="flying-star" style={{ animationDelay: `${0.55 + i * 0.12}s` }} aria-hidden="true">
            ⭐
          </span>
        ))}
    </div>
  );
}
