import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  School,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { getParentTuitionSupport, getSchoolFundingInfo } from '../lib/gameEngine';
import { formatRp } from '../lib/format';
import { GameState, SchoolLevel, SchoolOption } from '../types/game';
import { PixelIconBox } from './PixelItemIcon';
import { DockSheet } from './DockSheet';

const BONUS_LABELS: Record<string, string> = {
  kesehatan: 'Sehat',
  kecerdasan: 'Cerdas',
  karisma: 'Karisma',
  integritas: 'Integritas',
  popularitas: 'Populer',
  jaringan: 'Jaringan',
  modalEkonomi: 'Modal',
};

function fmtBonusList(bonus: SchoolOption['graduationBonus']): string[] {
  return Object.entries(bonus)
    .filter(([, v]) => typeof v === 'number' && v !== 0)
    .map(([k, v]) => `${BONUS_LABELS[k] ?? k} +${v}`);
}

interface SchoolPickerModalProps {
  open: boolean;
  game: GameState;
  level: SchoolLevel;
  options: SchoolOption[];
  title?: string;
  onClose: () => void;
  onConfirm: (schoolId: string, useParentFunding: boolean) => void;
  onDeferUniversity?: () => void;
  errorMsg?: string | null;
}

type FilterMode = 'all' | 'affordable' | 'elite';

