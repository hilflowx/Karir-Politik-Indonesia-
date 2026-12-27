import { GameState, Language, UserProfile } from '../../types/game';

export type CareerSubTab =
  | 'pendidikan'
  | 'pekerjaan'
  | 'usaha'
  | 'tni_polri'
  | 'hukum_lembaga'
  | 'asn'
  | 'bumn'
  | 'riwayat';

export type PoliticsSubTab =
  | 'peta_partai'
  | 'pencalonan'
  | 'jabatan'
  | 'riwayat'
  | 'diplomasi'
  | 'istana';

export type WealthSubTab =
  | 'properti'
  | 'investasi'
  | 'arus_kas'
  | 'keluarga';

export interface TabProps {
  game: GameState;
  language: Language;
  profile: UserProfile;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin' | 'gavel' | 'fanfare' | 'ott' | 'levelup') => void;
  onOpenMiniGame?: (mode: 'debate' | 'blitz') => void;
  onOpenPalace?: () => void;
  onAdvanceYear?: () => void;
  onGoToEvents?: () => void;
  initialCareerSub?: CareerSubTab;
  initialPoliticsSub?: PoliticsSubTab;
  initialWealthSub?: WealthSubTab;
}
