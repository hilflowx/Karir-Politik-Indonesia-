import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, Coins, Globe, ShieldCheck, Sparkles, SunMoon, Trophy, Volume2 } from 'lucide-react';
import { BALLOT_FRAMES, SHOP_PRICES } from '../data/catalog';
import { fetchLocalLeaderboard } from '../lib/localStore';
import { formatRp, getDayKey, getWeekKey } from '../lib/format';
import { getT } from '../lib/i18n';
import {
  CareerHistoryRecord,
  GameState,
  Language,
  LeaderboardRow,
  ThemeMode,
  UserProfile,
} from '../types/game';
import { PixelIconBox, ShopItemIcon } from './PixelItemIcon';

function ScreenHeader({
  title,
  subtitle,
  onBack,
  language,
  right,
}: {
  title: string;
  subtitle: string;
  onBack: () => void;
  language: Language;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 border-b-2 border-[#4A3728] dark:border-[#6A5C7E] pb-2.5 sm:pb-4 mb-3 sm:mb-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="px-btn px-2.5 py-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1.5 font-pixel text-[11px] font-bold mb-2 sm:mb-3 whitespace-nowrap min-h-[36px] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {language === 'id' ? 'Kembali' : 'Back'}
        </button>
        <h1 className="font-pixel text-base sm:text-2xl font-bold text-[#3B2A1E] dark:text-[#F7F1E3] leading-snug">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9] mt-0.5 sm:mt-1">{subtitle}</p>
      </div>
      {right}
    </div>
  );
}