export function SchoolPickerModal({
  open,
  game,
  level,
  options,
  title,
  onClose,
  onConfirm,
  onDeferUniversity,
  errorMsg,
}: SchoolPickerModalProps) {
  const isUni = level === 'Universitas';
  const isMinorLevel = level === 'PAUD' || level === 'SD' || level === 'SMP' || level === 'SMA';
  const parentSupport = useMemo(() => getParentTuitionSupport(game), [game]);

  const [filter, setFilter] = useState<FilterMode>('all');
  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstValid = options.find((o) => {
      if (game.education.grade < o.minGrade) return false;
      const f = getSchoolFundingInfo(game, o, isUni && parentSupport.maxAnnualSupport > 0);
      if (!isMinorLevel && f.studentAnnualCost > game.cash) return false;
      return true;
    });
    return firstValid?.id ?? options[0]?.id ?? '';
  });
  const [useParentFunding, setUseParentFunding] = useState<boolean>(
    isUni && parentSupport.maxAnnualSupport > 0,
  );

  const filteredOptions = useMemo(() => {
    if (filter === 'all') return options;
    if (filter === 'affordable') {
      return options.filter((o) => o.annualCost <= 15 || o.id.includes('negeri') || o.id.includes('lpdp'));
    }
    return options.filter((o) => Boolean(o.networkTag));
  }, [options, filter]);

  if (!open) return null;

  const selectedOpt = options.find((o) => o.id === selectedId) ?? filteredOptions[0] ?? null;
  const effectiveParentFunding =
    isUni && parentSupport.maxAnnualSupport > 0 ? useParentFunding : false;
  const selectedFunding = selectedOpt
    ? getSchoolFundingInfo(game, selectedOpt, effectiveParentFunding)
    : null;
  const selectedGradeOk = selectedOpt ? game.education.grade >= selectedOpt.minGrade : false;
  const selectedCashOk =
    !selectedFunding || isMinorLevel || selectedFunding.studentAnnualCost <= game.cash;
  const canConfirm = Boolean(selectedOpt && selectedGradeOk && selectedCashOk);

  const levelDisplay = level === 'PAUD' ? 'PAUD / TK' : level === 'SMA' ? 'SMA / SMK' : level;
  const modalTitle = title ?? `Pilih ${isUni ? 'Universitas' : `Sekolah ${levelDisplay}`}`;

  return (
    <DockSheet
      open={open}
      ariaLabel={modalTitle}
      onClose={onClose}
      maxWidthClass="sm:max-w-2xl"
      zIndexClass="z-[48]"
    >
        {/* Header */}
        <div className="px-3 py-2.5 sm:px-4 sm:py-3 border-b border-[#EFE2C5] sm:border-b-2 dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929] flex items-start justify-between gap-2.5 sm:gap-3 shrink-0">
          <div className="flex items-start gap-2 min-w-0">
            <PixelIconBox bg={isUni ? '#DCECF9' : '#FFF3CF'} size={34}>
              {isUni ? (
                <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-[#2E5A88]" />
              ) : (
                <School className="w-4 h-4 sm:w-5 sm:h-5 text-[#9E6B15]" />
              )}
            </PixelIconBox>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-tight">
                {modalTitle}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 px-num">
                <span>Nilai: {game.education.grade}</span>
                <span>·</span>
                <span>Kas: {formatRp(game.cash)}</span>
                {isMinorLevel && (
                  <>
                    <span>·</span>
                    <span className="text-[#2E7D32] dark:text-[#8BE092]">Dibiayai orang tua</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pilihan sekolah"
            className="px-btn w-8 h-8 rounded-lg bg-[#FFFBF0] dark:bg-[#362E44] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Parent capability banner (for Universitas) */}
        {isUni && (
          <div
            className={`px-4 py-2.5 border-b border-[#EFE2C5] dark:border-[#362E44] text-xs flex items-start gap-2 shrink-0 ${
              parentSupport.maxAnnualSupport > 0
                ? 'bg-[#E6F4E8]/80 dark:bg-[#1E3524]/70 text-[#1E5623] dark:text-[#A9E8AE]'
                : 'bg-[#FFF3CF]/80 dark:bg-[#3A2E1B]/70 text-[#6F4606] dark:text-[#FFD06B]'
            }`}
          >
            <HeartHandshake className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="min-w-0 leading-snug">
              <span className="font-extrabold">Orang Tua: {parentSupport.tierLabel}</span>
              {parentSupport.maxAnnualSupport > 0 && (
                <span className="px-num"> (bantuan s/d {formatRp(parentSupport.maxAnnualSupport)}/thn)</span>
              )}
              <span className="opacity-90"> — {parentSupport.description}</span>
            </div>
          </div>
        )}

        {/* Filter chips */}
        {options.length >= 4 && (
          <div className="px-4 py-2 border-b border-[#EFE2C5] dark:border-[#362E44] flex flex-wrap items-center gap-1.5 shrink-0">
            {(
              [
                { id: 'all', label: `Semua (${options.length})` },
                { id: 'affordable', label: 'Negeri / Hemat' },
                { id: 'elite', label: 'Jaringan & Elit' },
              ] as { id: FilterMode; label: string }[]
            ).map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold whitespace-nowrap shrink-0 border-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B83224] text-white border-[#3E2C1E] dark:bg-[#FFD06B] dark:text-[#1C130C]'
                      : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#E3DAF0] border-[#D8C7A2] dark:border-[#4A3F5D]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable options list */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2 flex-1 min-h-0">
          {filteredOptions.length === 0 ? (
            <div className="text-center text-xs text-[#5A4331] dark:text-[#D2C7E2] py-8">
              Tidak ada pilihan di filter ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredOptions.map((opt) => {
                const isSelected = selectedOpt?.id === opt.id;
                const gradeOk = game.education.grade >= opt.minGrade;
                const fPreview = getSchoolFundingInfo(
                  game,
                  opt,
                  isUni && parentSupport.maxAnnualSupport > 0 ? useParentFunding : false,
                );
                const cashOk = isMinorLevel || fPreview.studentAnnualCost <= game.cash;
                const disabledLook = !gradeOk || !cashOk;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedId(opt.id)}
                    className={`w-full p-3 text-left rounded-xl border-2 transition-all flex items-start gap-2.5 cursor-pointer ${
                      isSelected
                        ? 'border-[#B83224] dark:border-[#FFD06B] bg-[#FFF3CF]/70 dark:bg-[#3A2E1B]/70 shadow-sm'
                        : disabledLook
                          ? 'border-[#D8C7A2]/70 dark:border-[#4A3F5D]/60 bg-[#F7F1E3]/60 dark:bg-[#221D2D]/60 opacity-75'
                          : 'border-[#D8C7A2] dark:border-[#4A3F5D] bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#F5ECD4] dark:hover:bg-[#362E44]'
                    }`}
                  >
                    <PixelIconBox
                      bg={
                        opt.networkPeerRole === 'diplomat'
                          ? '#EDE4F7'
                          : opt.networkPeerRole === 'pejabat' || opt.networkPeerRole === 'pengusaha'
                            ? '#FBE7B5'
                            : '#DCECF9'
                      }
                      size={34}
                    >
                      <School
                        className={`w-4 h-4 ${
                          opt.networkPeerRole === 'diplomat'
                            ? 'text-[#5B3E8C]'
                            : opt.networkPeerRole === 'pejabat' || opt.networkPeerRole === 'pengusaha'
                              ? 'text-[#9E6B15]'
                              : 'text-[#2E5A88]'
                        }`}
                      />
                    </PixelIconBox>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-extrabold leading-tight flex items-center gap-1.5">
                          <span>{opt.typeId}</span>
                          {isSelected && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                          )}
                        </div>
                        <span className="text-[10.5px] font-extrabold text-[#9E6B15] dark:text-[#FFD06B] whitespace-nowrap px-num">
                          {opt.annualCost === 0
                            ? 'Gratis'
                            : isUni
                              ? `${formatRp(opt.annualCost)}/thn`
                              : `${formatRp(opt.annualCost)}`}
                        </span>
                      </div>
                      {opt.descId && (
                        <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] leading-tight">
                          {opt.descId}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold px-num">
                        <span
                          className={`px-1.5 py-0.5 rounded ${
                            gradeOk
                              ? 'bg-[#EFE2C5]/80 dark:bg-[#362E44] text-[#4A3525] dark:text-[#E3DAF0]'
                              : 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A]'
                          }`}
                        >
                          Min. nilai {opt.minGrade}{!gradeOk ? ' ✕' : ''}
                        </span>
                        {fPreview.scholarshipApplied && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#4B9A52] text-white">
                            <Sparkles className="w-2.5 h-2.5" /> Beasiswa
                          </span>
                        )}
                        {!isMinorLevel && !fPreview.scholarshipApplied && opt.annualCost > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded ${
                              !cashOk
                                ? 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A]'
                                : fPreview.mode === 'ortu_penuh'
                                  ? 'bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092]'
                                  : fPreview.mode === 'ortu_sebagian'
                                    ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B]'
                                    : 'bg-[#EFE2C5]/70 dark:bg-[#362E44] text-[#4A3525] dark:text-[#E3DAF0]'
                            }`}
                          >
                            {fPreview.label}
                          </span>
                        )}
                      </div>
                      {opt.networkTag && (
                        <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FFF3CF] dark:bg-[#3A2E1B] border border-[#E5A93B]/60 text-[10px] font-extrabold text-[#8F5F0D] dark:text-[#FFD06B]">
                          <Users className="w-2.5 h-2.5 shrink-0" />
                          <span>
                            {opt.networkTag}
                            {opt.networkBonusOnEnroll ? ` · +${opt.networkBonusOnEnroll} Jar.` : ''}
                          </span>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1">
                        {fmtBonusList(opt.graduationBonus).map((b) => (
                          <span
                            key={b}
                            className="px-1.5 py-0.5 rounded bg-[#E6F4E8] dark:bg-[#1E3524] border border-[#4B9A52]/50 text-[10px] font-bold text-[#1E5623] dark:text-[#8BE092]"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky footer: funding toggle + confirm */}
        <div className="px-4 py-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929] space-y-2.5 shrink-0">
          {errorMsg && (
            <div className="text-[11px] font-bold text-[#9E2B1E] dark:text-[#FF8A7A] bg-[#FCE4DF] dark:bg-[#3A2226] px-2.5 py-1.5 rounded-lg border border-[#B83224]/40">
              {errorMsg}
            </div>
          )}

          {isUni && selectedOpt && selectedOpt.annualCost > 0 && !selectedFunding?.scholarshipApplied && (
            <div className="space-y-1.5">
              {parentSupport.maxAnnualSupport > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUseParentFunding(true)}
                    className={`p-2 rounded-xl border-2 text-left text-[11px] transition-colors cursor-pointer ${
                      useParentFunding
                        ? 'border-[#4B9A52] bg-[#E6F4E8] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#A9E8AE]'
                        : 'border-[#D8C7A2] dark:border-[#4A3F5D] bg-[#FFFBF0] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#E3DAF0]'
                    }`}
                  >
                    <div className="font-extrabold flex items-center gap-1">
                      <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
                      <span>Dibiayai Ortu</span>
                    </div>
                    <div className="px-num opacity-90 mt-0.5">
                      {Math.max(0, selectedOpt.annualCost - parentSupport.maxAnnualSupport) === 0
                        ? 'Bayar sendiri Rp 0/thn'
                        : `Sisa ${formatRp(selectedOpt.annualCost - parentSupport.maxAnnualSupport)}/thn`}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUseParentFunding(false)}
                    className={`p-2 rounded-xl border-2 text-left text-[11px] transition-colors cursor-pointer ${
                      !useParentFunding
                        ? 'border-[#B83224] dark:border-[#FFD06B] bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#1C130C] dark:text-[#FFD06B]'
                        : 'border-[#D8C7A2] dark:border-[#4A3F5D] bg-[#FFFBF0] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#E3DAF0]'
                    }`}
                  >
                    <div className="font-extrabold flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5 shrink-0" />
                      <span>Biaya Sendiri</span>
                    </div>
                    <div className="px-num opacity-90 mt-0.5">
                      {formatRp(selectedOpt.annualCost)}/thn
                    </div>
                  </button>
                </div>
              ) : (
                <div className="text-[11px] font-bold text-[#6F4606] dark:text-[#FFD06B] bg-[#FFF3CF]/70 dark:bg-[#3A2E1B]/70 px-2.5 py-1.5 rounded-lg">
                  Orang tua belum mampu membiayai kuliah — biaya ditanggung sendiri ({formatRp(selectedOpt.annualCost)}/thn) atau pilih PTN jika punya beasiswa.
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              {selectedOpt ? (
                <>
                  <div className="text-xs font-extrabold text-[#1C130C] dark:text-white truncate">
                    {selectedOpt.typeId}
                  </div>
                  <div className="text-[10.5px] font-bold text-[#5A4331] dark:text-[#D2C7E2] px-num truncate">
                    {!selectedGradeOk
                      ? `Nilai kurang (butuh ${selectedOpt.minGrade})`
                      : !selectedCashOk
                        ? `Kas kurang (butuh ${formatRp(selectedFunding?.studentAnnualCost ?? 0)}/thn)`
                        : isMinorLevel
                          ? 'Dibiayai orang tua · terkunci permanen'
                          : selectedFunding?.studentAnnualCost === 0
                            ? `${selectedFunding.label} · terkunci permanen`
                            : `Biaya: ${formatRp(selectedFunding?.studentAnnualCost ?? 0)}/thn`}
                  </div>
                </>
              ) : (
                <div className="text-xs text-[#5A4331]">Pilih salah satu sekolah</div>
              )}
            </div>

            <button
              type="button"
              disabled={!canConfirm || !selectedOpt}
              onClick={() => {
                if (selectedOpt) {
                  onConfirm(selectedOpt.id, effectiveParentFunding);
                }
              }}
              className="px-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap min-h-[38px] disabled:opacity-50 cursor-pointer shrink-0"
            >
              Daftar &amp; Kunci →
            </button>
          </div>
          {isUni && onDeferUniversity && (
            <button
              type="button"
              onClick={onDeferUniversity}
              className="w-full py-1.5 text-xs font-bold text-[#6B503B] dark:text-[#D2C7E2] hover:text-[#B83224] dark:hover:text-[#FFD06B] underline underline-offset-2 cursor-pointer"
            >
              Tidak kuliah tahun ini (fokus kerja / daftar Hankam)
            </button>
          )}
        </div>
    </DockSheet>
  );
}
