import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  Compass,
  Dumbbell,
  FileText,
  Flag,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  Laptop,
  Megaphone,
  Mic,
  Palette,
  PiggyBank,
  Plane,
  Smile,
  Stethoscope,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { CHILDHOOD_ACTIVITIES, AgeActivity } from '../data/childhood';
import { ADULT_ACTIVITIES, AdultActivityItem } from '../data/indonesiaLife';
import {
  ensureWorldMeta,
  isLivingAtParentsHome,
  performAdultActivity,
  performChildhoodActivity,
  SCHOOL_HIDDEN_ADULT_ACTIVITY_IDS,
} from '../lib/gameEngine';
import { GameState } from '../types/game';

interface QuickActivityBarProps {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin' | 'gavel' | 'fanfare' | 'ott' | 'levelup') => void;
  autoFillOnAdvance?: boolean;
  onToggleAutoFill?: () => void;
}

type IconComp = React.ComponentType<{ className?: string }>;

function getChildhoodMeta(act: AgeActivity): { short: string; icon: IconComp; bg: string; color: string } {
  const id = act.id;
  if (id.includes('belajar') || id === 'huruf_angka' || id === 'kursus_smp' || id === 'bicara_bayi') {
    return {
      short: id === 'bicara_bayi' ? 'Berbicara' : id === 'huruf_angka' ? 'Belajar' : id === 'kursus_smp' ? 'Kursus' : 'Belajar',
      icon: BookOpen,
      bg: 'bg-[#DCECF9] dark:bg-[#1E2B3A]',
      color: 'text-[#23486E] dark:text-[#8EC5F0]',
    };
  }
  if (id.includes('komputer')) {
    return {
      short: 'Teknologi',
      icon: Laptop,
      bg: 'bg-[#DCECF9] dark:bg-[#1E2B3A]',
      color: 'text-[#23486E] dark:text-[#8EC5F0]',
    };
  }
  if (id.includes('olahraga') || id === 'merangkak') {
    return {
      short: id === 'merangkak' ? 'Gerak' : 'Olahraga',
      icon: Dumbbell,
      bg: 'bg-[#DCF2DC] dark:bg-[#1E3325]',
      color: 'text-[#2A5E2E] dark:text-[#7CE085]',
    };
  }
  if (id.includes('osis') || id.includes('ekskul')) {
    return {
      short: id.includes('osis') ? 'Organisasi' : 'Ekskul',
      icon: Flag,
      bg: 'bg-[#FCE4DF] dark:bg-[#3A2226]',
      color: 'text-[#B83224] dark:text-[#FF8A7A]',
    };
  }
  if (id.includes('bermain') || id.includes('mainan') || id.includes('sosial')) {
    return {
      short: id.includes('sosial') ? 'Bergaul' : 'Main',
      icon: Users,
      bg: 'bg-[#FFF3CF] dark:bg-[#3A2E1B]',
      color: 'text-[#8F5F0D] dark:text-[#FFD06B]',
    };
  }
  if (id.includes('bantu') || id.includes('dongeng')) {
    return {
      short: id.includes('bantu') ? 'Bantu Ortu' : 'Dongeng',
      icon: HeartHandshake,
      bg: 'bg-[#EDE4F7] dark:bg-[#2F243F]',
      color: 'text-[#5B3A88] dark:text-[#C7A6F5]',
    };
  }
  if (id.includes('gambar') || id.includes('seni') || id.includes('nyanyi')) {
    return {
      short: id.includes('nyanyi') ? 'Bernyanyi' : 'Seni',
      icon: Palette,
      bg: 'bg-[#FFF3CF] dark:bg-[#3A2E1B]',
      color: 'text-[#8F5F0D] dark:text-[#FFD06B]',
    };
  }
  if (id.includes('public_speaking')) {
    return {
      short: 'Pidato',
      icon: Mic,
      bg: 'bg-[#FCE4DF] dark:bg-[#3A2226]',
      color: 'text-[#B83224] dark:text-[#FF8A7A]',
    };
  }
  if (id.includes('lomba')) {
    return {
      short: 'Lomba',
      icon: Award,
      bg: 'bg-[#FBE7B5] dark:bg-[#3A2E1B]',
      color: 'text-[#8F5F0D] dark:text-[#FFD06B]',
    };
  }
  if (id.includes('nabung') || id.includes('keuangan')) {
    return {
      short: 'Menabung',
      icon: PiggyBank,
      bg: 'bg-[#DCF2DC] dark:bg-[#1E3325]',
      color: 'text-[#2A5E2E] dark:text-[#7CE085]',
    };
  }
  return {
    short: act.label.split(' ')[0],
    icon: Smile,
    bg: 'bg-[#EFE2C5] dark:bg-[#352C44]',
    color: 'text-[#3E2C1E] dark:text-[#F7F1E3]',
  };
}

