import { lazy, startTransition, Suspense, useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  History,
  Home,
  Info,
  Landmark,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  RotateCcw,
  Save,
  Settings,
  ShoppingBag,
  Trophy,
  User as UserIcon,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import { BALLOT_FRAMES, SHOP_PRICES } from './data/catalog';
import { normalizeAvatarSeed, pickCharacterAvatarConfig } from './data/avatarPresets';
import { getStageForAge, STAGE_LABELS } from './data/childhood';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AnimatedNumber } from './components/AnimatedNumber';
import { EventMessageSheet } from './components/EventMessageSheet';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FxLayer } from './components/FxLayer';
import { GovDashboardStrip } from './components/GovDashboardStrip';
import { PolicyImpactSummaryCard } from './components/PolicyImpactSummaryCard';
import { SealEmblem, StatBar } from './components/SealEmblem';
import { SplashScreen } from './components/SplashScreen';
import { TutorialBanner } from './components/TutorialBanner';
import bgCityHd from './assets/backgrounds/bg_city.webp';

const MiniGamesModal = lazy(() =>
  import('./components/MiniGamesModal').then((m) => ({ default: m.MiniGamesModal })),
);
import { QuickActivityBar } from './components/QuickActivityBar';
import { PixelAvatarSprite, PixelStage } from './components/PixelStage';
import { YearlyGoalsCard } from './components/YearlyGoalsCard';
import { getYearlyGoals, YearlyGoal } from './lib/yearlyGoals';
import type { CareerSubTab, PoliticsSubTab, WealthSubTab } from './components/tabs/economyPoliticsTypes';
import {
  calcNetWorthFromState,
  createHistoryRecord,
  deleteLocalSave,
  hasClaimedScore,
  hasHistoryForGame,
  loadGameFromLocal,
  LS_HISTORY_KEY,
  LS_PROFILE_KEY,
  markScoreClaimed,
  publishLocalLeaderboardEntry,
  readLocalJson,
  saveGameToLocal,
  trimGameHistory,
} from './lib/localStore';
import { calculateVerifiedScore } from './lib/scoreCalc';
import { formatRp } from './lib/format';
import {
  advanceOneYear,
  applyEventChoice,
  applyMiniGameResult,
  autoCompleteYearActions,
  computeCareerEnding,
  computeInheritancePreview,
  createNewGame,
  createNextGenerationGame,
  ensureWorldMeta,
  formatNameWithDegree,
  getManualYearPendingTasks,
  getWealthSummary,
  guardTransition,
  isSchoolSelectionPending,
  sanitizePendingEvent,
} from './lib/gameEngine';
import { getT } from './lib/i18n';
import { playTone } from './lib/sound';
import {
  AvatarConfig,
  CareerHistoryRecord,
  FamilyBackgroundId,
  GameState,
  GameTab,
  Gender,
  Language,
  ReligionId,
  Screen,
  ThemeMode,
  UserProfile,
  LocalScorePreview,
} from './types/game';

const HistoryScreen = lazy(() => import('./components/SecondaryScreens').then((m) => ({ default: m.HistoryScreen })));
const LeaderboardScreen = lazy(() => import('./components/SecondaryScreens').then((m) => ({ default: m.LeaderboardScreen })));
const SettingsScreen = lazy(() => import('./components/SecondaryScreens').then((m) => ({ default: m.SettingsScreen })));
const ShopScreen = lazy(() => import('./components/SecondaryScreens').then((m) => ({ default: m.ShopScreen })));
const CareerTab = lazy(() => import('./components/tabs/CareerTab').then((m) => ({ default: m.CareerTab })));
const KehidupanTab = lazy(() => import('./components/tabs/KehidupanTab').then((m) => ({ default: m.KehidupanTab })));
const SocialTab = lazy(() => import('./components/tabs/SocialTab').then((m) => ({ default: m.SocialTab })));
const EventsTab = lazy(() => import('./components/tabs/EventsTab').then((m) => ({ default: m.EventsTab })));
const CloudTab = lazy(() => import('./components/tabs/CloudTab').then((m) => ({ default: m.CloudTab })));
const PoliticsTab = lazy(() => import('./components/tabs/PoliticsTab').then((m) => ({ default: m.PoliticsTab })));
const CalendarTab = lazy(() => import('./components/tabs/LifeTabs').then((m) => ({ default: m.CalendarTab })));
const ProfileTab = lazy(() => import('./components/tabs/LifeTabs').then((m) => ({ default: m.ProfileTab })));
import { CharacterCreator } from './components/CharacterCreator';
const loading = (
  <div className="space-y-3 py-1" aria-label="Memuat halaman" aria-busy="true">
    <div className="flex gap-1.5 overflow-hidden">
      <div className="px-skeleton h-10 w-24 shrink-0" />
      <div className="px-skeleton h-10 w-24 shrink-0" />
      <div className="px-skeleton h-10 w-24 shrink-0" />
    </div>
    <div className="px-card p-4 space-y-3">
      <div className="px-skeleton h-3 w-1/3" />
      <div className="px-skeleton h-5 w-2/3" />
      <div className="grid grid-cols-3 gap-2 pt-2">
        <div className="px-skeleton h-10" />
        <div className="px-skeleton h-10" />
        <div className="px-skeleton h-10" />
      </div>
    </div>
    <div className="px-card p-4 space-y-2.5">
      <div className="px-skeleton h-12 w-full" />
      <div className="px-skeleton h-12 w-full" />
      <div className="px-skeleton h-12 w-4/5" />
    </div>
  </div>
);

const DEFAULT_PROFILE: UserProfile = {
  ownerId: 'local',
  displayName: 'Pemain',
  coins: 250,
  unlockedFrames: ['classic'],
  activeFrame: 'classic',
  hasConsultantPack: false,
  dynastyRenamesUsed: 0,
  language: 'id',
  theme: 'light',
  soundEnabled: true,
  autoFillOnAdvance: false,
  liteMode: false,
};

function hydrateGameWithMeta(raw: GameState | null): { state: GameState | null; fixedEvent: boolean } {
  if (!raw) return { state: null, fixedEvent: false };
  const withMeta: GameState = { ...raw, worldMeta: ensureWorldMeta(raw) };
  const sanitized = sanitizePendingEvent(withMeta);
  return { state: sanitized.state, fixedEvent: sanitized.fixed };
}

function hydrateGame(raw: GameState | null): GameState | null {
  return hydrateGameWithMeta(raw).state;
}

