import { useStore } from '../state/store';
import { StarField } from '../components/StarField';
import { WorldScene } from '../components/World';
import { characterEmoji } from '../lib/xpShop';
import { countGraphemes } from '../lib/pictures';
import { t } from '../lib/i18n';

interface Props {
  onPickChild: (childId: string) => void;
  onParent: () => void;
}

export function ProfilePicker({ onPickChild, onParent }: Props) {
  const { state } = useStore();
  const lang = state.language;

  return (
    <div className="app-shell theme-parent">
      <div className="app-frame">
        <StarField />
        <div className="picker-shell">
          <div className="picker-title">{t(lang, 'appName')}</div>
          <div className="picker-subtitle">{t(lang, 'whoseTurn')}</div>
          {state.children.map((child) => {
            const character = characterEmoji(state, child);
            return (
              <button key={child.id} className={`picker-card theme-${child.avatarTheme}`} onClick={() => onPickChild(child.id)}>
                <WorldScene theme={child.avatarTheme} />
                <span className={`picker-character${countGraphemes(character) > 1 ? ' wide' : ''}`}>{character}</span>
                <span className="picker-sign">
                  <span className="picker-name">{child.name}</span>
                  <span className="picker-age">
                    {t(lang, 'age')} {child.age}
                  </span>
                </span>
              </button>
            );
          })}
          <button className="parent-link" onClick={onParent}>
            {t(lang, 'parentMode')}
          </button>
        </div>
      </div>
    </div>
  );
}