function getAdultMeta(act: AdultActivityItem): { short: string; icon: IconComp; bg: string; color: string } {
  switch (act.id) {
    case 'kursus_prakerja':
      return {
        short: 'Belajar',
        icon: BookOpen,
        bg: 'bg-[#DCECF9] dark:bg-[#1E2B3A]',
        color: 'text-[#23486E] dark:text-[#8EC5F0]',
      };
    case 'liburan_keluarga':
      return {
        short: 'Bergaul',
        icon: Users,
        bg: 'bg-[#FFF3CF] dark:bg-[#3A2E1B]',
        color: 'text-[#8F5F0D] dark:text-[#FFD06B]',
      };
    case 'olahraga_rt':
      return {
        short: 'Olahraga',
        icon: Dumbbell,
        bg: 'bg-[#DCF2DC] dark:bg-[#1E3325]',
        color: 'text-[#2A5E2E] dark:text-[#7CE085]',
      };
    case 'hari_besar_ri':
      return {
        short: 'Organisasi',
        icon: Flag,
        bg: 'bg-[#FCE4DF] dark:bg-[#3A2226]',
        color: 'text-[#B83224] dark:text-[#FF8A7A]',
      };
    case 'medical_checkup_rs':
      return {
        short: 'Cek RS',
        icon: Stethoscope,
        bg: 'bg-[#E2F4EE] dark:bg-[#1A332D]',
        color: 'text-[#1D6B53] dark:text-[#72E0BC]',
      };
    case 'perjamuan_relasi':
      return {
        short: 'Perjamuan',
        icon: UtensilsCrossed,
        bg: 'bg-[#EDE4F7] dark:bg-[#2F243F]',
        color: 'text-[#5B3A88] dark:text-[#C7A6F5]',
      };
    case 'bangun_citra':
      return {
        short: 'Bangun Citra',
        icon: Megaphone,
        bg: 'bg-[#FCE4DF] dark:bg-[#3A2226]',
        color: 'text-[#B83224] dark:text-[#FF8A7A]',
      };
    case 'kegiatan_sosial':
      return {
        short: 'Keg. Sosial',
        icon: HandHeart,
        bg: 'bg-[#FFF3CF] dark:bg-[#3A2E1B]',
        color: 'text-[#8F5F0D] dark:text-[#FFD06B]',
      };
    case 'liburan_wisata':
      return {
        short: 'Liburan',
        icon: Plane,
        bg: 'bg-[#DCECF9] dark:bg-[#1E2B3A]',
        color: 'text-[#23486E] dark:text-[#8EC5F0]',
      };
    case 'klub_hobi':
      return {
        short: 'Klub Relasi',
        icon: Compass,
        bg: 'bg-[#EDE4F7] dark:bg-[#2F243F]',
        color: 'text-[#5B3A88] dark:text-[#C7A6F5]',
      };
    case 'bpjs_checkup':
      return {
        short: 'Cek BPJS',
        icon: HeartPulse,
        bg: 'bg-[#DCF2DC] dark:bg-[#1E3325]',
        color: 'text-[#2A5E2E] dark:text-[#7CE085]',
      };
    case 'lapor_spt':
      return {
        short: 'Pajak SPT',
        icon: FileText,
        bg: 'bg-[#EFE2C5] dark:bg-[#352C44]',
        color: 'text-[#4A3525] dark:text-[#E3DAF0]',
      };
    default:
      return {
        short: act.label.split(' ')[0],
        icon: Smile,
        bg: 'bg-[#EFE2C5] dark:bg-[#352C44]',
        color: 'text-[#3E2C1E] dark:text-[#F7F1E3]',
      };
  }
}