const DOCK_TAB_ORDER: Partial<Record<GameTab, number>> = {
  stage: 0,
  career: 1,
  education: 1,
  politics: 2,
  palace: 2,
  wealth: 3,
  family: 3,
  social: 4,
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [tab, setTab] = useState<GameTab>('stage');
  const [tabDirection, setTabDirection] = useState<'left' | 'right' | 'neutral'>('neutral');

  const [profile, setProfile] = useState<UserProfile>(() => ({
    ...DEFAULT_PROFILE,
    ...readLocalJson<Partial<UserProfile> | null>(LS_PROFILE_KEY, null),
  }));
  const [initialLoad] = useState(() =>
    hydrateGameWithMeta(loadGameFromLocal()),
  );
  const [game, setGame] = useState<GameState | null>(initialLoad.state);
  const [history, setHistory] = useState<CareerHistoryRecord[]>(() => {
    const stored = readLocalJson<unknown>(LS_HISTORY_KEY, []);
    return Array.isArray(stored) ? (stored as CareerHistoryRecord[]) : [];
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Preload main tab modules quietly after initial paint so tab switches feel instant with zero loading flash
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void import('./components/tabs/CareerTab');
      void import('./components/tabs/WealthTab');
      void import('./components/tabs/PoliticsTab');
      void import('./components/tabs/LifeTabs');
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
          setIsFullscreen(true);
        } else {
          setIsFullscreen((prev) => !prev);
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const [toast, setToast] = useState<string | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<string | null>(null);
  const [scorePreview, setScorePreview] = useState<LocalScorePreview | null>(null);
  const [showEndModal, setShowEndModal] = useState(
    () => Boolean(initialLoad.state && initialLoad.state.status !== 'active'),
  );
  const [inheritRatio, setInheritRatio] = useState(70);
  const [showTopMenu, setShowTopMenu] = useState(false);
  const [careerInitialSub, setCareerInitialSub] = useState<CareerSubTab | undefined>(undefined);
  const [politicsInitialSub, setPoliticsInitialSub] = useState<PoliticsSubTab | undefined>(undefined);
  const [wealthInitialSub, setWealthInitialSub] = useState<WealthSubTab | undefined>(undefined);
  const [miniGameMode, setMiniGameMode] = useState<'debate' | 'blitz' | null>(null);
  const [celebration, setCelebration] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [selectedHeirId, setSelectedHeirId] = useState<string>('');
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const [confirmRetire, setConfirmRetire] = useState(false);
  const [logExpanded, setLogExpanded] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth >= 640 : true),
  );
  const [actionDeltas, setActionDeltas] = useState<{
    id: number;
    items: { label: string; text: string; positive: boolean }[];
  } | null>(null);
  const [lastYearSummary, setLastYearSummary] = useState<{
    year: number;
    age: number;
    items: { label: string; delta: string; positive: boolean }[];
  } | null>(null);

  const [showSplash, setShowSplash] = useState(true);
  const handleSplashFinish = useCallback(() => setShowSplash(false), []);

  const t = getT(profile.language);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (initialLoad.fixedEvent) {
      setToast('Kejadian lama diperbaiki otomatis agar sesuai usia anak.');
    }
  }, [initialLoad.fixedEvent]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!actionDeltas) return;
    const timer = window.setTimeout(() => setActionDeltas(null), 1900);
    return () => window.clearTimeout(timer);
  }, [actionDeltas]);

  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => setCelebration(false), 3800);
    return () => window.clearTimeout(timer);
  }, [celebration]);

  useEffect(() => {
    if (screen === 'game' && game && game.status !== 'active' && !showEndModal) {
      setShowEndModal(true);
    }
    if (showEndModal && game && game.status !== 'active' && scorePreview?.gameId !== game.id) {
      setScorePreview(calculateLocalCareerScore(game));
    }
  }, [screen, game, showEndModal, scorePreview?.gameId]);

  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [profile.theme]);

  useEffect(() => {
    document.body.classList.toggle('lite-mode', Boolean(profile.liteMode));
  }, [profile.liteMode]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore quota errors
    }
  }, [profile]);

  useEffect(() => {
    if (!game) return;
    const bounded = trimGameHistory(game);
    if (bounded !== game) {
      setGame(bounded);
      return;
    }
    if (!saveGameToLocal(game)) setToast('Autosave gagal: penyimpanan penuh atau diblokir.');
  }, [game]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  const persistProfilePatch = (patch: Partial<Omit<UserProfile, 'ownerId'>>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const earnCoins = (amount: number) => {
    const safe = Math.max(0, Math.round(amount));
    if (safe <= 0) return;
    setProfile((prev) => ({ ...prev, coins: prev.coins + safe }));
  };

  const calculateLocalCareerScore = (state: GameState): LocalScorePreview => {
    const result = calculateVerifiedScore({
      age: state.age,
      officeLevel: state.career.politicalLevel,
      electionWins: state.electionWins,
      netWorth: calcNetWorthFromState(state),
      integrity: state.stats.integritas,
      generation: state.generation,
      ottCount: state.ottCount,
      legacyScoreBonus: state.legacyScoreBonus,
      actionRecords: state.actionRecords,
    });
    return {
      verifiedScore: result.verifiedScore,
      breakdown: result.breakdown,
      rankTier: result.rankTier,
      rewardCoins: result.rewardCoins,
      calculatedAt: new Date().toISOString(),
      alreadyClaimed: hasClaimedScore(state.id),
      gameId: state.id,
    };
  };

  const handleStartNewGame = (data: {
    firstName: string;
    dynastyName: string;
    gender: Gender;
    avatar?: AvatarConfig;
    provinceId: number;
    regencyName: string;
    background: FamilyBackgroundId;
    religion?: ReligionId;
  }) => {
    const newState = createNewGame(data);
    setGame(newState);
    setScorePreview(null);
    setCloudStatus(null);
    setTab('stage');
    setScreen('game');
    setShowEndModal(false);
    setCelebration(true);
    playTone(profile.soundEnabled, 'fanfare');
    showToast(`Selamat lahir, ${newState.firstName} ${newState.dynastyName}!`);
  };

  const handleUpdateGame = (proposed: GameState, msg?: string) => {
    if (game && game.status !== 'active') {
      setShowEndModal(true);
      showToast('Perjalanan karakter ini sudah berakhir.');
      return;
    }
    const next = game ? guardTransition(game, proposed) : proposed;
    let coinBonus = 0;
    if (game) {
      if (next.electionWins > game.electionWins) {
        setCelebration(true);
        playTone(profile.soundEnabled, 'fanfare');
        coinBonus += 40;
      } else if (next.career.politicalLevel > game.career.politicalLevel) {
        setCelebration(true);
        playTone(profile.soundEnabled, 'levelup');
        coinBonus += 20;
      }
      if (next.education.highestDegree !== game.education.highestDegree) {
        coinBonus += 15;
      }
      if (next.family.spouse && !game.family.spouse) {
        coinBonus += 15;
      }
      if (next.family.children.length > game.family.children.length) {
        coinBonus += 10;
      }
      if (next.businesses.length > game.businesses.length) {
        coinBonus += 10;
      }
      const prevGov = game.worldMeta?.governance;
      const nextGov = next.worldMeta?.governance;
      const prevProg = prevGov?.completedPrograms?.length ?? 0;
      const nextProg = nextGov?.completedPrograms?.length ?? 0;
      if (nextProg > prevProg) {
        coinBonus += (nextProg - prevProg) * 10;
      }
      const prevSummits = prevGov?.attendedSummits?.length ?? 0;
      const nextSummits = nextGov?.attendedSummits?.length ?? 0;
      if (nextSummits > prevSummits) {
        coinBonus += (nextSummits - prevSummits) * 12;
      }
      if (
        prevGov?.commissionActionsYear === nextGov?.commissionActionsYear &&
        (nextGov?.commissionActionsUsed ?? 0) > (prevGov?.commissionActionsUsed ?? 0)
      ) {
        coinBonus += 8;
      }
      if (
        prevGov?.diplomacyActionsYear === nextGov?.diplomacyActionsYear &&
        (nextGov?.diplomacyActionsUsed ?? 0) > (prevGov?.diplomacyActionsUsed ?? 0)
      ) {
        coinBonus += 8;
      }

      if (next.year === game.year) {
        const deltaItems: { label: string; text: string; positive: boolean }[] = [];
        const cashDiff = Math.round(next.cash - game.cash);
        if (Math.abs(cashDiff) >= 1000) {
          deltaItems.push({
            label: 'Kas',
            text: `${cashDiff > 0 ? '+' : ''}${formatRp(cashDiff)}`,
            positive: cashDiff > 0,
          });
        }
        const pushStat = (label: string, prevVal: number, nextVal: number) => {
          const d = Math.round((nextVal - prevVal) * 10) / 10;
          if (Math.abs(d) >= 1) {
            deltaItems.push({
              label,
              text: `${d > 0 ? '+' : ''}${Math.round(d)}`,
              positive: d > 0,
            });
          }
        };
        pushStat('Publik', game.publicApproval, next.publicApproval);
        pushStat('Percaya', prevGov?.trust ?? 60, nextGov?.trust ?? 60);
        pushStat('Pop', game.stats.popularitas, next.stats.popularitas);
        pushStat('Integritas', game.stats.integritas, next.stats.integritas);
        pushStat('Karisma', game.stats.karisma, next.stats.karisma);
        pushStat('Cerdas', game.stats.kecerdasan, next.stats.kecerdasan);
        pushStat('Sehat', game.stats.kesehatan, next.stats.kesehatan);
        pushStat('Jaringan', game.stats.jaringan, next.stats.jaringan);
        if (deltaItems.length > 0) {
          setActionDeltas({ id: Date.now(), items: deltaItems.slice(0, 5) });
        }
      }
    }
    if (coinBonus > 0) earnCoins(coinBonus);
    setGame(hydrateGame(next));
    if (msg) {
      showToast(coinBonus > 0 ? `${msg} · +${coinBonus} koin` : msg);
    } else if (coinBonus > 0) {
      showToast(`+${coinBonus} koin didapat!`);
    }
    if (next.status !== 'active' && !showEndModal) {
      setShowEndModal(true);
      if (next.status === 'imprisoned') playTone(profile.soundEnabled, 'ott');
      setScorePreview(calculateLocalCareerScore(next));
    }
  };

  const handleAdvanceYear = () => {
    if (!game) return;
    if (game.status !== 'active') {
      setShowEndModal(true);
      setScorePreview(calculateLocalCareerScore(game));
      return;
    }
    if (game.activeElection && game.year >= game.activeElection.year) {
      setTab('politics');
      setPoliticsInitialSub('pencalonan');
      playTone(profile.soundEnabled, 'warn');
      showToast(`Selesaikan pemilu ${game.activeElection.year} sebelum melanjutkan tahun.`);
      return;
    }

    const autoFill = profile.autoFillOnAdvance ?? false;
    let baseState = game;
    let autoSummary = '';

    if (autoFill) {
      const filled = autoCompleteYearActions(game);
      baseState = filled.state;
      const parts: string[] = [];
      if (filled.schoolPickedName) parts.push(`sekolah ${filled.schoolPickedName}`);
      if (filled.activitiesFilled > 0) parts.push(`${filled.activitiesFilled} aktivitas`);
      if (filled.homeActivitiesFilled > 0) parts.push(`${filled.homeActivitiesFilled} kegiatan rumah`);
      if (filled.resolvedEventTitle) parts.push('1 kejadian');
      if (parts.length > 0) autoSummary = `${parts.join(', ')} selesai otomatis`;
    } else {
      const pending = getManualYearPendingTasks(game);
      if (pending.length > 0) {
        const first = pending[0];
        playTone(profile.soundEnabled, 'warn');
        if (first.key === 'school') {
          setCareerInitialSub('pendidikan');
          setTab('education');
          setShowTopMenu(false);
          showToast(`Mode Manual: ${first.label} dulu sebelum +1 Tahun!`);
        } else if (first.key === 'event') {
          setTab('stage');
          setShowTopMenu(false);
          showToast('Mode Manual: jawab kejadian tahun ini dulu sebelum +1 Tahun!');
        } else if (first.key === 'home') {
          setTab('family');
          setShowTopMenu(false);
          showToast(`Mode Manual: selesaikan ${first.label} sebelum +1 Tahun!`);
        } else {
          setTab('stage');
          setShowTopMenu(false);
          showToast(`Mode Manual: selesaikan ${first.label} sebelum +1 Tahun!`);
        }
        return;
      }
    }

    if (baseState.status !== 'active') {
      setGame(guardTransition(game, baseState));
      setShowEndModal(true);
      setScorePreview(calculateLocalCareerScore(baseState));
      return;
    }

    const next = guardTransition(game, advanceOneYear(baseState));
    setGame(next);
    if (next.status === 'active') {
      const items: { label: string; delta: string; positive: boolean }[] = [];
      const dCash = Math.round(next.cash - baseState.cash);
      if (dCash !== 0) items.push({ label: 'Kas', delta: `${dCash > 0 ? '+' : ''}${formatRp(dCash)}`, positive: dCash > 0 });
      const statPairs: [string, number][] = [
        ['Sehat', next.stats.kesehatan - baseState.stats.kesehatan],
        ['Cerdas', next.stats.kecerdasan - baseState.stats.kecerdasan],
        ['Karisma', next.stats.karisma - baseState.stats.karisma],
        ['Integritas', next.stats.integritas - baseState.stats.integritas],
        ['Pop', next.stats.popularitas - baseState.stats.popularitas],
        ['Jaringan', next.stats.jaringan - baseState.stats.jaringan],
      ];
      for (const [label, diff] of statPairs) {
        if (diff !== 0) {
          items.push({ label, delta: `${diff > 0 ? '+' : ''}${diff}`, positive: diff > 0 });
        }
      }
      setLastYearSummary({ year: next.year, age: next.age, items });
    } else {
      setLastYearSummary(null);
    }
    let yearCoins = 0;
    if (next.status === 'active') {
      yearCoins = next.age < 18 ? 3 : 5;
      if (next.career.politicalLevel >= 4 && next.publicApproval >= 75) {
        yearCoins += 5;
      }
      if (next.age === 3 || next.age === 6 || next.age === 13 || next.age === 16 || next.age === 18) {
        yearCoins += 10;
      }
      earnCoins(yearCoins);
    }
    if (next.status === 'imprisoned') {
      playTone(profile.soundEnabled, 'ott');
    } else if (next.status !== 'active') {
      playTone(profile.soundEnabled, 'gavel');
    } else if (next.age === 3 || next.age === 6 || next.age === 13 || next.age === 16 || next.age === 18) {
      playTone(profile.soundEnabled, 'levelup');
      setCelebration(true);
    } else {
      playTone(profile.soundEnabled, 'year');
    }

    if (next.status !== 'active') {
      setShowEndModal(true);
      setScorePreview(calculateLocalCareerScore(next));
    } else if (isSchoolSelectionPending(next)) {
      const lvlLabel = next.education.currentLevel === 'PAUD' ? 'PAUD / TK' : next.education.currentLevel;
      setCareerInitialSub('pendidikan');
      setTab('education');
      setShowTopMenu(false);
      showToast(
        autoFill
          ? `Tahun ${next.year} · Saatnya sekolah ${lvlLabel} (otomatis dipilih saat +1 THN berikutnya).${yearCoins > 0 ? ` · +${yearCoins} koin` : ''}`
          : `Saatnya memilih sekolah ${lvlLabel}!${yearCoins > 0 ? ` · +${yearCoins} koin` : ''}`,
      );
    } else {
      if (autoFill && autoSummary) {
        showToast(`Tahun ${next.year} · ${autoSummary}${yearCoins > 0 ? ` · +${yearCoins} koin` : ''}`);
      } else if (yearCoins > 0) {
        showToast(`Tahun ${next.year} · +${yearCoins} koin`);
      }
    }
  };

  const handleSaveLocal = () => {
    if (!game) return;
    setCloudBusy(true);
    const ok = saveGameToLocal(game);
    setCloudStatus(
      ok
        ? `Tersimpan lokal (${game.firstName}, ${game.year}).`
        : 'Penyimpanan lokal penuh atau diblokir peramban.',
    );
    playTone(profile.soundEnabled, ok ? 'good' : 'warn');
    setCloudBusy(false);
  };

  const handleLoadLocal = () => {
    setCloudBusy(true);
    const loaded = loadGameFromLocal();
    if (!loaded) {
      setCloudStatus('Belum ada data simpanan lokal di perangkat ini.');
    } else {
      const res = hydrateGameWithMeta(loaded);
      setGame(res.state);
      setScorePreview(null);
      setCloudStatus(
        res.fixedEvent
          ? `Memuat ${loaded.firstName} (${loaded.year}) & memperbaiki kejadian agar sesuai usia.`
          : `Memuat ${loaded.firstName} ${loaded.dynastyName} (${loaded.year}).`,
      );
      playTone(profile.soundEnabled, 'levelup');
    }
    setCloudBusy(false);
  };

  const handleDeleteLocal = () => {
    deleteLocalSave();
    setGame(null);
    setScreen('menu');
    setTab('stage');
    setCloudStatus(null);
    showToast('Simpanan aktif lokal telah dihapus.');
  };

  const handleVerifyAndPublish = async () => {
    if (!game) return;
    setCloudBusy(true);
    setCloudStatus(null);
    try {
      const preview = calculateLocalCareerScore(game);
      setScorePreview(preview);
      publishLocalLeaderboardEntry(profile, game, preview.verifiedScore);

      if (hasClaimedScore(game.id)) {
        setScorePreview({ ...preview, alreadyClaimed: true });
        setCloudStatus(
          `Skor karier ${preview.verifiedScore.toLocaleString('id-ID')} (${preview.rankTier}) tersimpan di perangkat ini. Hadiah sesi ini sudah diklaim.`,
        );
        playTone(profile.soundEnabled, 'click');
      } else if (preview.rewardCoins <= 0) {
        setCloudStatus('Skor karier tersimpan di perangkat ini. Tidak ada hadiah koin untuk skor ini.');
        playTone(profile.soundEnabled, 'click');
      } else if (!markScoreClaimed(game.id)) {
        setCloudStatus('Skor tersimpan, tetapi status klaim tidak dapat disimpan. Hadiah belum diberikan agar tidak terjadi klaim ganda.');
        playTone(profile.soundEnabled, 'warn');
      } else {
        earnCoins(preview.rewardCoins);
        setScorePreview({ ...preview, alreadyClaimed: true });
        setCloudStatus(
          `Skor karier ${preview.verifiedScore.toLocaleString('id-ID')} (${preview.rankTier}) tersimpan lokal · +${preview.rewardCoins} koin.`,
        );
        playTone(profile.soundEnabled, 'coin');
      }
    } catch (err) {
      setCloudStatus(err instanceof Error ? err.message : 'Gagal menyimpan skor karier.');
    } finally {
      setCloudBusy(false);
    }
  };

  const performRetire = () => {
    if (!game) return;
    setConfirmRetire(false);
    const retired: GameState = {
      ...game,
      status: 'retired',
      activeElection: null,
      pendingEvent: null,
      endReason: 'Pensiun dengan hormat setelah mengabdi kepada bangsa',
    };
    setGame(retired);
    setShowEndModal(true);
    if (retired.family.children.length > 0) {
      setSelectedHeirId(retired.family.children[0].id);
    }
    setScorePreview(calculateLocalCareerScore(retired));
  };

  const handleRetireTrigger = () => {
    if (!game) return;
    setConfirmRetire(true);
  };

  const handleFinalizeArchive = async (continueAsHeir: boolean, startNew = false) => {
    if (!game) return;
    const localCalc = calculateVerifiedScore({
      age: game.age,
      officeLevel: game.career.politicalLevel,
      electionWins: game.electionWins,
      netWorth: calcNetWorthFromState(game),
      integrity: game.stats.integritas,
      generation: game.generation,
      ottCount: game.ottCount,
      legacyScoreBonus: game.legacyScoreBonus,
      actionRecords: game.actionRecords,
    });
    const verifiedScore = localCalc.verifiedScore;
    const ending = computeCareerEnding(game);
    const meta = ensureWorldMeta(game);

    if (!hasHistoryForGame(history, game.id)) {
      const record = createHistoryRecord(game, verifiedScore, {
        endingTitle: ending.title,
        endingSummary: ending.summary,
        achievements: meta.achievementsUnlocked ?? [],
      });
      setHistory((prev) => [record, ...prev]);
    }
    publishLocalLeaderboardEntry(profile, game, verifiedScore);

    const eligibleChildren = game.family.children.filter((c) => c.age >= 0);
    if (continueAsHeir && eligibleChildren.length > 0) {
      const heir =
        eligibleChildren.find((c) => c.id === selectedHeirId) ?? eligibleChildren[0];
      const nextGen = createNextGenerationGame({
        previousGame: game,
        heirId: heir.id,
        inheritRatio,
      });
      setGame(nextGen);
      setScorePreview(null);
      setLastYearSummary(null);
      setShowEndModal(false);
      setSelectedHeirId('');
      setTab('stage');
      setCelebration(true);
      playTone(profile.soundEnabled, 'fanfare');
      showToast(`Estafet dinasti dilanjutkan sebagai ${nextGen.firstName} (Gen. ${nextGen.generation} · Usia ${nextGen.age} thn).`);
    } else {
      deleteLocalSave();
      setGame(null);
      setScorePreview(null);
      setLastYearSummary(null);
      setSelectedHeirId('');
      setShowEndModal(false);
      setTab('stage');
      if (startNew) {
        setScreen('create');
        showToast('Arsip karier tersimpan. Silakan buat karakter baru.');
      } else {
        setScreen('history');
        showToast('Arsip karier tersimpan di Riwayat.');
      }
    }
  };

  const activeFrameObj = BALLOT_FRAMES.find((f) => f.id === profile.activeFrame) ?? BALLOT_FRAMES[0];

  const renderContent = () => {
    if (screen === 'create') {
      return (
        <CharacterCreator
          language={profile.language}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onCancel={() => setScreen('menu')}
          onConfirm={handleStartNewGame}
        />
      );
    }

    if (screen === 'history') {
      return (
        <HistoryScreen
          records={history}
          language={profile.language}
          onBack={() => setScreen(game ? 'game' : 'menu')}
        />
      );
    }

    if (screen === 'leaderboard') {
      return (
        <LeaderboardScreen
          language={profile.language}
          onBack={() => setScreen(game ? 'game' : 'menu')}
          currentUid="local"
          hasActiveGame={Boolean(game)}
          submitting={cloudBusy}
          statusMsg={cloudStatus}
          onSubmitCurrent={handleVerifyAndPublish}
        />
      );
    }

    if (screen === 'shop') {
      return (
        <ShopScreen
          profile={profile}
          language={profile.language}
          activeGame={game}
          onBack={() => setScreen(game ? 'game' : 'menu')}
          onBuyConsultant={() => {
            persistProfilePatch({
              coins: profile.coins - SHOP_PRICES.consultantPack,
              hasConsultantPack: true,
            });
            playTone(profile.soundEnabled, 'coin');
          }}
          onBuyFrame={(frameId, cost) => {
            persistProfilePatch({
              coins: profile.coins - cost,
              unlockedFrames: Array.from(new Set([...profile.unlockedFrames, frameId])),
              activeFrame: frameId,
            });
            playTone(profile.soundEnabled, 'coin');
          }}
          onEquipFrame={(frameId) => {
            persistProfilePatch({ activeFrame: frameId });
            playTone(profile.soundEnabled, 'click');
          }}
          onRenameDynasty={(newName) => {
            if (!game) return;
            persistProfilePatch({
              coins: profile.coins - SHOP_PRICES.dynastyRename,
              dynastyRenamesUsed: profile.dynastyRenamesUsed + 1,
            });
            setGame({ ...game, dynastyName: newName });
            playTone(profile.soundEnabled, 'coin');
          }}
        />
      );
    }

    if (screen === 'settings') {
      return (
        <SettingsScreen
          language={profile.language}
          theme={profile.theme}
          soundEnabled={profile.soundEnabled}
          autoFillOnAdvance={profile.autoFillOnAdvance ?? false}
          liteMode={Boolean(profile.liteMode)}
          onBack={() => setScreen(game ? 'game' : 'menu')}
          onChangeLanguage={(language: Language) => persistProfilePatch({ language })}
          onChangeTheme={(theme: ThemeMode) => persistProfilePatch({ theme })}
          onChangeSound={(soundEnabled: boolean) => persistProfilePatch({ soundEnabled })}
          onChangeAutoFill={(autoFillOnAdvance: boolean) => persistProfilePatch({ autoFillOnAdvance })}
          onChangeLiteMode={(liteMode: boolean) => persistProfilePatch({ liteMode })}
        />
      );
    }

    // ACTIVE GAME (Pixel 2D Kairosoft + Android Bottom Dock on Mobile & Desktop)
    if (screen === 'game' && game) {
      const wealth = getWealthSummary(game);
      const isMinor = game.age < 18;
      const meta = ensureWorldMeta(game);
      const ch = meta.childhood;
      const stageMeta = STAGE_LABELS[getStageForAge(game.age)];
      const recentLog = [...game.log].reverse().slice(0, 5);
      const yearlyGoals = getYearlyGoals(game);

      const navigateTabWithDirection = (target: GameTab) => {
        const fromIdx = DOCK_TAB_ORDER[tab];
        const toIdx = DOCK_TAB_ORDER[target];
        if (fromIdx !== undefined && toIdx !== undefined && fromIdx !== toIdx) {
          setTabDirection(toIdx > fromIdx ? 'right' : 'left');
        } else {
          setTabDirection('neutral');
        }
        startTransition(() => {
          setTab(target);
        });
      };

      const handleSelectGoal = (goal: YearlyGoal) => {
        if (goal.careerSub) setCareerInitialSub(goal.careerSub);
        else if (goal.targetTab === 'education') setCareerInitialSub('pendidikan');
        if (goal.politicsSub) setPoliticsInitialSub(goal.politicsSub);
        if (goal.wealthSub && goal.wealthSub !== 'keluarga') setWealthInitialSub(goal.wealthSub);
        navigateTabWithDirection(
          goal.targetTab === 'wealth' && goal.wealthSub === 'keluarga' ? 'family' : goal.targetTab,
        );
        setShowTopMenu(false);
        playTone(profile.soundEnabled, 'click');
      };

      const switchTab = (next: GameTab) => {
        const target = next === 'activities' ? 'events' : next;
        if (target === 'education') {
          setCareerInitialSub('pendidikan');
        } else if (target === 'career') {
          setCareerInitialSub(undefined);
        } else if (target === 'palace') {
          setPoliticsInitialSub('istana');
        } else if (target === 'politics') {
          setPoliticsInitialSub(undefined);
        } else if (target === 'wealth') {
          setWealthInitialSub('arus_kas');
        }
        navigateTabWithDirection(target);
        setShowTopMenu(false);
        playTone(profile.soundEnabled, 'click');
      };

      // Five main sections: Panggung, Karier, Politik, Kehidupan (Harta + Keluarga), and Sosial & Amal.
      const dockItems = [
        { id: 'stage' as GameTab, label: 'Panggung', icon: Home, dot: false, activeIds: ['stage'] },
        {
          id: 'career' as GameTab,
          label: 'Karier',
          icon: Briefcase,
          dot: false,
          activeIds: ['career', 'education'],
        },
        {
          id: 'politics' as GameTab,
          label: 'Politik',
          icon: Landmark,
          dot: Boolean(game.activeElection),
          activeIds: ['politics', 'palace'],
        },
        {
          id: 'wealth' as GameTab,
          label: 'Kehidupan',
          icon: Users,
          dot: false,
          activeIds: ['wealth', 'family'],
        },
        {
          id: 'social' as GameTab,
          label: 'Sosial',
          icon: HeartHandshake,
          dot: Boolean(meta.social?.spiritual?.hajiQueue && meta.social.spiritual.hajiQueue.yearsRemaining === 0),
          activeIds: ['social'],
        },
      ];

      return (
        <div className="min-h-screen px-canvas-bg text-[#3B2A1E] dark:text-[#F7F1E3] flex flex-col">
          {/* Compact Single-Line Top HUD with Right-Side Hamburger Menu emerging from beneath Header */}
          <div className="sticky top-0 z-40 w-full">
            <header className="relative z-20 w-full bg-[#FFFDF7] dark:bg-[#272133] border-b-2 border-[#3E2C1E] dark:border-[#8B7BA3] py-2">
              <div className="px-shell flex items-center justify-between gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => switchTab('profile')}
                  className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                >
                  <div className="bg-[#EFE2C5] dark:bg-[#352C44] border-2 border-[#3E2C1E] dark:border-[#8B7BA3] rounded-xl w-11 h-11 sm:w-12 sm:h-12 overflow-hidden flex items-center justify-center shrink-0">
                    <PixelAvatarSprite
                      variant="bust"
                      gender={game.gender}
                      age={game.age}
                      politicalLevel={game.career.politicalLevel}
                      schoolLevel={game.education.currentLevel}
                      avatar={game.avatar}
                      workPath={game.career.workPath}
                      workJobId={game.career.workJobId}
                      bureaucracyTrack={game.career.bureaucracyTrack}
                      isRetired={game.status === 'retired'}
                      seed={`${game.firstName}:${game.dynastyName}`}
                      size={44}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="text-left min-w-0 flex-1">
                    <div
                      className="font-pixel text-xs sm:text-sm font-bold truncate leading-tight text-[#1C130C] dark:text-white"
                      title={formatNameWithDegree(game.firstName, game.dynastyName, game.education)}
                    >
                      {formatNameWithDegree(game.firstName, game.dynastyName, game.education)}
                    </div>
                    <div className="px-num text-[11px] sm:text-xs text-[#4A3525] dark:text-[#E3DAF0] truncate">
                      <span>{game.year} · {game.age} thn</span>
                      <span className="hidden sm:inline"> · {stageMeta.label}</span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => switchTab('wealth')}
                    className="px-card-flat px-2 sm:px-2.5 py-1 px-num text-xs font-bold text-[#2F7536] dark:text-[#7BE082] whitespace-nowrap cursor-pointer min-h-[36px] sm:min-h-[38px] flex items-center"
                    title="Lihat Pemasukan, Pengeluaran & Harta"
                  >
                    {isMinor ? (
                      <AnimatedNumber value={ch.allowance} format={(n) => `Saku ${Math.round(n)}rb`} />
                    ) : (
                      <AnimatedNumber value={wealth.cash} format={(n) => formatRp(Math.round(n))} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => persistProfilePatch({ soundEnabled: !profile.soundEnabled })}
                    className="px-btn p-1.5 sm:p-2 bg-[#FFFDF7] dark:bg-[#352C44] min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Suara Chiptune"
                  >
                    {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowTopMenu((v) => !v);
                      playTone(profile.soundEnabled, 'click');
                    }}
                    aria-label="Menu & Keluar"
                    aria-expanded={showTopMenu}
                    className={`px-btn p-1.5 sm:p-2 min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      showTopMenu
                        ? 'bg-[#E5A93B] text-[#2B1C0E]'
                        : 'bg-[#FFFDF7] dark:bg-[#352C44]'
                    }`}
                  >
                    {showTopMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </header>

            {/* Backdrop below header (z-10 < header z-20) */}
            <div
              className={`fixed inset-0 z-10 bg-black/40 backdrop-blur-[1px] transition-opacity duration-200 ease-out ${
                showTopMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
              onClick={() => setShowTopMenu(false)}
              aria-hidden={!showTopMenu}
            />

            {/* Slide-down Dropdown Panel anchored cleanly beneath header (full-width on Android, right-aligned on desktop) */}
            <div
              className="absolute top-full inset-x-0 z-10 overflow-hidden pb-6 pointer-events-none"
              aria-hidden={!showTopMenu}
            >
              <div className="px-shell px-0 flex justify-end">
                <div
                  className={`w-full sm:w-[320px] bg-[#FFFDF7] dark:bg-[#272133] border-b-2 sm:border-l-2 border-[#3E2C1E] dark:border-[#8B7BA3] rounded-b-2xl sm:rounded-br-none shadow-xl overflow-hidden will-change-transform transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showTopMenu
                      ? 'translate-y-0 opacity-100 pointer-events-auto'
                      : '-translate-y-full opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="p-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { label: 'Profil', icon: UserIcon, onClick: () => switchTab('profile'), active: tab === 'profile' },
                          { label: 'Simpan Lokal', icon: Save, onClick: () => switchTab('cloud'), active: tab === 'cloud' },
                          { label: 'Riwayat', icon: History, onClick: () => { setShowTopMenu(false); setScreen('history'); }, active: false },
                          { label: 'Papan Lokal', icon: Trophy, onClick: () => { setShowTopMenu(false); setScreen('leaderboard'); }, active: false },
                          { label: 'Toko Koin', icon: ShoppingBag, onClick: () => { setShowTopMenu(false); setScreen('shop'); }, active: false },
                          { label: 'Pengaturan', icon: Settings, onClick: () => { setShowTopMenu(false); setScreen('settings'); }, active: false },
                        ] as const
                      ).map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={item.onClick}
                            tabIndex={showTopMenu ? 0 : -1}
                            className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[46px] rounded-xl text-left text-xs font-bold border transition-colors cursor-pointer min-w-0 ${
                              item.active
                                ? 'bg-[#E5A93B]/25 border-[#C99B3B]/60 text-[#1C130C] dark:text-white'
                                : 'bg-[#F7EED7]/70 dark:bg-[#31283F]/75 border-[#3E2C1E]/15 dark:border-white/10 hover:bg-[#EFE2C5] dark:hover:bg-[#3C324C] text-[#2B1D13] dark:text-[#F7F1E3]'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0 text-[#4A3525] dark:text-[#FFD06B]" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t border-[#EFE2C5] dark:border-[#362E44]">
                      <button
                        type="button"
                        tabIndex={showTopMenu ? 0 : -1}
                        onClick={() => {
                          setShowTopMenu(false);
                          setScreen('menu');
                        }}
                        className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-extrabold border border-[#C43E2F]/35 bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] active:scale-[0.99] transition-all cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Keluar ke Menu Utama</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main scrollable content: edge-to-edge shell with comfortable inner breathing room */}
          <main className="flex-1 px-shell pt-3 sm:pt-4 pb-main-safe space-y-3 sm:space-y-4 min-w-0 px-screen-enter overflow-x-clip">
            <div
              key={tab}
              className={`${
                tabDirection === 'right'
                  ? 'px-tab-in-right'
                  : tabDirection === 'left'
                    ? 'px-tab-in-left'
                    : 'animate-page-enter'
              } min-w-0`}
            >
            {/* STAGE HOME TAB: Dasbor Pemerintahan (Dewasa) -> Karakter -> Aktivitas Cepat -> Statistik Utama -> Rival -> Catatan */}
            {tab === 'stage' && (
              <div className="space-y-3 sm:space-y-4 min-w-0">
                {!isMinor && (
                  <GovDashboardStrip
                    game={game}
                    onUpdate={handleUpdateGame}
                    onOpenPolitics={(sub) => {
                      setPoliticsInitialSub(sub);
                      navigateTabWithDirection(sub === 'istana' ? 'palace' : 'politics');
                      playTone(profile.soundEnabled, 'click');
                    }}
                    onOpenWealth={() => switchTab('wealth')}
                    onSound={(k) => playTone(profile.soundEnabled, k)}
                  />
                )}
                {!isMinor && (
                  <PolicyImpactSummaryCard
                    game={game}
                    onOpenPolitics={(sub) => {
                      setPoliticsInitialSub(sub);
                      navigateTabWithDirection(sub === 'istana' ? 'palace' : 'politics');
                      playTone(profile.soundEnabled, 'click');
                    }}
                    onSound={(k) => playTone(profile.soundEnabled, k)}
                  />
                )}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start min-w-0">
                  <div className="lg:col-span-7 space-y-3 min-w-0">
                    {!meta.tutorialCompleted && (
                      <TutorialBanner
                        onDismiss={() =>
                          setGame((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  worldMeta: {
                                    ...ensureWorldMeta(prev),
                                    tutorialCompleted: true,
                                  },
                                }
                              : prev,
                          )
                        }
                      />
                    )}
                    {lastYearSummary && (
                      <div className="px-card-flat px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[#FFFBF0] dark:bg-[#231D2E]">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="px-num font-extrabold text-[#1C130C] dark:text-white whitespace-nowrap">
                            {lastYearSummary.year} · {lastYearSummary.age} thn
                          </span>
                          {lastYearSummary.items.length === 0 ? (
                            <span className="text-[#5A4331] dark:text-[#DDD2EC]">Stabil tanpa perubahan besar</span>
                          ) : (
                            lastYearSummary.items.map((it) => (
                              <span
                                key={it.label}
                                className={`px-num px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                  it.positive
                                    ? 'bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092]'
                                    : 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#8F2418] dark:text-[#FF9E8E]'
                                }`}
                              >
                                {it.label} {it.delta}
                              </span>
                            ))
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setLastYearSummary(null)}
                          aria-label="Tutup ringkasan tahunan"
                          className="p-0.5 rounded text-[#5A4331] dark:text-[#DDD2EC] hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] shrink-0 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    {game.age >= 58 && game.status === 'active' && (
                      <div className="px-card-flat px-3 py-2 flex flex-wrap items-center justify-between gap-2 bg-[#FFF8E6] dark:bg-[#2F271B] border-[#E5A93B]/60">
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold text-[#8F5F0D] dark:text-[#FFD06B]">
                            Masa Senja · Usia {game.age} thn
                          </div>
                          <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">
                            {game.family.children.length > 0
                              ? `${game.family.children.length} anak siap melanjutkan dinasti saat kamu pensiun.`
                              : 'Belum ada anak penerus dinasti — tetap jaga kesehatan & warisan nama.'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRetireTrigger}
                          className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B] min-h-[34px] shrink-0 cursor-pointer active:scale-[0.95] transition-all"
                        >
                          Pensiun
                        </button>
                      </div>
                    )}
                    <PixelStage
                      game={game}
                      celebration={celebration}
                      frameClassName={activeFrameObj.className}
                      liteMode={Boolean(profile.liteMode)}
                    />

                    {/* Statistik Utama tepat di atas Aktivitas Tahunan (selalu terbuka) */}
                    <div className="px-card p-3 sm:p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-pixel text-xs sm:text-sm font-bold leading-tight">Statistik Utama</h3>
                        <span className="px-num text-xs font-bold text-[#9E6B15] dark:text-[#FFD06B] whitespace-nowrap shrink-0">
                          {profile.coins} Koin
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 px-stagger-grid">
                          <StatBar label="Sehat" value={game.stats.kesehatan} tone="forest" />
                          <StatBar label="Cerdas" value={game.stats.kecerdasan} tone="slate" />
                          <StatBar label="Karisma" value={game.stats.karisma} tone="bronze" />
                          <StatBar label="Integritas" value={game.stats.integritas} tone="forest" />
                          <StatBar label="Populer" value={game.stats.popularitas} tone="crimson" />
                          <StatBar label="Jaringan" value={game.stats.jaringan} tone="bronze" />
                        </div>

                        {!isMinor && (
                          <div className="pt-2.5 border-t border-[#3E2C1E]/15 dark:border-white/15">
                            <StatBar label="Kepuasan Publik" value={game.publicApproval} tone="forest" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Aktivitas Tahunan Berbasis Ikon (di bawah Statistik Utama) */}
                    <QuickActivityBar
                      game={game}
                      onUpdate={handleUpdateGame}
                      onSound={(k) => playTone(profile.soundEnabled, k)}
                      autoFillOnAdvance={profile.autoFillOnAdvance ?? false}
                      onToggleAutoFill={() => {
                        const nextVal = !(profile.autoFillOnAdvance ?? false);
                        persistProfilePatch({ autoFillOnAdvance: nextVal });
                        showToast(
                          nextVal
                            ? 'Peringatan: Otomatis aktif! Disarankan main manual. Semua tugas tahunan akan dipilih otomatis secara seimbang saat +1 THN.'
                            : 'Mode manual aktif: selesaikan semua tugas tahun ini sebelum bisa +1 THN.',
                        );
                        playTone(profile.soundEnabled, nextVal ? 'warn' : 'click');
                      }}
                    />
                  </div>

                  <div className="lg:col-span-5 space-y-3 min-w-0">
                    <YearlyGoalsCard goals={yearlyGoals} onSelectGoal={handleSelectGoal} />

                    {/* Recent Chronicle (collapsible on mobile for calmer pacing) */}
                    <div className="px-card p-3 sm:p-4">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLogExpanded((v) => !v);
                            playTone(profile.soundEnabled, 'click');
                          }}
                          aria-expanded={logExpanded}
                          className="flex items-center gap-1.5 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <h3 className="font-pixel text-xs sm:text-sm font-bold truncate">Catatan Terbaru</h3>
                          {!logExpanded && (
                            <span className="px-num text-[10px] text-[#5A4331] dark:text-[#DDD2EC] shrink-0">
                              ({recentLog.length})
                            </span>
                          )}
                          {logExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-[#5A4331] dark:text-[#DDD2EC] shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-[#5A4331] dark:text-[#DDD2EC] shrink-0" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => switchTab('calendar')}
                          className="font-pixel text-xs text-[#4A3525] dark:text-[#E3DAF0] underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Lihat Semua
                        </button>
                      </div>
                      {!logExpanded && recentLog[0] && (
                        <p className="text-[11px] text-[#5A4331] dark:text-[#DDD2EC] truncate mt-1">
                          {recentLog[0].age} thn · {recentLog[0].text}
                        </p>
                      )}
                      {logExpanded && (
                        <div className="mt-2 divide-y divide-[#EFE2C5] dark:divide-[#352C44] text-xs lg:max-h-[240px] lg:overflow-y-auto lg:pr-1 px-tab-panel">
                          {recentLog.map((e, idx) => (
                            <div key={`${e.year}-${idx}`} className="py-2 flex gap-2.5">
                              <span className="px-num text-xs text-[#4A3525] dark:text-[#E3DAF0] shrink-0">
                                {e.age} thn
                              </span>
                              <span className="leading-relaxed min-w-0 break-words">{e.text}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <Suspense fallback={loading}>
            <div key={tab} className="px-panel-in">
            {tab === 'calendar' && (
              <CalendarTab
                game={game}
                language={profile.language}
                onUpdate={handleUpdateGame}
                onAdvanceYear={handleAdvanceYear}
                onGoToEvents={() => switchTab('events')}
              />
            )}
            {tab === 'profile' && <ProfileTab game={game} frameClassName={activeFrameObj.className} />}
            {(tab === 'career' || tab === 'education') && (
              <CareerTab
                game={game}
                language={profile.language}
                profile={profile}
                initialCareerSub={tab === 'education' ? 'pendidikan' : careerInitialSub}
                onUpdate={handleUpdateGame}
                onAdvanceYear={handleAdvanceYear}
                onGoToEvents={() => switchTab('events')}
                onSound={(k) => playTone(profile.soundEnabled, k)}
              />
            )}
            {(tab === 'wealth' || tab === 'family') && (
              <KehidupanTab
                game={game}
                language={profile.language}
                profile={profile}
                initialSection={tab === 'family' ? 'family' : 'wealth'}
                initialWealthSub={wealthInitialSub === 'keluarga' ? 'arus_kas' : wealthInitialSub}
                onUpdate={handleUpdateGame}
                onAdvanceYear={handleAdvanceYear}
                onGoToEvents={() => switchTab('events')}
                onSound={(k) => playTone(profile.soundEnabled, k)}
                onSectionChange={(sec) => setTab(sec)}
              />
            )}
            {tab === 'social' && (
              <SocialTab
                game={game}
                onUpdate={handleUpdateGame}
                onSound={(k) => playTone(profile.soundEnabled, k)}
              />
            )}
            {tab === 'events' && (
              <EventsTab
                game={game}
                language={profile.language}
                profile={profile}
                onUpdate={handleUpdateGame}
                onSound={(kind) => playTone(profile.soundEnabled, kind)}
              />
            )}
            {(tab === 'politics' || tab === 'palace') && (
                <PoliticsTab
                  game={game}
                  language={profile.language}
                  profile={profile}
                  initialPoliticsSub={tab === 'palace' ? 'istana' : politicsInitialSub}
                  onUpdate={handleUpdateGame}
                  onSound={(k) => playTone(profile.soundEnabled, k)}
                  onOpenMiniGame={(mode) => {
                    const miniMeta = ensureWorldMeta(game).miniGames;
                    const scopeId = game.activeElection ? game.activeElection.id : `yr_${game.year}`;
                    const alreadyDone =
                      mode === 'debate'
                        ? miniMeta.debateDoneElectionId === scopeId
                        : miniMeta.blitzDoneElectionId === scopeId;
                    if (alreadyDone) {
                      showToast(
                        mode === 'debate'
                          ? 'Debat Panggung hanya bisa dimainkan 1x per masa kampanye.'
                          : 'Blusukan Warga hanya bisa dimainkan 1x per masa kampanye.',
                      );
                      playTone(profile.soundEnabled, 'warn');
                      return;
                    }
                    setMiniGameMode(mode);
                    playTone(profile.soundEnabled, 'click');
                  }}
                />
            )}
            {tab === 'cloud' && (
              <CloudTab
                game={game}
                busy={cloudBusy}
                statusMsg={cloudStatus}
                onSaveLocal={handleSaveLocal}
                onLoadLocal={handleLoadLocal}
                onDeleteLocal={handleDeleteLocal}
                onLoadState={(nextState, msg) => {
                  const res = hydrateGameWithMeta(nextState);
                  setGame(res.state);
                  setScorePreview(null);
                  setCloudStatus(msg);
                  showToast(msg);
                  playTone(profile.soundEnabled, 'levelup');
                }}
                onVerifyAndPublish={handleVerifyAndPublish}
                onRetire={handleRetireTrigger}
              />
            )}
            </div>
            </Suspense>
            </div>
          </main>

          {/* Compact floating +1 THN action chip above the bottom dock */}
          {game.status === 'active' && !miniGameMode && !game.pendingEvent && (() => {
            const manualPending = !(profile.autoFillOnAdvance ?? false)
              ? getManualYearPendingTasks(game)
              : [];
            const hasManualPending = manualPending.length > 0;
            const totalPendingCount = manualPending.reduce((sum, item) => sum + item.remaining, 0);
            return (
              <button
                type="button"
                data-fx-magnet="true"
                onClick={handleAdvanceYear}
                aria-label="Lanjut 1 Tahun"
                title={
                  hasManualPending
                    ? `Selesaikan ${manualPending.map((p) => p.label).join(', ')} dulu`
                    : 'Lanjut 1 Tahun'
                }
                className={`fixed right-3 sm:right-4 fab-above-dock z-40 inline-flex h-[44px] sm:h-[48px] px-3.5 sm:px-4 items-center justify-center gap-2 rounded-full shadow-[0_6px_18px_rgba(28,19,12,0.28)] whitespace-nowrap cursor-pointer active:scale-95 transition-transform ${
                  hasManualPending
                    ? 'px-btn bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#B87A14] dark:border-[#F0BA52] text-[#6E4506] dark:text-[#FFD06B]'
                    : 'px-btn-primary'
                }`}
              >
                <span className="px-num text-xs sm:text-sm font-extrabold leading-none tracking-tight">
                  +1 THN
                </span>
                {hasManualPending && (
                  <span
                    aria-label={`${totalPendingCount} tugas tersisa`}
                    className="px-num inline-flex h-5 min-w-[20px] px-1.5 items-center justify-center rounded-full bg-[#B83224] text-white text-[10.5px] font-extrabold leading-none"
                  >
                    {totalPendingCount}
                  </span>
                )}
              </button>
            );
          })()}

          {/* Balanced 5-Button Bottom Navigation Bar (Panggung, Karier, Politik, Harta, Keluarga) */}
          <nav
            aria-label="Menu Utama Bawah"
            className="fixed bottom-0 inset-x-0 z-40 pointer-events-none"
          >
            <div className="pointer-events-auto w-full px-dock px-1 sm:px-3 pt-1 pb-safe sm:pb-1.5 min-w-0">
              <div className="grid grid-cols-5 items-center gap-0.5 sm:gap-2 min-w-0">
                {dockItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.activeIds.includes(tab);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchTab(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`min-w-0 flex flex-col items-center justify-center gap-0.5 sm:gap-1 py-1 px-0.5 rounded-xl min-h-[48px] sm:min-h-[54px] transition-all duration-150 ease-out cursor-pointer active:scale-[0.92] ${
                        active
                          ? 'text-[#B83224] dark:text-[#FFD06B]'
                          : 'text-[#4A3525] dark:text-[#E3DAF0] hover:text-[#1C130C] dark:hover:text-white'
                      }`}
                    >
                      <span
                        className={`relative inline-flex items-center justify-center px-2.5 sm:px-3.5 py-1 rounded-full transition-colors duration-200 ${
                          active
                            ? 'bg-[#B83224]/14 dark:bg-[#FFD06B]/20 px-dock-pill-active'
                            : 'bg-transparent'
                        }`}
                      >
                        {item.dot && (
                          <span className="absolute top-0.5 right-1 w-2.5 h-2.5 bg-[#B83224] border-2 border-[#FFFDF7] dark:border-[#272133] rounded-full" />
                        )}
                        <Icon className={`w-5 h-5 shrink-0 ${active ? 'px-dock-icon-active' : ''}`} />
                      </span>
                      <span className={`px-dock-label transition-opacity duration-150 ${active ? 'font-extrabold opacity-100' : 'font-semibold opacity-90'}`}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Mini-Games Modal (lazy loaded) */}
          {miniGameMode && (
            <Suspense fallback={null}>
              <MiniGamesModal
                mode={miniGameMode}
                game={game}
                rival={[...meta.rivals].sort((a, b) => b.electability - a.electability)[0]}
                onSound={(k) => playTone(profile.soundEnabled, k)}
                onFinish={(kind, score, won) => {
                  const updated = applyMiniGameResult(game, kind, score, won);
                  const prevMini = ensureWorldMeta(game).miniGames;
                  const nextMini = ensureWorldMeta(updated).miniGames;
                  const prevDone =
                    kind === 'debate'
                      ? prevMini.debateDoneElectionId
                      : prevMini.blitzDoneElectionId;
                  const nextDone =
                    kind === 'debate'
                      ? nextMini.debateDoneElectionId
                      : nextMini.blitzDoneElectionId;
                  const firstTimeReward = !prevDone || prevDone !== nextDone;
                  const gameCoins = firstTimeReward
                    ? kind === 'debate'
                      ? (won ? 20 : 8)
                      : score > 0 ? Math.min(18, Math.max(6, score)) : 0
                    : 0;
                  if (gameCoins > 0) earnCoins(gameCoins);
                  handleUpdateGame(
                    updated,
                    firstTimeReward
                      ? kind === 'debate'
                        ? `${won ? 'Menang Debat! Bonus kampanye masuk!' : 'Debat selesai!'} · +${gameCoins} koin`
                        : `Blusukan selesai! Skor ${score} · +${gameCoins} koin`
                      : 'Latihan selesai (hadiah kampanye untuk pemilu/tahun ini sudah pernah diklaim).',
                  );
                  if (won && firstTimeReward) setCelebration(true);
                  setMiniGameMode(null);
                }}
                onClose={() => setMiniGameMode(null)}
              />
            </Suspense>
          )}
          {/* Auto-opened Situational Event Modal (no message button required) */}
          {game.status === 'active' && !miniGameMode && game.pendingEvent && (
            <EventMessageSheet
              game={game}
              event={game.pendingEvent}
              onChoose={(choice) => {
                const next = applyEventChoice(game, choice);
                handleUpdateGame(next, `Keputusan: ${choice.label}`);
                playTone(profile.soundEnabled, choice.dirtyFundDelta ? 'warn' : 'good');
              }}
            />
          )}
        </div>
      );
    }

    // MAIN MENU (Tidy, balanced Nusantara landing with Garuda emblem & game-matched backdrop)
    return (
      <div className="relative min-h-screen w-full overflow-x-clip px-canvas-bg text-[#1C130C] dark:text-white flex flex-col">
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            src={bgCityHd}
            alt=""
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-cover object-center sm:object-bottom pixelated opacity-[0.42] dark:opacity-[0.26] select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F5ECD7]/78 via-[#F5ECD7]/56 to-[#F5ECD7]/82 dark:from-[#1A1622]/84 dark:via-[#1A1622]/68 dark:to-[#1A1622]/88" />
        </div>
        <header className="sticky top-0 z-40 w-full bg-[#FFFDF7]/94 dark:bg-[#272133]/94 backdrop-blur-xs border-b-2 border-[#3E2C1E] dark:border-[#8B7BA3] py-2 sm:py-2.5">
          <div className="px-shell flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <SealEmblem className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
              <span className="font-pixel text-sm sm:text-base font-bold truncate text-[#1C130C] dark:text-white">
                {t.appName}
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="flex px-btn p-1.5 sm:p-2 bg-[#FFFDF7] dark:bg-[#352C44] min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] items-center justify-center shrink-0 cursor-pointer"
                aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
                title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => persistProfilePatch({ soundEnabled: !profile.soundEnabled })}
                className="px-btn p-1.5 sm:p-2 bg-[#FFFDF7] dark:bg-[#352C44] min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Suara"
              >
                {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMobileNav((v) => !v);
                  playTone(profile.soundEnabled, 'click');
                }}
                aria-label="Buka Menu Navigasi"
                aria-expanded={showMobileNav}
                className={`sm:hidden px-btn p-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0 cursor-pointer ${
                  showMobileNav ? 'bg-[#E5A93B] text-[#2B1C0E]' : 'bg-[#FFFDF7] dark:bg-[#352C44]'
                }`}
              >
                {showMobileNav ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Collapsible Navigation Menu (desktop stays unchanged) */}
          {showMobileNav && (
            <div className="sm:hidden px-shell pt-2 pb-1">
              <div className="px-card p-2 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => { setShowMobileNav(false); setScreen('history'); }}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 text-left min-h-[44px] flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <History className="w-4 h-4 text-[#B83224] dark:text-[#FF7866] shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold truncate leading-tight">Riwayat</span>
                    <span className="block px-num text-[10px] text-[#4A3525] dark:text-[#E3DAF0] truncate">{history.length} tokoh</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => { setShowMobileNav(false); setScreen('leaderboard'); }}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 text-left min-h-[44px] flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-[#E5A93B] shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold truncate leading-tight">Peringkat</span>
                    <span className="block text-[10px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Lokal</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => { setShowMobileNav(false); setScreen('shop'); }}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 text-left min-h-[44px] flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-[#2F7536] dark:text-[#7BE082] shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold truncate leading-tight">Toko Koin</span>
                    <span className="block px-num text-[10px] font-bold text-[#9E6B15] dark:text-[#FFD06B] truncate">{profile.coins} Koin</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => { setShowMobileNav(false); setScreen('settings'); }}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 text-left min-h-[44px] flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-[#255D88] dark:text-[#8AC8FA] shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold truncate leading-tight">Setelan</span>
                    <span className="block text-[10px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Tema & Audio</span>
                  </span>
                </button>
              </div>
            </div>
          )}
        </header>

        <main className="relative z-10 flex-1 px-shell py-4 sm:py-8 lg:py-10 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] sm:pb-12 flex flex-col justify-center gap-3 sm:gap-6 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-10 items-center min-w-0 w-full">
            <div className="order-1 lg:col-span-6 space-y-3 sm:space-y-5 min-w-0">
              <div className="px-card p-4 sm:p-0 sm:bg-transparent sm:border-0 sm:shadow-none space-y-3.5 sm:space-y-4">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4 text-center sm:text-left">
                  <div className="shrink-0 drop-shadow-[0_4px_10px_rgba(62,44,30,0.22)]">
                    <SealEmblem className="w-16 h-16 sm:w-20 sm:h-20" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] sm:text-xs text-[#B83224] dark:text-[#FFD06B] font-extrabold tracking-wide uppercase">
                      Simulasi Kehidupan &amp; Kepemimpinan
                    </div>
                    <h1 className="font-pixel text-xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-balance break-words text-[#1C130C] dark:text-white">
                      {t.appName}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed max-w-md mx-auto sm:mx-0">
                      Dari masa kecil, pendidikan, dan karier hingga memimpin Indonesia bersama rakyat.
                    </p>
                  </div>
                </div>

                <div
                  className={
                    game
                      ? 'grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3'
                      : 'flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3'
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (game) setConfirmNewGame(true);
                      else setScreen('create');
                    }}
                    className="px-btn-primary w-full sm:w-auto px-3 sm:px-6 py-2.5 sm:py-3 font-pixel text-xs sm:text-sm font-bold min-h-[44px] sm:min-h-[48px] text-center whitespace-nowrap cursor-pointer"
                  >
                    {t.menuNew}
                  </button>
                  {game && (
                    <button
                      type="button"
                      onClick={() => {
                        setScreen('game');
                        setTab('stage');
                        if (game.status !== 'active') {
                          setShowEndModal(true);
                          setScorePreview(calculateLocalCareerScore(game));
                        }
                      }}
                      className="px-btn-gold w-full sm:w-auto px-2.5 sm:px-5 py-2.5 sm:py-3 font-pixel text-xs sm:text-sm font-bold min-h-[44px] sm:min-h-[48px] text-center truncate cursor-pointer"
                    >
                      {game.status !== 'active'
                        ? `Akhir Karier (${game.firstName})`
                        : `Lanjut (${game.firstName}, ${game.age} thn)`}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="order-2 lg:col-span-6 space-y-3 sm:space-y-4 min-w-0">
              {game ? (
                <PixelStage game={game} compact frameClassName={activeFrameObj.className} liteMode={Boolean(profile.liteMode)} />
              ) : (
                <div className={`px-card p-3.5 sm:p-5 space-y-3 sm:space-y-4 ${activeFrameObj.className}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-pixel text-[11px] sm:text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                        Dari lahir hingga puncak kepemimpinan
                      </div>
                      <div className="font-pixel text-xs sm:text-base font-bold mt-0.5 sm:mt-1">
                        Tumbuh Bersama Nusantara
                      </div>
                    </div>
                    <SealEmblem className="w-9 h-9 sm:w-11 sm:h-11 shrink-0" />
                  </div>
                  <div className="relative rounded-lg border border-[#3E2C1E]/60 sm:border-2 sm:border-[#3E2C1E] dark:border-[#8B7BA3] overflow-hidden px-1 sm:px-4 pb-2.5 sm:pb-3 pt-4 sm:pt-6 grid grid-cols-5 items-end justify-items-center gap-0.5 sm:gap-2 min-h-[124px] sm:min-h-[168px]">
                    <img
                      src={bgCityHd}
                      alt="Latar Kota Nusantara Pixel Art HD"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover object-bottom pixelated select-none"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#1C130C]/28 via-transparent to-white/12 pointer-events-none"
                    />
                    {[
                      { label: 'PAUD', gender: 'male' as const, age: 4, level: 'PAUD' as const, pol: 0, size: 44, phase: 0.2 },
                      { label: 'SD', gender: 'female' as const, age: 9, level: 'SD' as const, pol: 0, size: 52, phase: 2.2 },
                      { label: 'SMP', gender: 'male' as const, age: 14, level: 'SMP' as const, pol: 0, size: 60, phase: 4.4 },
                      { label: 'SMA', gender: 'female' as const, age: 17, level: 'SMA' as const, pol: 0, size: 66, phase: 6.5 },
                      { label: 'Presiden', gender: 'male' as const, age: 42, level: undefined, pol: 9, size: 74, phase: 8.6 },
                    ].map((it) => (
                      <div key={it.label} className="relative z-[1] flex flex-col items-center gap-1 min-w-0 w-full">
                        <div className="flex items-end justify-center max-sm:scale-[0.78] origin-bottom overflow-visible">
                          <PixelAvatarSprite
                            gender={it.gender}
                            age={it.age}
                            schoolLevel={it.level}
                            politicalLevel={it.pol}
                            size={it.size}
                            animate
                            phaseOffset={it.phase}
                          />
                        </div>
                        <span className="font-pixel text-[10px] sm:text-[10px] tracking-tight sm:tracking-normal leading-tight px-1 sm:px-1.5 py-0.5 rounded bg-[#FFFDF7]/92 dark:bg-[#272133]/92 border border-[#3E2C1E]/40 text-[#1C130C] dark:text-white whitespace-nowrap">
                          {it.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setScreen('history')}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 sm:p-3 text-left min-h-[48px] sm:min-h-[60px] flex sm:block items-center gap-2 min-w-0 overflow-hidden cursor-pointer active:scale-[0.98] transition-transform duration-150"
                >
                  <History className="w-4 h-4 text-[#B83224] dark:text-[#FF7866] sm:mb-1 shrink-0" />
                  <span className="min-w-0 block">
                    <span className="block font-pixel text-xs font-bold truncate leading-tight">Riwayat</span>
                    <span className="block px-num text-[10px] sm:text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">{history.length} tokoh</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('leaderboard')}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 sm:p-3 text-left min-h-[48px] sm:min-h-[60px] flex sm:block items-center gap-2 min-w-0 overflow-hidden cursor-pointer active:scale-[0.98] transition-transform duration-150"
                >
                  <Trophy className="w-4 h-4 text-[#E5A93B] sm:mb-1 shrink-0" />
                  <span className="min-w-0 block">
                    <span className="block font-pixel text-xs font-bold truncate leading-tight">Peringkat</span>
                    <span className="block text-[10px] sm:text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Lokal</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('shop')}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 sm:p-3 text-left min-h-[48px] sm:min-h-[60px] flex sm:block items-center gap-2 min-w-0 overflow-hidden cursor-pointer active:scale-[0.98] transition-transform duration-150"
                >
                  <ShoppingBag className="w-4 h-4 text-[#2F7536] dark:text-[#7BE082] sm:mb-1 shrink-0" />
                  <span className="min-w-0 block">
                    <span className="block font-pixel text-xs font-bold truncate leading-tight">Toko Koin</span>
                    <span className="block px-num text-[10px] sm:text-[11px] text-[#9E6B15] dark:text-[#FFD06B] font-bold truncate">{profile.coins} Koin</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('settings')}
                  className="px-btn bg-[#FFFDF7] dark:bg-[#272133] px-2.5 py-2 sm:p-3 text-left min-h-[48px] sm:min-h-[60px] flex sm:block items-center gap-2 min-w-0 overflow-hidden cursor-pointer active:scale-[0.98] transition-transform duration-150"
                >
                  <Settings className="w-4 h-4 text-[#255D88] dark:text-[#8AC8FA] sm:mb-1 shrink-0" />
                  <span className="min-w-0 block">
                    <span className="block font-pixel text-xs font-bold truncate leading-tight">Setelan</span>
                    <span className="block text-[10px] sm:text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Tema & Audio</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  };

  const isEndModalLocked = Boolean(showEndModal && game && game.status !== 'active');

  return (
    <ErrorBoundary>
      {showSplash && (
        <SplashScreen
          liteMode={Boolean(profile.liteMode)}
          onFinish={handleSplashFinish}
        />
      )}
      <div
        className={isEndModalLocked ? 'pointer-events-none select-none' : undefined}
        aria-hidden={isEndModalLocked || showSplash || undefined}
      >
        <Suspense fallback={null}>
          {screen === 'game' ? (
            renderContent()
          ) : (
            <div key={screen} className="px-screen-enter min-w-0">
              {renderContent()}
            </div>
          )}
        </Suspense>
        <FxLayer
          hasBottomDock={screen === 'game' && Boolean(game)}
          hideBackToTop={screen === 'create' || isEndModalLocked}
          routeKey={`${screen}:${tab}`}
          liteMode={Boolean(profile.liteMode)}
        />
      </div>

      {/* Confirmation: Start New Game over active save */}
      <ConfirmDialog
        open={confirmNewGame}
        variant="center"
        title="Mulai Permainan Baru?"
        description="Anda masih memiliki permainan aktif yang tersimpan di autosave."
        consequences={[
          'Autosave saat ini akan diganti jika Anda membuat karakter baru.',
          'Jika ingin menyimpan permainan lama, gunakan Slot Simpan Manual terlebih dahulu.',
        ]}
        confirmLabel="Ya, Buat Karakter Baru"
        danger
        onCancel={() => setConfirmNewGame(false)}
        onConfirm={() => {
          setConfirmNewGame(false);
          setScreen('create');
        }}
      />

      {/* Confirmation: Retire */}
      <ConfirmDialog
        open={confirmRetire}
        title="Pensiun & Akhiri Karier?"
        description="Karakter Anda akan mengakhiri masa bakti dengan hormat dan masuk ke arsip Riwayat."
        consequences={[
          'Skor akhir akan dihitung dan disimpan pada papan peringkat lokal.',
          'Anda dapat melanjutkan dinasti sebagai salah satu anak (jika ada).',
        ]}
        confirmLabel="Ya, Pensiun Sekarang"
        danger={false}
        onCancel={() => setConfirmRetire(false)}
        onConfirm={performRetire}
      />

      {/* End of Career & Dynasty Succession Full-Screen Blocking Modal */}
      {showEndModal && game && (() => {
        const ending = computeCareerEnding(game);
        const children = game.family.children;
        const hasHeir = children.length > 0;
        const activeHeir = children.find((c) => c.id === selectedHeirId) ?? children[0];
        return (
          <div
            className="fixed inset-0 z-[65] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-hidden"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="end-career-title"
          >
            <div className="bg-[#FFFDF7] dark:bg-[#272133] border-2 border-[#3E2C1E] dark:border-[#8B7BA3] rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[90dvh] flex flex-col overflow-hidden">
              <div className="overflow-y-auto flex-1 min-h-0 p-4 sm:p-6 space-y-4">
                {!hasHeir && (
                  <div className="rounded-xl border-2 border-[#B83224] bg-[#FCE4DF] dark:bg-[#3A2226] p-3 flex items-start gap-2.5 text-[#7F1D14] dark:text-[#FFD2CC]">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[#B83224] dark:text-[#FF8A7A]" />
                    <div className="space-y-0.5">
                      <div className="font-pixel text-xs font-bold">
                        Tidak Ada Penerus — Menu Dikunci
                      </div>
                      <p className="text-[11px] leading-snug">
                        Garis dinasti berakhir karena tidak ada anak penerus. Semua menu di halaman ini tidak bisa diklik — tekan <strong>Mulai Baru</strong> untuk membuat karakter baru.
                      </p>
                    </div>
                  </div>
                )}
                <div className="font-pixel text-[10px] text-[#C43E2F] dark:text-[#F0B94E]">
                  Akhir Karier · Generasi {game.generation}
                </div>
                <h2 id="end-career-title" className="font-pixel text-xl font-bold">
                  {game.firstName} {game.dynastyName}
                </h2>
                <div className="px-card-flat p-3 bg-[#FFF8E6] dark:bg-[#2F271B] space-y-1">
                  <div className="font-pixel text-xs font-bold text-[#9E6B15] dark:text-[#FFD06B]">
                    {ending.title}
                  </div>
                  <p className="text-xs text-[#4A3525] dark:text-[#E2D8C8] leading-relaxed">
                    {ending.summary}
                  </p>
                </div>
                <p className="text-xs text-[#705845] dark:text-[#B8ACC9]">
                  {game.endReason || 'Masa bakti telah selesai.'} · Jabatan akhir:{' '}
                  <strong className="text-[#3B2A1E] dark:text-[#F7F1E3]">
                    {game.career.ministerialTitle || game.career.politicalTitle || game.career.workTitle}
                  </strong>
                </p>

                {scorePreview?.gameId === game.id && (
                  <div className="px-card-flat p-4 space-y-3">
                    <div>
                      <div className="font-pixel text-[10px] text-[#705845] dark:text-[#B8ACC9]">
                        Skor Karier · Dihitung di Perangkat Ini
                      </div>
                      <div className="px-num text-xl font-bold text-[#C43E2F] dark:text-[#F5C45E]">
                        {scorePreview.verifiedScore.toLocaleString('id-ID')}
                      </div>
                    </div>
                    <div className="text-right font-pixel text-xs">
                      <div>{scorePreview.rankTier}</div>
                      <div className="text-[#E5A93B]">
                        {scorePreview.alreadyClaimed ? 'Hadiah diklaim' : `Hadiah +${scorePreview.rewardCoins} koin`}
                      </div>
                    </div>
                    {!scorePreview.alreadyClaimed && scorePreview.rewardCoins > 0 && (
                      <button
                        type="button"
                        onClick={handleVerifyAndPublish}
                        disabled={cloudBusy}
                        className="w-full px-btn-primary min-h-[42px] px-4 py-2 font-pixel text-xs font-bold disabled:opacity-50 cursor-pointer"
                      >
                        {cloudBusy ? 'Menyimpan...' : `Klaim Hadiah +${scorePreview.rewardCoins} Koin`}
                      </button>
                    )}
                    <p className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">
                      Skor dan klaim hadiah disimpan secara lokal; bukan verifikasi anti-kecurangan server.
                    </p>
                  </div>
                )}

                {hasHeir ? (() => {
                  const inh = computeInheritancePreview(game, inheritRatio);
                  return (
                    <div className="space-y-2.5 border-t-2 border-[#EFE2C5] dark:border-[#362E44] pt-3">
                      <div className="font-pixel text-xs font-bold">
                        Pilih Anak Penerus Dinasti ({children.length})
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                        {children.map((child) => {
                          const picked = activeHeir?.id === child.id;
                          const cSeed = normalizeAvatarSeed(child.avatarSeed || child.id || child.name);
                          const cAvatar = child.avatar ?? pickCharacterAvatarConfig(cSeed, child.gender, 'child', child.age);
                          const cLevel = child.age <= 5 ? 'PAUD' : child.age <= 12 ? 'SD' : child.age <= 15 ? 'SMP' : child.age <= 17 ? 'SMA' : 'selesai';
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => setSelectedHeirId(child.id)}
                              className={`px-btn p-2 text-left text-xs cursor-pointer transition-all active:scale-[0.98] flex items-center gap-2.5 ${
                                picked
                                  ? 'bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52]'
                                  : 'bg-[#FFFDF7] dark:bg-[#2B2536]'
                              }`}
                            >
                              <div className="w-11 h-11 rounded-lg bg-[#EFE2C5] dark:bg-[#272133] border border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 overflow-hidden shrink-0 flex items-center justify-center">
                                <PixelAvatarSprite
                                  variant="bust"
                                  gender={child.gender}
                                  age={child.age}
                                  schoolLevel={cLevel}
                                  avatar={cAvatar}
                                  seed={cSeed}
                                  size={44}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2 font-bold">
                                  <span className="truncate">{child.name}</span>
                                  <span className="px-num text-[11px] shrink-0">Mulai {child.age} thn</span>
                                </div>
                                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                                  {child.gender === 'male' ? 'Laki-laki' : 'Perempuan'} · Cerdas {child.stats.kecerdasan} · Karisma {child.stats.karisma} · Jaringan {child.stats.jaringan}
                                </div>
                                <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">
                                  {child.schoolStatus || 'Pelajar'}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="px-card-flat p-2.5 bg-[#F7EED7]/70 dark:bg-[#231D2E] space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-extrabold text-[#1C130C] dark:text-white">
                            Pratinjau Warisan (Gen. {game.generation + 1})
                          </div>
                          <div className="text-[10px] font-bold text-[#5A4331] dark:text-[#DDD2EC]">
                            Thn {game.year} · Usia {activeHeir?.age ?? 0} thn
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">Kas Likuid ({inheritRatio}%)</div>
                            <div className="px-num font-extrabold text-[#2F7536] dark:text-[#8BE092]">
                              {formatRp(inh.inheritedCash)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">Poin Dinasti</div>
                            <div className="px-num font-extrabold text-[#8F5F0D] dark:text-[#FFD06B]">
                              +{inh.legacyPoints} poin
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">Properti Diwarisi</div>
                            <div className="px-num font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                              {inh.propertiesCount > 0 ? `${inh.propertiesCount} unit (${formatRp(inh.propertiesValue)})` : 'Tidak ada'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">Usaha Diwarisi</div>
                            <div className="px-num font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                              {inh.businessesCount > 0
                                ? `${inh.businessesCount} usaha (${formatRp(inh.businessesValue)})`
                                : inh.hasFamilyBusiness
                                  ? 'Usaha Keluarga'
                                  : 'Tidak ada'}
                            </div>
                          </div>
                        </div>
                        <div className="text-[10px] text-[#4A3525] dark:text-[#E3DAF0] pt-1 border-t border-[#3E2C1E]/12 dark:border-white/10">
                          Bonus awal: <strong className="px-num">Cerdas +{inh.bonusInt}</strong> · <strong className="px-num">Jaringan +{inh.bonusNet}</strong> · <strong className="px-num">Pop +{inh.bonusPop}</strong>
                          {inh.nextBackground === 'dinasti' ? ' · Latar: Dinasti Politik' : ''}
                        </div>
                        <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">
                          Keluarga terbawa: karakter ini ({game.status === 'deceased' ? 'Almarhum' : 'Pensiunan'} {game.gender === 'female' ? 'Ibu' : 'Ayah'})
                          {game.family.spouse ? `, ${game.family.spouse.name}` : ''}
                          {children.length > 1 ? `, dan ${children.length - 1} saudara kandung` : ''}.
                        </div>
                      </div>
                      <label className="block text-xs text-[#5A4331] dark:text-[#DDD2EC]">
                        Porsi dana likuid ke <strong>{activeHeir?.name}</strong>: <strong className="px-num">{inheritRatio}%</strong>
                      </label>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        step={10}
                        value={inheritRatio}
                        onChange={(e) => setInheritRatio(Number(e.target.value))}
                        className="w-full accent-[#C43E2F]"
                      />
                    </div>
                  );
                })() : (
                  <div className="px-card-flat p-3 text-xs text-[#5A4331] dark:text-[#DDD2EC] border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
                    Riwayat dan skor karakter ini akan disimpan otomatis ke arsip lokal saat Anda menekan <strong>Mulai Baru</strong>.
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5 justify-end pt-2">
                  {hasHeir ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleFinalizeArchive(false, false)}
                        className="px-btn px-4 py-2 font-pixel text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[42px] cursor-pointer"
                      >
                        Simpan Riwayat
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFinalizeArchive(true, false)}
                        className="px-btn-primary px-5 py-2 font-pixel text-xs font-bold min-h-[42px] cursor-pointer"
                      >
                        Lanjut sbg {activeHeir?.name.split(' ')[0] || 'Anak'}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleFinalizeArchive(false, false)}
                        className="px-btn px-4 py-2 font-pixel text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[42px] cursor-pointer"
                      >
                        Simpan &amp; Lihat Riwayat
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFinalizeArchive(false, true)}
                        className="px-btn-primary px-5 py-2 font-pixel text-xs font-bold min-h-[44px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4 shrink-0" />
                        <span>Mulai Baru</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Floating Bottom Toast with Status Icon & Progress Bar */}
      {toast && (() => {
        const lower = toast.toLowerCase();
        const isWarn =
          /gagal|kurang|habis|tidak bisa|tidak cukup|dilarang|terlalu|batal|memanas|rugi|turun|waspada|ott|ditolak/.test(lower);
        const isGood =
          /berhasil|selamat|menang|naik|bertambah|diterima|lulus|disimpan|selesai|aktif|bertahan|viral|terpilih/.test(lower);
        return (
          <div
            key={toast}
            role="status"
            aria-live="polite"
            className={`px-toast-in fixed left-1/2 bottom-[92px] sm:bottom-[104px] z-[70] w-auto max-w-[92vw] sm:max-w-md overflow-hidden px-card border-2 ${
              isWarn
                ? 'border-[#B83224] bg-[#FFF5F3] dark:bg-[#3A1F1D] text-[#7A1E15] dark:text-[#FFC2BA]'
                : isGood
                  ? 'border-[#2F7536] bg-[#F2FBF2] dark:bg-[#1C3222] text-[#1A4D1F] dark:text-[#A2F0A9]'
                  : 'border-[#3E2C1E] dark:border-[#FFD06B]/70 bg-[#FFFDF7] dark:bg-[#272133] text-[#1C130C] dark:text-white'
            }`}
          >
            <div className="px-3.5 py-2.5 flex items-center gap-2.5">
              {isWarn ? (
                <AlertTriangle className="w-4 h-4 text-[#B83224] dark:text-[#FF9E92] shrink-0" />
              ) : isGood ? (
                <CheckCircle2 className="w-4 h-4 text-[#2F7536] dark:text-[#7BE082] shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-[#9E6B15] dark:text-[#FFD06B] shrink-0" />
              )}
              <span className="font-pixel text-[11px] sm:text-xs font-bold leading-snug min-w-0 flex-1">
                {toast}
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Tutup pemberitahuan"
                className="p-0.5 opacity-65 hover:opacity-100 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div
              className={`px-toast-bar h-[3px] w-full ${
                isWarn
                  ? 'bg-[#B83224] dark:bg-[#FF9E92]'
                  : isGood
                    ? 'bg-[#2F7536] dark:bg-[#7BE082]'
                    : 'bg-[#E5A93B] dark:bg-[#FFD06B]'
              }`}
            />
          </div>
        );
      })()}

      {/* Animated Action Delta Pills */}
      {actionDeltas && (
        <div
          key={actionDeltas.id}
          className="fixed left-1/2 -translate-x-1/2 z-[68] pointer-events-none flex flex-wrap justify-center gap-1.5 max-w-[92vw] top-16"
        >
          {actionDeltas.items.map((item) => (
            <span
              key={item.label}
              className={`px-delta-pill px-num px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border shadow-sm whitespace-nowrap ${
                item.positive
                  ? 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#2F7536]/50 text-[#1E5623] dark:text-[#8BE092]'
                  : 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#C43E2F]/50 text-[#8F2418] dark:text-[#FF9E8E]'
              }`}
            >
              {item.label} {item.text}
            </span>
          ))}
        </div>
      )}
    </ErrorBoundary>
  );
}