export function HistoryScreen({
  records,
  language,
  onBack,
}: {
  records: CareerHistoryRecord[];
  language: Language;
  onBack: () => void;
}) {
  const t = getT(language);
  return (
    <div className="min-h-screen px-canvas-bg py-4 sm:py-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] sm:pb-16">
      <div className="px-shell">
        <ScreenHeader
          title={t.menuHistory}
          subtitle={
            language === 'id'
              ? 'Arsip karakter yang pernah dimainkan beserta akhir karier dan skor karier.'
              : 'Archive of past characters, final offices, and local career scores.'
          }
          onBack={onBack}
          language={language}
        />

        {records.length === 0 ? (
          <div className="px-card p-8 sm:p-12 text-center space-y-2">
            <p className="font-pixel text-sm sm:text-base font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
              {language === 'id' ? 'Belum ada riwayat karier.' : 'No career history yet.'}
            </p>
            <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9]">
              {language === 'id'
                ? 'Selesaikan atau pensiunkan satu karakter untuk mencatatnya ke dalam arsip dinasti.'
                : 'Complete or retire a character to record them in your dynasty archive.'}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card Layout (tanpa scroll samping) */}
            <div className="space-y-2.5 md:hidden">
              {records.map((r) => (
                <div key={r.id} className="px-card p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm text-[#1C130C] dark:text-white truncate">
                        {r.characterName}
                      </div>
                      <div className="text-xs text-[#5A4331] dark:text-[#DDD2EC]">
                        Gen. {r.generation} · {r.partyName} · {r.finalAge} thn ({r.finalYear})
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="px-num text-sm font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                        {r.verifiedScore.toLocaleString('id-ID')}
                      </div>
                      <div className="text-[10px] text-[#5A4331] dark:text-[#DDD2EC]">Skor</div>
                    </div>
                  </div>
                  <div className="text-xs text-[#1C130C] dark:text-white font-semibold">
                    {r.finalOfficeTitle}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#EFE2C5] dark:border-[#362E44] text-xs">
                    <span className="text-[#5A4331] dark:text-[#DDD2EC]">
                      {r.regencyName}, {r.provinceName}
                    </span>
                    <span className="px-num font-bold text-[#2F7536] dark:text-[#8BE092]">
                      {formatRp(r.finalNetWorth)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#5A4331] dark:text-[#DDD2EC]">
                    {r.endReason}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block px-card overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead className="bg-[#EFE2C5] dark:bg-[#362E44] text-[#3B2A1E] dark:text-[#F7F1E3] border-b-2 border-[#4A3728] dark:border-[#6A5C7E]">
                  <tr>
                    <th className="py-3 px-4 font-pixel text-[11px]">Tokoh & Dinasti</th>
                    <th className="py-3 px-4 font-pixel text-[11px]">Jabatan Akhir</th>
                    <th className="py-3 px-4 font-pixel text-[11px]">Daerah</th>
                    <th className="py-3 px-4 font-pixel text-[11px]">Akhir Karier</th>
                    <th className="py-3 px-4 font-pixel text-[11px] text-right">Kekayaan</th>
                    <th className="py-3 px-4 font-pixel text-[11px] text-right">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE2C5] dark:divide-[#362E44]">
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#3B2A1E] dark:text-[#F7F1E3]">
                          {r.characterName}
                        </div>
                        <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9]">
                          Gen. {r.generation} · {r.partyName} · {r.finalAge} thn ({r.finalYear})
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">{r.finalOfficeTitle}</td>
                      <td className="py-3 px-4 text-[#705845] dark:text-[#B8ACC9]">
                        {r.regencyName}, {r.provinceName}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#705845] dark:text-[#B8ACC9] max-w-[200px]">
                        {r.endReason}
                      </td>
                      <td className="py-3 px-4 px-num text-xs text-right whitespace-nowrap">
                        {formatRp(r.finalNetWorth)}
                      </td>
                      <td className="py-3 px-4 px-num text-xs font-bold text-[#C43E2F] dark:text-[#F5C45E] text-right whitespace-nowrap">
                        {r.verifiedScore.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function LeaderboardScreen({
  language,
  onBack,
  currentUid,
  onSubmitCurrent,
  hasActiveGame,
  submitting,
  statusMsg,
}: {
  language: Language;
  onBack: () => void;
  currentUid: string | null;
  onSubmitCurrent: () => void;
  hasActiveGame: boolean;
  submitting: boolean;
  statusMsg: string | null;
}) {
  const [mode, setMode] = useState<'weekly' | 'daily'>('weekly');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const res = fetchLocalLeaderboard(mode);
    setRows(res);
    setLoading(false);
  }, [mode, statusMsg]);

  return (
    <div className="min-h-screen px-canvas-bg py-4 sm:py-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] sm:pb-16">
      <div className="px-shell">
        <ScreenHeader
          title={language === 'id' ? 'Papan Peringkat Lokal' : 'Local Leaderboard'}
          subtitle={
            language === 'id'
              ? `Periode ${mode === 'weekly' ? `Mingguan (${getWeekKey()})` : `Harian (${getDayKey()})`} · Tersimpan lokal di perangkat · Hadiah koin: Juara 1 (250), Juara 2 (150), Juara 3 (100).`
              : `${mode === 'weekly' ? `Weekly (${getWeekKey()})` : `Daily (${getDayKey()})`} local rankings · Coin prizes for top 3.`
          }
          onBack={onBack}
          language={language}
          right={
            hasActiveGame ? (
              <button
                type="button"
                onClick={onSubmitCurrent}
                disabled={submitting}
                className="px-btn-primary px-4 py-2 font-pixel text-[10px] font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                {submitting ? 'Menyimpan...' : 'Simpan Skor Aktif'}
              </button>
            ) : undefined
          }
        />

        {statusMsg && (
          <div className="px-card mb-4 px-4 py-3 text-xs border-[#E5A93B] bg-[#FFF3CF]/60 dark:bg-[#3A2E1B] text-[#3B2A1E] dark:text-[#F7F1E3]">
            {statusMsg}
          </div>
        )}

        <div className="flex items-center gap-2 mb-4">
          {(['weekly', 'daily'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-btn px-4 py-2 font-pixel text-[10px] font-bold whitespace-nowrap shrink-0 min-h-[40px] ${
                mode === m
                  ? 'bg-[#C43E2F] text-white'
                  : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#705845] dark:text-[#B8ACC9]'
              }`}
            >
              {m === 'weekly' ? 'Peringkat Mingguan' : 'Peringkat Harian'}
            </button>
          ))}
        </div>

        <div className="px-card overflow-hidden">
          {loading ? (
            <div className="min-h-[120px]" aria-hidden="true" />
          ) : rows.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <PixelIconBox bg="#FBE7B5" size={44} className="mx-auto">
                <Trophy className="w-6 h-6 text-[#9E6B15]" />
              </PixelIconBox>
              <p className="font-pixel text-sm font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                Belum ada skor di periode ini
              </p>
              <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9]">
                Kirimkan skor karakter aktif Anda untuk mencatat pencapaian pada papan peringkat lokal di perangkat ini.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card List (tanpa scroll samping) */}
              <div className="divide-y-2 divide-[#EFE2C5] dark:divide-[#362E44] md:hidden">
                {rows.map((row, idx) => {
                  const frame = BALLOT_FRAMES.find((f) => f.id === row.frameId);
                  const prize = idx === 0 ? '250 koin' : idx === 1 ? '150 koin' : idx === 2 ? '100 koin' : '—';
                  return (
                    <div
                      key={row.id}
                      className={`p-3.5 space-y-2 ${row.ownerId === currentUid ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B]' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-pixel text-sm font-bold w-6 shrink-0 text-center">
                            #{idx + 1}
                          </span>
                          <span
                            className={`w-6 h-8 px-canvas-bg shrink-0 ${frame?.className ?? 'frame-classic'}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#3B2A1E] dark:text-[#F7F1E3] truncate">
                              {row.characterName} {row.dynastyName}
                            </div>
                            <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9] truncate">
                              {row.playerDisplayName} · Gen. {row.generation}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="px-num text-sm font-extrabold text-[#C43E2F] dark:text-[#F5C45E]">
                            {row.verifiedScore.toLocaleString('id-ID')}
                          </div>
                          <div className="text-[10px] text-[#9E6B15] dark:text-[#F5C45E] font-bold">
                            {prize !== '—' ? prize : 'Skor'}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pl-8">
                        <span className="font-medium text-[#3B2A1E] dark:text-[#F7F1E3]">
                          {row.officeTitle}
                        </span>
                        <span className="text-[#705845] dark:text-[#B8ACC9]">
                          {row.provinceName}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead className="bg-[#EFE2C5] dark:bg-[#362E44] text-[#3B2A1E] dark:text-[#F7F1E3] border-b-2 border-[#4A3728] dark:border-[#6A5C7E]">
                    <tr>
                      <th className="py-3 px-4 font-pixel text-[10px] w-14">#</th>
                      <th className="py-3 px-4 font-pixel text-[10px]">Tokoh & Dinasti</th>
                      <th className="py-3 px-4 font-pixel text-[10px]">Jabatan</th>
                      <th className="py-3 px-4 font-pixel text-[10px]">Provinsi</th>
                      <th className="py-3 px-4 font-pixel text-[10px] text-right">Hadiah</th>
                      <th className="py-3 px-4 font-pixel text-[10px] text-right">Skor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE2C5] dark:divide-[#362E44]">
                    {rows.map((row, idx) => {
                      const frame = BALLOT_FRAMES.find((f) => f.id === row.frameId);
                      const prize = idx === 0 ? '250 koin' : idx === 1 ? '150 koin' : idx === 2 ? '100 koin' : '—';
                      return (
                        <tr
                          key={row.id}
                          className={row.ownerId === currentUid ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B]' : ''}
                        >
                          <td className="py-3 px-4 font-pixel font-bold">{idx + 1}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-6 h-8 px-canvas-bg shrink-0 ${frame?.className ?? 'frame-classic'}`}
                                aria-hidden="true"
                              />
                              <div>
                                <div className="font-semibold text-[#3B2A1E] dark:text-[#F7F1E3]">
                                  {row.characterName} {row.dynastyName}
                                </div>
                                <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9]">
                                  {row.playerDisplayName} · Gen. {row.generation}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">{row.officeTitle}</td>
                          <td className="py-3 px-4 text-[#705845] dark:text-[#B8ACC9]">{row.provinceName}</td>
                          <td className="py-3 px-4 text-right px-num text-xs text-[#9E6B15] dark:text-[#F5C45E] whitespace-nowrap">
                            {prize}
                          </td>
                          <td className="py-3 px-4 text-right px-num text-xs font-bold text-[#C43E2F] dark:text-[#F5C45E] whitespace-nowrap">
                            {row.verifiedScore.toLocaleString('id-ID')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ShopScreen({
  profile,
  language,
  activeGame,
  onBack,
  onBuyConsultant,
  onBuyFrame,
  onEquipFrame,
  onRenameDynasty,
}: {
  profile: UserProfile;
  language: Language;
  activeGame: GameState | null;
  onBack: () => void;
  onBuyConsultant: () => void;
  onBuyFrame: (frameId: string, cost: number) => void;
  onEquipFrame: (frameId: string) => void;
  onRenameDynasty: (newName: string) => void;
}) {
  const [newDynasty, setNewDynasty] = useState(activeGame?.dynastyName || '');
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div className="min-h-screen px-canvas-bg py-4 sm:py-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] sm:pb-16">
      <div className="px-shell">
        <ScreenHeader
          title={language === 'id' ? 'Toko Koin' : 'Coin Shop'}
          subtitle={
            language === 'id'
              ? 'Gunakan koin dari papan peringkat & capaian karier untuk paket konsultan, bingkai kartu suara, dan ganti nama dinasti.'
              : 'Spend coins earned from leaderboards and careers on consultant intel, ballot frames, and dynasty renaming.'
          }
          onBack={onBack}
          language={language}
          right={
            <div className="px-card-flat flex items-center gap-2 px-num text-sm font-bold text-[#9E6B15] dark:text-[#F5C45E] px-4 py-2 whitespace-nowrap shrink-0">
              <Coins className="w-5 h-5" />
              {profile.coins.toLocaleString('id-ID')} koin
            </div>
          }
        />

        {msg && (
          <div className="px-card mb-4 px-4 py-3 text-xs border-[#E5A93B] bg-[#FFF3CF]/60 dark:bg-[#3A2E1B]">
            {msg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-6">
          {/* Consultant Pack */}
          <div className="px-card p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShopItemIcon kind="consultant" size={44} />
              <div>
                <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                  Paket Konsultan Politik
                </h2>
                <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9] mt-1.5 leading-relaxed">
                  Membuka estimasi peluang menang pemilu (%) dan peluang keberhasilan lobi koalisi antarpartai secara langsung di tab Politik.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
              <span className="font-pixel text-xs font-bold text-[#9E6B15] dark:text-[#F0B94E]">
                {profile.hasConsultantPack ? 'Sudah Dimiliki' : `${SHOP_PRICES.consultantPack} koin`}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (profile.hasConsultantPack) return;
                  if (profile.coins < SHOP_PRICES.consultantPack) {
                    setMsg('Koin belum mencukupi untuk membeli Paket Konsultan.');
                    return;
                  }
                  onBuyConsultant();
                  setMsg('Paket Konsultan aktif! Cek persentase peluang di tab Politik.');
                }}
                disabled={profile.hasConsultantPack}
                className="px-btn-primary px-4 py-2 font-pixel text-[10px] font-bold whitespace-nowrap min-h-[40px]"
              >
                {profile.hasConsultantPack ? 'Aktif' : 'Beli Paket'}
              </button>
            </div>
          </div>

          {/* Dynasty Rename */}
          <div className="px-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <ShopItemIcon kind="rename" size={44} />
                <div>
                  <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                    Ganti Nama Dinasti
                  </h2>
                  <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9] mt-1">
                    Ubah nama keluarga dinasti karakter aktif.
                  </p>
                </div>
              </div>
              <input
                value={newDynasty}
                onChange={(e) => setNewDynasty(e.target.value.slice(0, 32))}
                placeholder="Nama dinasti baru..."
                disabled={!activeGame}
                className="w-full px-3 py-2 text-sm bg-[#FFFBF0] dark:bg-[#1D1924] border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded disabled:opacity-50"
              />
            </div>
            <div className="flex items-center justify-between pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
              <span className="font-pixel text-xs font-bold text-[#9E6B15] dark:text-[#F0B94E]">
                {SHOP_PRICES.dynastyRename} koin
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!activeGame) {
                    setMsg('Mulai atau lanjutkan karakter untuk mengganti nama dinasti.');
                    return;
                  }
                  if (newDynasty.trim().length < 2) {
                    setMsg('Nama dinasti minimal 2 karakter.');
                    return;
                  }
                  if (profile.coins < SHOP_PRICES.dynastyRename) {
                    setMsg('Koin belum mencukupi.');
                    return;
                  }
                  onRenameDynasty(newDynasty.trim());
                  setMsg(`Nama dinasti diubah menjadi ${newDynasty.trim()}.`);
                }}
                disabled={!activeGame}
                className="px-btn-gold px-4 py-2 font-pixel text-[10px] font-bold whitespace-nowrap min-h-[40px]"
              >
                Ganti Nama
              </button>
            </div>
          </div>
        </div>

        <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3B2A1E] dark:text-[#F7F1E3] mb-3">
          Bingkai Kartu Suara
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          {BALLOT_FRAMES.map((frame, idx) => {
            const unlocked = profile.unlockedFrames.includes(frame.id);
            const equipped = profile.activeFrame === frame.id;
            const tierLabel = ['Biasa', 'Emas', 'Upacara', 'Istimewa', 'Tertinggi'][idx] ?? 'Khusus';
            return (
              <div key={frame.id} className="px-card p-4 flex flex-col justify-between gap-4">
                <div className="flex flex-col items-center text-center gap-3 pt-1">
                  <div className="text-[11px] font-bold text-[#705845] dark:text-[#B8ACC9]">
                    Tier {idx + 1} · {tierLabel}
                  </div>
                  <div className="p-2 flex items-center justify-center">
                    <div
                      className={`w-16 h-20 flex flex-col items-center justify-center gap-1 text-[10px] font-pixel font-bold text-[#3B2A1E] dark:text-[#F7F1E3] ${frame.className}`}
                    >
                      <span className="text-xs font-extrabold">01</span>
                      <span className="w-8 h-1 rounded-full bg-current opacity-25" />
                      <span className="w-6 h-1 rounded-full bg-current opacity-20" />
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[#3B2A1E] dark:text-[#F7F1E3]">
                      {language === 'id' ? frame.nameId : frame.nameEn}
                    </div>
                    <div className="font-pixel text-[11px] text-[#9E6B15] dark:text-[#F0B94E] mt-0.5">
                      {unlocked ? (equipped ? 'Dipakai' : 'Dimiliki') : `${frame.cost} koin`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (unlocked) {
                      onEquipFrame(frame.id);
                      setMsg(`Bingkai ${frame.nameId} dipasang.`);
                    } else if (profile.coins >= frame.cost) {
                      onBuyFrame(frame.id, frame.cost);
                      setMsg(`Berhasil membeli bingkai ${frame.nameId}.`);
                    } else {
                      setMsg('Koin belum mencukupi.');
                    }
                  }}
                  disabled={equipped}
                  className={`py-2 font-pixel text-[11px] font-bold min-h-[40px] cursor-pointer ${
                    equipped
                      ? 'px-card-flat text-[#705845] dark:text-[#B8ACC9] opacity-65 cursor-default'
                      : unlocked
                        ? 'px-btn-gold'
                        : 'px-btn-primary'
                  }`}
                >
                  {equipped ? 'Sedang Dipakai' : unlocked ? 'Pasang Bingkai' : `Beli (${frame.cost})`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SettingsScreen({
  language,
  theme,
  soundEnabled,
  autoFillOnAdvance = false,
  liteMode = false,
  onBack,
  onChangeLanguage,
  onChangeTheme,
  onChangeSound,
  onChangeAutoFill,
  onChangeLiteMode,
}: {
  language: Language;
  theme: ThemeMode;
  soundEnabled: boolean;
  autoFillOnAdvance?: boolean;
  liteMode?: boolean;
  onBack: () => void;
  onChangeLanguage: (l: Language) => void;
  onChangeTheme: (t: ThemeMode) => void;
  onChangeSound: (s: boolean) => void;
  onChangeAutoFill?: (enabled: boolean) => void;
  onChangeLiteMode?: (enabled: boolean) => void;
}) {
  const t = getT(language);
  return (
    <div className="min-h-screen px-canvas-bg py-4 sm:py-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] sm:pb-16">
      <div className="px-shell">
        <ScreenHeader
          title={t.menuSettings}
          subtitle={
            language === 'id'
              ? 'Atur preferensi suara, bahasa antarmuka, dan mode tampilan.'
              : 'Configure sound feedback, interface language, and appearance mode.'
          }
          onBack={onBack}
          language={language}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          <div className="px-card p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <PixelIconBox bg="#DCECF9" size={40}>
                <Globe className="w-4 h-4 text-[#2E5A88]" />
              </PixelIconBox>
              <div className="min-w-0">
                <div className="font-pixel text-xs sm:text-sm font-bold">{t.language}</div>
                <div className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-0.5 truncate">
                  Bahasa Indonesia / English
                </div>
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              {(['id', 'en'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onChangeLanguage(l)}
                  className={`px-btn px-3.5 py-2 font-pixel text-[11px] font-bold whitespace-nowrap min-h-[40px] cursor-pointer ${
                    language === l
                      ? 'bg-[#C43E2F] text-white'
                      : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#705845] dark:text-[#B8ACC9]'
                  }`}
                >
                  {l === 'id' ? 'ID' : 'EN'}
                </button>
              ))}
            </div>
          </div>

          <div className="px-card p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <PixelIconBox bg="#FBE7B5" size={40}>
                <SunMoon className="w-4 h-4 text-[#9E6B15]" />
              </PixelIconBox>
              <div className="min-w-0">
                <div className="font-pixel text-xs sm:text-sm font-bold">{t.theme}</div>
                <div className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-0.5 truncate">
                  {theme === 'light' ? t.lightMode : t.darkMode}
                </div>
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeTheme(mode)}
                  className={`px-btn px-3.5 py-2 font-pixel text-[11px] font-bold whitespace-nowrap min-h-[40px] cursor-pointer ${
                    theme === mode
                      ? 'bg-[#C43E2F] text-white'
                      : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#705845] dark:text-[#B8ACC9]'
                  }`}
                >
                  {mode === 'light' ? 'Terang' : 'Gelap'}
                </button>
              ))}
            </div>
          </div>

          <div className="px-card p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <PixelIconBox bg="#DCF2DC" size={40}>
                <Volume2 className="w-4 h-4 text-[#3C7D42]" />
              </PixelIconBox>
              <div className="min-w-0">
                <div className="font-pixel text-xs sm:text-sm font-bold">{t.sound}</div>
                <div className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-0.5 truncate">
                  {soundEnabled ? t.on : t.off}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChangeSound(!soundEnabled)}
              className={`px-btn px-4 py-2 font-pixel text-[11px] font-bold whitespace-nowrap min-h-[40px] shrink-0 cursor-pointer ${
                soundEnabled
                  ? 'bg-[#4B9A52] text-white'
                  : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#705845] dark:text-[#B8ACC9]'
              }`}
            >
              {soundEnabled ? t.on : t.off}
            </button>
          </div>

          {onChangeAutoFill && (
            <div className="px-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <PixelIconBox bg="#FFF3CF" size={40}>
                    <Sparkles className="w-4 h-4 text-[#9E6B15]" />
                  </PixelIconBox>
                  <div className="min-w-0">
                    <div className="font-pixel text-xs sm:text-sm font-bold">
                      {language === 'id' ? 'Isi Otomatis (+1 Tahun)' : 'Auto-Fill (+1 Year)'}
                    </div>
                    <div className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-0.5 leading-snug">
                      {autoFillOnAdvance
                        ? language === 'id'
                          ? 'Semua tugas tahunan diselesaikan otomatis secara seimbang saat lanjut tahun.'
                          : 'All yearly tasks auto-complete with balanced choices on advance.'
                        : language === 'id'
                          ? 'Semua aktivitas, kegiatan rumah, sekolah & kejadian wajib selesai sebelum +1 Tahun.'
                          : 'All activities, home tasks, school & events must be completed before +1 Year.'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeAutoFill(!autoFillOnAdvance)}
                  className={`px-btn px-4 py-2 font-pixel text-[11px] font-bold whitespace-nowrap min-h-[40px] shrink-0 cursor-pointer ${
                    autoFillOnAdvance
                      ? 'bg-[#4B9A52] text-white'
                      : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#705845] dark:text-[#B8ACC9]'
                  }`}
                >
                  {autoFillOnAdvance ? (language === 'id' ? 'Aktif' : 'On') : (language === 'id' ? 'Manual' : 'Off')}
                </button>
              </div>
              {autoFillOnAdvance && (
                <div className="rounded-lg border border-[#B87A14]/60 bg-[#FFF3CF] dark:bg-[#3A2E1B] px-3 py-2 flex items-start gap-2 text-xs text-[#5C3A05] dark:text-[#FFE099]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B87A14] dark:text-[#FFD06B]" />
                  <span className="leading-snug">
                    {language === 'id'
                      ? 'Peringatan: Disarankan melakukan aktivitas secara manual agar pengalaman bermain lebih seru dan keputusan sepenuhnya di tangan Anda.'
                      : 'Warning: Manual play is recommended so you can make every decision yourself.'}
                  </span>
                </div>
              )}
            </div>
          )}

          {onChangeLiteMode && (
            <div className="px-card p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <PixelIconBox bg="#DCECF9" size={40}>
                  <ShieldCheck className="w-4 h-4 text-[#255D88]" />
                </PixelIconBox>
                <div className="min-w-0">
                  <div className="font-pixel text-xs sm:text-sm font-bold">
                    {language === 'id' ? 'Mode Ringan (Hemat Performa)' : 'Lite Mode (Performance)'}
                  </div>
                  <div className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-0.5 leading-snug">
                    {language === 'id'
                      ? 'Matikan animasi awan, konfeti, dan efek kursor untuk perangkat lambat.'
                      : 'Disable decorative clouds, confetti, and cursor spotlight effects.'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onChangeLiteMode(!liteMode)}
                className={`px-btn px-4 py-2 font-pixel text-[11px] font-bold whitespace-nowrap min-h-[40px] shrink-0 cursor-pointer ${
                  liteMode
                    ? 'bg-[#4B9A52] text-white'
                    : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#705845] dark:text-[#B8ACC9]'
                }`}
              >
                {liteMode ? (language === 'id' ? 'Aktif' : 'On') : (language === 'id' ? 'Mati' : 'Off')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