export function QuickActivityBar({
  game,
  onUpdate,
  onSound,
  autoFillOnAdvance = false,
  onToggleAutoFill,
}: QuickActivityBarProps) {
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [tileAnim, setTileAnim] = useState<{ id: string; seq: number; label: string } | null>(null);
  const tileTimerRef = useRef<number | null>(null);
  const triggerTileAnim = (id: string, label: string) => {
    const seq = Date.now();
    setTileAnim({ id, seq, label });
    if (tileTimerRef.current) window.clearTimeout(tileTimerRef.current);
    tileTimerRef.current = window.setTimeout(() => {
      setTileAnim((prev) => (prev?.seq === seq ? null : prev));
    }, 900);
  };
  const isMinor = game.age < 18;
  const meta = ensureWorldMeta(game);
  const ch = meta.childhood;
  const aa = meta.adultActivity ?? { quota: 5, left: 5, actionsTakenThisYear: [] };

  const quotaLeft = isMinor ? ch.activitiesLeft : aa.left;
  const quotaTotal = isMinor ? ch.activitiesQuota : aa.quota;
  const quotaUsed = Math.max(0, quotaTotal - quotaLeft);
  const childActs = CHILDHOOD_ACTIVITIES.filter((a) => a.stages.includes(ch.stage));

  const adultOrder = [
    'kursus_prakerja',
    'liburan_keluarga',
    'olahraga_rt',
    'hari_besar_ri',
    'bpjs_checkup',
    'lapor_spt',
    'medical_checkup_rs',
    'bangun_citra',
    'kegiatan_sosial',
    'liburan_wisata',
    'perjamuan_relasi',
    'klub_hobi',
  ];
  const atParentsHome = isLivingAtParentsHome(game);
  const adultActs = [...ADULT_ACTIVITIES]
    .filter((act) => !(atParentsHome && SCHOOL_HIDDEN_ADULT_ACTIVITY_IDS.has(act.id)))
    .sort((a, b) => {
      const ia = adultOrder.indexOf(a.id);
      const ib = adultOrder.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

  return (
    <div className="px-card p-3 sm:p-4 space-y-3">
      {/* Header with tactile quota checklist squares */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/15 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
          <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white whitespace-nowrap">
            Aktivitas Tahunan
          </h3>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: Math.min(8, quotaTotal) }).map((_, i) => (
                <span
                  key={i}
                  className={`w-2.5 h-2.5 rounded-[2px] border border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 ${
                    i < quotaUsed
                      ? 'bg-[#2F7536] dark:bg-[#7CE085]'
                      : 'bg-[#FFFDF7] dark:bg-[#1E1929]'
                  }`}
                />
              ))}
            </div>
            <span className="px-num text-xs font-bold text-[#5A4331] dark:text-[#FFD06B] whitespace-nowrap">
              {quotaLeft > 0 ? `Sisa ${quotaLeft}/${quotaTotal}` : 'Selesai'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onToggleAutoFill && (
            <button
              type="button"
              onClick={onToggleAutoFill}
              title="Isi otomatis sisa aktivitas gratis & kejadian saat klik +1 Tahun"
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer border min-h-[36px] transition-colors ${
                autoFillOnAdvance
                  ? 'bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52] text-[#1E5623] dark:text-[#7CE085]'
                  : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/30 dark:border-[#8B7BA3] text-[#4A3525] dark:text-[#E3DAF0]'
              }`}
            >
              {autoFillOnAdvance ? 'Otomatis: Aktif' : 'Mode Manual'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            className="text-xs font-bold text-[#B83224] dark:text-[#FFD06B] hover:underline whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] px-1"
          >
            {showInfo ? 'Tutup' : 'Rincian'}
          </button>
        </div>
      </div>

      {/* Mode Notice */}
      {autoFillOnAdvance ? (
        <div className="rounded-lg border border-[#B87A14]/50 bg-[#FFF3CF] dark:bg-[#3A2E1B] px-3 py-2 flex items-start gap-2 text-[11px] text-[#5C3A05] dark:text-[#FFE099]">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B87A14] dark:text-[#FFD06B]" />
          <span className="leading-snug">
            <strong>Disarankan main manual.</strong> Saat otomatis aktif, sisa aktivitas, kegiatan rumah, sekolah &amp; kejadian dipilih seimbang ketika menekan +1 THN.
          </span>
        </div>
      ) : quotaLeft > 0 ? (
        <p className="text-[11px] text-[#5A4331] dark:text-[#CFC3E0] leading-snug">
          Selesaikan sisa <strong className="px-num">{quotaLeft}</strong> aktivitas &amp; tugas tahun ini sebelum melanjutkan ke tahun berikutnya.
        </p>
      ) : null}

      {showInfo && (
        <div className="px-card-flat p-3 space-y-1.5 text-[11px] max-h-48 overflow-y-auto">
          {isMinor
            ? childActs.map((act) => (
                <div key={act.id} className="flex items-start justify-between gap-2 pb-1 border-b border-[#3E2C1E]/10 dark:border-white/5 last:border-b-0 last:pb-0">
                  <span className="font-bold text-[#1C130C] dark:text-white shrink-0">
                    {getChildhoodMeta(act).short}
                  </span>
                  <span className="text-right text-[#4A3525] dark:text-[#E3DAF0]">
                    {act.hint} · Gratis
                  </span>
                </div>
              ))
            : adultActs.map((act) => (
                <div key={act.id} className="flex items-start justify-between gap-2 pb-1 border-b border-[#3E2C1E]/10 dark:border-white/5 last:border-b-0 last:pb-0">
                  <span className="font-bold text-[#1C130C] dark:text-white shrink-0">
                    {getAdultMeta(act).short}
                  </span>
                  <span className="text-right text-[#4A3525] dark:text-[#E3DAF0]">
                    {act.hint} · {act.cost > 0 ? `Rp ${act.cost} jt` : 'Gratis'}
                  </span>
                </div>
              ))}
        </div>
      )}

      {feedback && (
        <div
          className={`text-xs font-bold rounded-lg px-3 py-2 border ${
            feedback.isError
              ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/70 text-[#8F2418] dark:text-[#FF8A7A]'
              : 'bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52]/70 text-[#1E5623] dark:text-[#7CE085]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {isMinor ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {childActs.map((act) => {
            const ui = getChildhoodMeta(act);
            const Icon = ui.icon;
            const disabled = quotaLeft <= 0;
            const isAnim = tileAnim?.id === act.id;
            return (
              <button
                key={isAnim ? `${act.id}-${tileAnim.seq}` : act.id}
                type="button"
                disabled={disabled}
                title={`${act.label} — ${act.hint}`}
                onClick={() => {
                  const res = performChildhoodActivity(game, act.id);
                  if (res.error) {
                    setFeedback({ text: res.error, isError: true });
                    onSound?.('warn');
                  } else {
                    triggerTileAnim(act.id, '+1');
                    setFeedback({ text: `${act.label}: ${res.hint ?? 'Berhasil!'}` });
                    onUpdate(res.state, `${ui.short} selesai!`);
                    onSound?.('good');
                  }
                }}
                className={`relative overflow-visible px-bento-tile px-2 py-2.5 bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#F7EED7] dark:hover:bg-[#362E44] active:scale-[0.96] transition-all flex flex-col items-center justify-center gap-1.5 min-h-[76px] text-center cursor-pointer disabled:opacity-50 min-w-0 ${
                  isAnim ? 'animate-visit-pop z-10' : ''
                }`}
              >
                {isAnim && (
                  <span
                    aria-hidden="true"
                    className="animate-float-up pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded-full bg-[#2F7536] text-white text-[10px] font-extrabold shadow whitespace-nowrap"
                  >
                    {tileAnim.label}
                  </span>
                )}
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center border border-[#3E2C1E]/15 dark:border-[#8B7BA3]/35 shrink-0 ${ui.bg}`}>
                  <Icon className={`w-4 h-4 ${ui.color}`} />
                </span>
                <span className="text-[11px] font-extrabold leading-tight text-[#1C130C] dark:text-white truncate max-w-full">
                  {ui.short}
                </span>
                <span className="text-[10px] text-[#2F7536] dark:text-[#8BE092] font-semibold leading-none">
                  Gratis
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {adultActs.map((act) => {
            const ui = getAdultMeta(act);
            const Icon = ui.icon;
            const done = aa.actionsTakenThisYear.includes(act.id);
            const disabled = done || quotaLeft <= 0;
            const isAnim = tileAnim?.id === act.id;
            return (
              <button
                key={isAnim ? `${act.id}-${tileAnim.seq}` : act.id}
                type="button"
                disabled={disabled}
                title={`${act.label} — ${act.hint}`}
                onClick={() => {
                  const res = performAdultActivity(game, act.id);
                  if (res.error) {
                    setFeedback({ text: res.error, isError: true });
                    onSound?.('warn');
                  } else {
                    triggerTileAnim(act.id, '+1');
                    setFeedback({ text: `${ui.short}: ${res.hint ?? 'Berhasil!'}` });
                    onUpdate(res.state, `${act.label}: ${res.hint}`);
                    onSound?.(act.cost > 0 ? 'coin' : 'good');
                  }
                }}
                className={`relative overflow-visible px-bento-tile px-2 py-2.5 flex flex-col items-center justify-center gap-1.5 min-h-[78px] text-center cursor-pointer active:scale-[0.96] transition-all disabled:opacity-55 min-w-0 ${
                  isAnim ? 'animate-visit-pop z-10' : ''
                } ${
                  done
                    ? 'bg-[#DCF2DC]/75 dark:bg-[#1E3325] border-[#4B9A52]/60'
                    : 'bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#F7EED7] dark:hover:bg-[#362E44]'
                }`}
              >
                {isAnim && (
                  <span
                    aria-hidden="true"
                    className="animate-float-up pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded-full bg-[#2F7536] text-white text-[10px] font-extrabold shadow whitespace-nowrap"
                  >
                    {tileAnim.label}
                  </span>
                )}
                {done && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#2F7536] text-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5" />
                  </span>
                )}
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center border border-[#3E2C1E]/15 dark:border-[#8B7BA3]/35 ${ui.bg}`}>
                  <Icon className={`w-4 h-4 ${ui.color}`} />
                </span>
                <span className="text-[11px] font-extrabold leading-tight text-[#1C130C] dark:text-white truncate max-w-full">
                  {ui.short}
                </span>
                <span
                  className={`px-num text-[10px] font-bold leading-none ${
                    act.cost > 0
                      ? 'text-[#9E2B1E] dark:text-[#FF9E8E]'
                      : 'text-[#2F7536] dark:text-[#8BE092]'
                  }`}
                >
                  {act.cost > 0 ? `-Rp ${act.cost}jt` : 'Gratis'}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
