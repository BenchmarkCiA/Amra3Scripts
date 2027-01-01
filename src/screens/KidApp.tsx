import { useEffect, useState } from 'react';
import { useStore } from '../state/store';
import { World } from '../components/World';
import { TopBar } from '../components/TopBar';
import { TabBar, type KidScreen } from '../components/TabBar';
import { KidHome } from './KidHome';
import { RewardShop } from './RewardShop';
import { XpShop } from './XpShop';
import { StreaksBadges } from './StreaksBadges';
import { TaskDetailModal } from './TaskDetailModal';
import { useBackHandler } from '../lib/useExitGuard';

interface Props {
  childId: string;
  onSwitchProfile: () => void;
}

export function KidApp({ childId, onSwitchProfile }: Props) {
  const { state } = useStore();
  const lang = state.language;
  const child = state.children.find((c) => c.id === childId);
  const [screen, setScreen] = useState<KidScreen>('home');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // The phone's back button closes an open task before anything else.
  useBackHandler(
    activeTaskId
      ? () => {
          setActiveTaskId(null);
          return true;
        }
      : null,
  );

  // Home scrolls itself to the next station; every other screen starts at its top.
  useEffect(() => {
    if (screen !== 'home') window.scrollTo(0, 0);
  }, [screen]);

  if (!child) return null;

  const activeChallenge = activeTaskId ? state.challenges.find((c) => c.id === activeTaskId) ?? null : null;

  return (
    <div className={`app-shell kid-world theme-${child.avatarTheme}`}>
      <div className="app-frame">
        <World theme={child.avatarTheme} />
        <TopBar stars={child.stars} lang={lang} onSwitchProfile={onSwitchProfile} />
        <div className="screen-content">
          {screen === 'home' && <KidHome child={child} taskOpen={activeTaskId !== null} onOpenTask={setActiveTaskId} />}
          {screen === 'rewards' && <RewardShop child={child} />}
          {screen === 'shop' && <XpShop child={child} />}
          {screen === 'streaks' && <StreaksBadges child={child} />}
        </div>
        <TabBar active={screen} onChange={setScreen} lang={lang} />
      </div>
      {activeChallenge && (
        <TaskDetailModal childId={child.id} challenge={activeChallenge} onClose={() => setActiveTaskId(null)} />
      )}
    </div>
  );
}
