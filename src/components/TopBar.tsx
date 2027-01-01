import { useEffect, useState } from 'react';
import type { Language } from '../types';
import { isRTL, t } from '../lib/i18n';
import { MusicToggleButton } from './MusicToggleButton';

interface Props {
  stars: number;
  lang: Language;
  onSwitchProfile: () => void;
}

// Stays at the top while the page scrolls, so the star counter is always in
// view and earned stars have somewhere to land.
export function TopBar({ stars, lang, onSwitchProfile }: Props) {
  const [shown, setShown] = useState(stars);
  const [landed, setLanded] = useState(false);
  const gained = stars > shown;

  // New stars are counted when they land; spent ones right away.
  useEffect(() => {
    if (shown === stars) return;
    const timer = setTimeout(() => {
      setShown(stars);
      setLanded(gained);
    }, gained ? 1400 : 0);
    return () => clearTimeout(timer);
  }, [stars, shown, gained]);

  return (
    <div className="top-bar">
      <button className="back-btn" onClick={onSwitchProfile}>
        {isRTL(lang) ? '→' : '←'} {t(lang, 'switchProfile')}
      </button>
      <div className="top-bar-end">
        <MusicToggleButton lang={lang} variant="inline" />
        <div className={`coin-pill${landed ? ' landed' : ''}`} key={shown}>
          ⭐ <span>{shown}</span>
        </div>
      </div>
    </div>
  );
}
