import { useEffect, useState } from 'react';
import { Users, Wallet } from 'lucide-react';
import { GameState, Language, UserProfile } from '../../types/game';
import type { SoundKind } from '../../lib/sound';
import type { WealthSubTab } from './economyPoliticsTypes';
import { PrimaryTabBar } from '../SubMenuBar';
import { WealthTab } from './WealthTab';
import { FamilyTab } from './LifeTabs';

export type KehidupanSection = 'wealth' | 'family';

interface KehidupanTabProps {
  game: GameState;
  language: Language;
  profile: UserProfile;
  initialSection: KehidupanSection;
  initialWealthSub?: WealthSubTab;
  onUpdate: (next: GameState, toast?: string) => void;
  onAdvanceYear: () => void;
  onGoToEvents: () => void;
  onSound: (kind: SoundKind) => void;
  onSectionChange?: (section: KehidupanSection) => void;
}

export function KehidupanTab({
  game,
  language,
  profile,
  initialSection,
  initialWealthSub,
  onUpdate,
  onAdvanceYear,
  onGoToEvents,
  onSound,
  onSectionChange,
}: KehidupanTabProps) {
  const [section, setSection] = useState<KehidupanSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const selectSection = (next: KehidupanSection) => {
    setSection(next);
    onSectionChange?.(next);
    onSound('click');
  };

  return (
    <div className="space-y-4">
      <PrimaryTabBar
        sticky
        ariaLabel="Menu Kehidupan"
        activeId={section}
        items={[
          { id: 'wealth', label: 'Harta & Bisnis', icon: Wallet },
          { id: 'family', label: 'Keluarga', icon: Users },
        ]}
        onSelect={selectSection}
      />

      <div key={section} className="px-panel-in">
        {section === 'wealth' ? (
          <WealthTab
            game={game}
            language={language}
            profile={profile}
            initialWealthSub={initialWealthSub === 'keluarga' ? 'arus_kas' : initialWealthSub}
            onUpdate={onUpdate}
            onAdvanceYear={onAdvanceYear}
            onGoToEvents={onGoToEvents}
            onSound={onSound}
          />
        ) : (
          <FamilyTab game={game} onUpdate={onUpdate} />
        )}
      </div>
    </div>
  );
}
