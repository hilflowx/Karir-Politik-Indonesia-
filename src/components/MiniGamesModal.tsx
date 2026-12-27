import { useEffect, useRef, useState } from 'react';
import { BarChart3, Flame, Heart, Megaphone, Shield, Sparkles, Swords, X } from 'lucide-react';
import { GameState, RivalState } from '../types/game';
import { SoundKind } from '../lib/sound';
import { CrowdIntensity, DebateArenaStage, DebateClashEvent } from './DebateArenaStage';
import { DockSheet } from './DockSheet';

interface MiniGamesModalProps {
  mode: 'debate' | 'blitz';
  game: GameState;
  rival?: RivalState;
  onSound?: (kind: SoundKind) => void;
  onFinish: (kind: 'debate' | 'blitz', score: number, won: boolean) => void;
  onClose: () => void;
}

type OptionStyle = 'data' | 'empati' | 'serang' | 'aman';

interface DebateOption {
  id: string;
  label: string;
  bonus: number;
  note: string;
  style: OptionStyle;
  playerQuote: string;
}

const DEBATE_ROUNDS: Array<{
  topic: string;
  prompt: string;
  rivalQuotes: string[];
  options: DebateOption[];
}> = [
  {
    topic: 'Ekonomi & Harga Pangan Daerah',
    prompt: 'Rival menyinggung harga kebutuhan pokok naik tajam. Bagaimana serangan balik Anda?',
    rivalQuotes: ['Rakyat butuh bukti!', 'Angka tak bisa bohong!', 'Itu cuma janji!'],
    options: [
      {
        id: 'data',
        label: 'Paparkan Data & Solusi Pasar',
        bonus: 2,
        note: 'Tenang, cerdas & meyakinkan',
        style: 'data',
        playerQuote: 'Datanya jelas & terukur!',
      },
      {
        id: 'empati',
        label: 'Ceritakan Kisah Petani & Warga',
        bonus: 3,
        note: 'Menyentuh hati penonton',
        style: 'empati',
        playerQuote: 'Suara petani kita dengar!',
      },
      {
        id: 'serang',
        label: 'Serang Rekam Jejak Rival',
        bonus: 1,
        note: 'Berisiko memicu sorakan',
        style: 'serang',
        playerQuote: 'Lihat rekam jejak Anda!',
      },
    ],
  },
  {
    topic: 'Pendidikan & Lapangan Kerja Muda',
    prompt: 'Moderator bertanya tentang pengangguran lulusan SMA/SMK dan kampus.',
    rivalQuotes: ['Terlalu teoritis!', 'Dana dari mana?', 'Kurang realistis!'],
    options: [
      {
        id: 'vokasi',
        label: 'Program Pelatihan & UMKM',
        bonus: 3,
        note: 'Konkret & populer',
        style: 'empati',
        playerQuote: 'Kerja nyata lewat UMKM!',
      },
      {
        id: 'beasiswa',
        label: 'Beasiswa Merata 38 Provinsi',
        bonus: 2,
        note: 'Didukung pelajar & orang tua',
        style: 'data',
        playerQuote: 'Akses adil seluruh negeri!',
      },
      {
        id: 'retorika',
        label: 'Pidato Visi Indonesia Emas',
        bonus: 1,
        note: 'Dramatis tapi kurang rinci',
        style: 'serang',
        playerQuote: 'Saatnya generasi bangkit!',
      },
    ],
  },
  {
    topic: 'Integritas & Pemberantasan Korupsi',
    prompt: 'Sesi pamungkas! Kamera menyorot tajam ke arah podium Anda.',
    rivalQuotes: ['Mari kita buktikan!', 'Jangan cuma retorika!', 'Publik menunggu!'],
    options: [
      {
        id: 'transparan',
        label: 'Janji Audit Publik Terbuka',
        bonus: 3,
        note: 'Disambut tepuk tangan meriah',
        style: 'data',
        playerQuote: 'Semua anggaran terbuka!',
      },
      {
        id: 'komitmen',
        label: 'Tantang Rival Buka Harta',
        bonus: 2,
        note: 'Momentum debat berpihak',
        style: 'serang',
        playerQuote: 'Berani buka data bersama?',
      },
      {
        id: 'aman',
        label: 'Jawaban Normatif Singkat',
        bonus: 1,
        note: 'Aman namun kurang memikat',
        style: 'aman',
        playerQuote: 'Hukum wajib ditegakkan.',
      },
    ],
  },
];

