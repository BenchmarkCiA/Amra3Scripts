import type { Language } from '../types';
import { t } from '../lib/i18n';

export type KidScreen = 'home' | 'rewards' | 'shop' | 'streaks';

const TABS = [
  { key: 'home' as const, labelKey: 'tabHome' as const, icon: '🏠' },
  { key: 'rewards' as const, labelKey: 'tabRewards' as const, icon: '🎁' },
  { key: 'shop' as const, labelKey: 'tabShop' as const, icon: '🛍️' },
  { key: 'streaks' as const, labelKey: 'tabStreaks' as const, icon: '🔥' },
];

interface Props {
  active: KidScreen;
  onChange: (screen: KidScreen) => void;
  lang: Language;
}

export function TabBar({ active, onChange, lang }: Props) {
  return (
    <nav className="tab-bar">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          className={`tab-item${active === tab.key ? ' active' : ''}`}
          aria-current={active === tab.key ? 'page' : undefined}
          onClick={() => onChange(tab.key)}
        >
          <span className="tab-icon" aria-hidden="true">{tab.icon}</span>
          {t(lang, tab.labelKey)}
        </button>
      ))}
    </nav>
  );
}