const OPTION_ICON_META: Record<OptionStyle, { icon: typeof BarChart3; tag: string; cls: string }> = {
  data: {
    icon: BarChart3,
    tag: 'Data',
    cls: 'text-[#255D88] dark:text-[#8AC8FA] bg-[#E3EFFA] dark:bg-[#1E2F42]',
  },
  empati: {
    icon: Heart,
    tag: 'Empati',
    cls: 'text-[#2F7536] dark:text-[#7BE082] bg-[#E4F4E6] dark:bg-[#1F3526]',
  },
  serang: {
    icon: Swords,
    tag: 'Serang',
    cls: 'text-[#B83224] dark:text-[#FF9E8E] bg-[#FCE7E3] dark:bg-[#3A2226]',
  },
  aman: {
    icon: Shield,
    tag: 'Aman',
    cls: 'text-[#705845] dark:text-[#E3DAF0] bg-[#EFE2C5] dark:bg-[#362E44]',
  },
};

interface Bubble {
  id: number;
  x: number;
  y: number;
  good: boolean;
  label: string;
}

const GOOD_LABELS = ['Aspirasi!', 'Sekolah!', 'Pangan!', 'Jalan!', 'Kerja!'];
const BAD_LABELS = ['Hoaks!', 'Fitnah!', 'Gosip!'];

export function MiniGamesModal({ mode, game, rival, onSound, onFinish, onClose }: MiniGamesModalProps) {
  // Debate state
  const [round, setRound] = useState(0);
  const [momentum, setMomentum] = useState(50);
  const [streak, setStreak] = useState(0);
  const [debateLog, setDebateLog] = useState<string>(
    'Debat dimulai! Rebut momentum publik dalam 3 ronde.',
  );
  const [debateDone, setDebateDone] = useState(false);
  const [isClashing, setIsClashing] = useState(false);
  const [clash, setClash] = useState<DebateClashEvent | null>(null);
  const [playerWaveTrigger, setPlayerWaveTrigger] = useState(0);
  const [rivalWaveTrigger, setRivalWaveTrigger] = useState(0);
  const clashSeqRef = useRef(0);
  const clashTimerRef = useRef<number | null>(null);
  const clearFxTimerRef = useRef<number | null>(null);
  const sfxTimerRef = useRef<number | null>(null);

  // Blitz state
  const [timeLeft, setTimeLeft] = useState(15);
  const [blitzScore, setBlitzScore] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [blitzDone, setBlitzDone] = useState(false);

  useEffect(() => {
    return () => {
      if (clashTimerRef.current) window.clearTimeout(clashTimerRef.current);
      if (clearFxTimerRef.current) window.clearTimeout(clearFxTimerRef.current);
      if (sfxTimerRef.current) window.clearTimeout(sfxTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (mode !== 'blitz' || blitzDone) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setBlitzDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, blitzDone]);

  useEffect(() => {
    if (mode !== 'blitz' || blitzDone) return;
    const spawner = window.setInterval(() => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      const good = Math.random() < 0.72;
      const bubble: Bubble = {
        id,
        x: 10 + Math.random() * 72,
        y: 12 + Math.random() * 68,
        good,
        label: good
          ? GOOD_LABELS[Math.floor(Math.random() * GOOD_LABELS.length)]
          : BAD_LABELS[Math.floor(Math.random() * BAD_LABELS.length)],
      };
      setBubbles((prev) => [...prev.slice(-5), bubble]);
    }, 680);
    return () => window.clearInterval(spawner);
  }, [mode, blitzDone]);

  const handleDebateChoice = (opt: DebateOption) => {
    if (isClashing || debateDone) return;

    const currentRoundDef = DEBATE_ROUNDS[round];
    const statBonus = Math.round((game.stats.karisma + game.stats.kecerdasan) / 35);
    const rivalPush = Math.floor(Math.random() * 14) + 6;
    const playerPush = opt.bonus * 6 + statBonus * 4;
    const netDelta = playerPush - rivalPush;
    const nextMomentum = Math.max(5, Math.min(95, momentum + netDelta));

    const outcome: DebateClashEvent['outcome'] =
      netDelta > 0 ? 'player_win' : netDelta < 0 ? 'rival_win' : 'tie';
    const nextStreak = outcome === 'player_win' ? streak + 1 : 0;

    let headline = 'SENGIT!';
    let crowdIntensity: CrowdIntensity = 'buzz';
    let crowdShouts: string[] = ['Sengit!', 'Wah!'];

    if (outcome === 'player_win') {
      if (netDelta >= 12 || nextStreak >= 2) {
        headline = netDelta >= 12 ? 'TELAK!' : 'MEMUKAU!';
        crowdIntensity = 'roar';
        crowdShouts = ['Luar Biasa!', 'Telak!', 'Gas Terus!'];
      } else {
        headline = 'UNGGUL!';
        crowdIntensity = 'cheer';
        crowdShouts = ['Setuju!', 'Mantap!', 'Top!'];
      }
    } else if (outcome === 'rival_win') {
      headline = netDelta <= -6 ? 'TERDESAK!' : 'TANGKISAN!';
      crowdIntensity = 'tense';
      crowdShouts = ['Wah!', 'Tegang!', 'Balas!'];
    }

    const rivalQuote =
      currentRoundDef.rivalQuotes[
        Math.floor(Math.random() * currentRoundDef.rivalQuotes.length)
      ];

    clashSeqRef.current += 1;
    setIsClashing(true);
    setMomentum(nextMomentum);
    setStreak(nextStreak);
    setClash({
      seq: clashSeqRef.current,
      outcome,
      playerPush,
      rivalPush,
      netDelta,
      headline,
      playerQuote: opt.playerQuote,
      rivalQuote,
      crowdIntensity,
      crowdShouts,
    });

    if (outcome === 'player_win') {
      setPlayerWaveTrigger((n) => n + 1);
    } else if (outcome === 'rival_win') {
      setRivalWaveTrigger((n) => n + 1);
    } else {
      setPlayerWaveTrigger((n) => n + 1);
      setRivalWaveTrigger((n) => n + 1);
    }

    setDebateLog(
      `Anda: "${opt.label}" (+${playerPush} momentum vs rival -${rivalPush}).`,
    );

    // Beat 1: Immediate sharp chiptune rebuttal whip sting
    onSound?.('debate_rebuttal');

    if (sfxTimerRef.current) window.clearTimeout(sfxTimerRef.current);
    // Beat 2: Synced impact/climax audio when the argument orb hits center stage
    sfxTimerRef.current = window.setTimeout(() => {
      if (crowdIntensity === 'roar') {
        onSound?.('debate_climax');
      } else if (outcome === 'player_win') {
        onSound?.('debate_clash_win');
      } else if (outcome === 'rival_win') {
        onSound?.('debate_rival_hit');
      } else {
        onSound?.('debate_tie');
      }
    }, 185);

    const isLastRound = round >= DEBATE_ROUNDS.length - 1;
    if (clashTimerRef.current) window.clearTimeout(clashTimerRef.current);
    if (clearFxTimerRef.current) window.clearTimeout(clearFxTimerRef.current);

    clashTimerRef.current = window.setTimeout(() => {
      setIsClashing(false);
      if (isLastRound) {
        setDebateDone(true);
        // Beat 3: Victory crowd roar fanfare or tense warning chord
        onSound?.(nextMomentum >= 50 ? 'debate_crowd_roar' : 'warn');
      } else {
        setRound((r) => r + 1);
      }
    }, 920);

    clearFxTimerRef.current = window.setTimeout(() => {
      setClash(null);
    }, 1620);
  };

  const handleTapBubble = (b: Bubble) => {
    setBubbles((prev) => prev.filter((item) => item.id !== b.id));
    if (b.good) {
      setBlitzScore((s) => s + 1);
      onSound?.('good');
    } else {
      setBlitzScore((s) => Math.max(0, s - 1));
      onSound?.('hit');
    }
  };

  const handleClose = () => {
    if (mode === 'blitz') onFinish('blitz', blitzScore, blitzScore >= 6);
    else if (debateDone || isClashing || round > 0) onFinish('debate', momentum, debateDone && momentum >= 50);
    else onClose();
  };

  return (
    <DockSheet
      open
      ariaLabel={mode === 'debate' ? 'Debat Panggung' : 'Blusukan Warga'}
      onClose={handleClose}
      maxWidthClass="sm:max-w-xl"
      zIndexClass="z-[48]"
      backdropClassName="bg-black/68 backdrop-blur-[2px]"
      closeOnBackdrop={false}
    >
      <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto flex-1 min-h-0">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#EFE2C5] dark:border-[#362E44] pb-2.5">
          <div className="flex items-center gap-2 font-pixel text-sm sm:text-base font-bold">
            {mode === 'debate' ? (
              <Flame className="w-4 h-4 text-[#C43E2F]" />
            ) : (
              <Megaphone className="w-4 h-4 text-[#4B9A52]" />
            )}
            {mode === 'debate' ? 'Debat Panggung' : 'Blusukan Warga'}
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="px-btn p-1.5 bg-[#EFE2C5] dark:bg-[#362E44]"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'debate' ? (
          <div className="space-y-3.5">
            <DebateArenaStage
              game={game}
              rival={rival}
              round={round}
              totalRounds={DEBATE_ROUNDS.length}
              momentum={momentum}
              streak={streak}
              debateDone={debateDone}
              clash={clash}
              playerWaveTrigger={playerWaveTrigger}
              rivalWaveTrigger={rivalWaveTrigger}
            />

            <div className="text-xs px-3 py-2 bg-[#EFE2C5] dark:bg-[#362E44] border border-[#4A3728]/45 dark:border-[#6A5C7E] rounded-lg leading-relaxed">
              {debateLog}
            </div>

            {!debateDone ? (
              <div className="space-y-2.5">
                <div>
                  <div className="font-pixel text-xs font-bold text-[#B83224] dark:text-[#FFD06B]">
                    Topik: {DEBATE_ROUNDS[round].topic}
                  </div>
                  <p className="text-sm mt-0.5 leading-snug text-[#1C130C] dark:text-white">
                    {DEBATE_ROUNDS[round].prompt}
                  </p>
                </div>
                <div className="space-y-2">
                  {DEBATE_ROUNDS[round].options.map((opt) => {
                    const meta = OPTION_ICON_META[opt.style];
                    const Icon = meta.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isClashing}
                        onClick={() => handleDebateChoice(opt)}
                        className="px-btn w-full p-2.5 text-left bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#EFE2C5] dark:hover:bg-[#362E44] flex items-center gap-3 min-h-[52px] cursor-pointer disabled:opacity-60"
                      >
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-current/15 ${meta.cls}`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-pixel text-xs font-bold truncate">
                              {opt.label}
                            </span>
                            <span className="text-[11px] font-bold text-[#4A3525]/75 dark:text-[#E3DAF0]/75 shrink-0">
                              {meta.tag}
                            </span>
                          </div>
                          <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-snug">
                            {opt.note}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center space-y-3 py-2">
                <Sparkles
                  className={`w-8 h-8 mx-auto ${
                    momentum >= 50 ? 'text-[#E5A93B]' : 'text-[#255D88] dark:text-[#8AC8FA]'
                  }`}
                />
                <div className="font-pixel text-base font-bold">
                  {momentum >= 50 ? 'MENANG DEBAT!' : 'DEBAT SENGIT!'}
                </div>
                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                  Momentum akhir <strong className="tabular-nums">{momentum}%</strong>{' '}
                  {momentum >= 50
                    ? 'memberi dorongan besar pada kampanye.'
                    : 'tetap menambah pengenalan publik.'}
                </p>
                <button
                  type="button"
                  onClick={() => onFinish('debate', momentum, momentum >= 50)}
                  className="px-btn-primary px-6 py-2.5 font-pixel text-xs font-bold min-h-[44px]"
                >
                  Klaim Hasil Debat
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between font-pixel text-xs">
              <span>
                Waktu: <strong className="text-[#C43E2F] tabular-nums">{timeLeft} dtk</strong>
              </span>
              <span>
                Skor: <strong className="text-[#4B9A52] tabular-nums">{blitzScore}</strong>
              </span>
            </div>
            <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
              Ketuk gelembung <strong className="text-[#4B9A52]">Aspirasi hijau</strong> (+1) dan hindari{' '}
              <strong className="text-[#C43E2F]">Hoaks merah</strong> (-1)!
            </p>

            {!blitzDone ? (
              <div className="relative h-64 w-full bg-[#DCEEB8] dark:bg-[#243326] border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded overflow-hidden">
                {bubbles.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleTapBubble(b)}
                    style={{ left: `${b.x}%`, top: `${b.y}%` }}
                    className={`absolute px-3 py-2 font-pixel text-[10px] font-bold border-2 border-[#4A3728] shadow-[2px_2px_0_#4A3728] rounded min-h-[44px] min-w-[68px] cursor-pointer active:translate-y-0.5 ${
                      b.good ? 'bg-[#4B9A52] text-white' : 'bg-[#C43E2F] text-white'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center space-y-3 py-4">
                <Sparkles className="w-8 h-8 mx-auto text-[#4B9A52]" />
                <div className="font-pixel text-base font-bold">
                  Blusukan Selesai! Skor: {blitzScore}
                </div>
                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                  Semakin banyak aspirasi warga terkumpul, semakin besar bonus elektabilitas pemilu.
                </p>
                <button
                  type="button"
                  onClick={() => onFinish('blitz', blitzScore, blitzScore >= 6)}
                  className="px-btn-primary px-6 py-2.5 font-pixel text-xs font-bold min-h-[44px]"
                >
                  Klaim Bonus Kampanye
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </DockSheet>
  );
}
