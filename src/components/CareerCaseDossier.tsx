import { Archive, ArrowRight, CheckCircle2, FileText, FolderOpen, Scale, X } from 'lucide-react';
import { CareerCaseChoice, CareerCaseItem } from '../data/careerCases';
import { effectToneClass, splitEffectHints } from './career/effectHints';

interface CareerCaseDossierProps {
  agencyShortLabel: string;
  legalBasis: string;
  year: number;
  casesLeft: number;
  maxCasesPerYear?: number;
  hasAvailableCases: boolean;
  displayCase: CareerCaseItem | null;
  lastCaseResult: { title: string; summary: string } | null;
  onOpenNext: () => void;
  onCloseCase: () => void;
  onChoose: (caseItem: CareerCaseItem, choice: CareerCaseChoice) => void;
}

function getDocNumber(track: string, year: number, caseId: string): string {
  const code = track.slice(0, 3).toUpperCase();
  let sum = 0;
  for (let i = 0; i < caseId.length; i++) sum += caseId.charCodeAt(i);
  const seq = String((sum % 89) + 10);
  return `${code}/${year}/${seq}`;
}

/**
 * Interactive Indonesian Agency Case Dossier ("Berkas Kasus"):
 * Inspired by tactile manila folder & stamped legal dossier game interfaces
 * (Suzerain, This Is the Police, The Dossier) adapted cleanly to both Light & Dark themes.
 */
export function CareerCaseDossier({
  agencyShortLabel,
  legalBasis,
  year,
  casesLeft,
  maxCasesPerYear = 2,
  hasAvailableCases,
  displayCase,
  lastCaseResult,
  onOpenNext,
  onCloseCase,
  onChoose,
}: CareerCaseDossierProps) {
  const doneCount = Math.max(0, Math.min(maxCasesPerYear, maxCasesPerYear - casesLeft));
  const currentSlot = Math.min(maxCasesPerYear, doneCount + 1);
  const allDone = !displayCase && casesLeft <= 0;

  return (
    <div className="space-y-2.5">
      {/* Top Manila Folder Tab Header */}
      <div className="flex items-end justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg border-x-2 border-t-2 border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 bg-[#EBD9B4] dark:bg-[#3A304A] text-[11px] font-extrabold text-[#2E1F13] dark:text-[#F5EBD6] -mb-[12px] relative z-[2]">
          {displayCase ? (
            <FolderOpen className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
          ) : (
            <Archive className="w-3.5 h-3.5 text-[#5A4331] dark:text-[#FFD06B] shrink-0" />
          )}
          <span className="whitespace-nowrap">
            {displayCase
              ? `Berkas #${currentSlot} · ${displayCase.badge}`
              : `Arsip Kasus ${agencyShortLabel}`}
          </span>
        </div>

        {/* Clean unboxed quota & progress metadata (zero pill boxes) */}
        <div className="flex items-center gap-2 text-[11px] text-[#5A4331] dark:text-[#D2C7E2] pb-0.5 min-w-0">
          <span className="px-num whitespace-nowrap font-semibold">
            {doneCount}/{maxCasesPerYear} selesai
          </span>
          <span aria-hidden="true" className="hidden sm:inline opacity-50">
            ·
          </span>
          <span className="hidden sm:inline truncate max-w-[180px] opacity-85">{legalBasis}</span>
        </div>
      </div>

      {/* Main Folder Body */}
      <div
        className={`relative rounded-xl rounded-tl-none border-2 overflow-hidden transition-colors duration-200 ${
          displayCase
            ? 'border-[#3E2C1E]/45 dark:border-[#8B7BA3]/70 bg-[#EFE0BE] dark:bg-[#2F273B] shadow-[3px_3px_0px_rgba(62,44,30,0.28)] dark:shadow-[3px_3px_0px_rgba(14,11,20,0.55)]'
            : allDone
              ? 'border-[#2F7536]/45 dark:border-[#7BE082]/40 bg-[#EBF5EC] dark:bg-[#1E2E22] shadow-[2px_2px_0px_rgba(47,117,54,0.2)]'
              : 'border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 bg-[#F4E7C9] dark:bg-[#2B2437] shadow-[2px_2px_0px_rgba(62,44,30,0.22)] dark:shadow-[2px_2px_0px_rgba(14,11,20,0.45)]'
        }`}
      >
        {/* Top subtle ruled binding strip */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-[#3E2C1E]/12 dark:bg-white/10"
        />

        {/* STATE 1: OPENED ACTIVE CASE DOSSIER */}
        {displayCase && (
          <div key={displayCase.id} className="p-3 sm:p-4 space-y-3.5 fx-dossier-open">
            {/* Inner Paper Report Sheet */}
            <div className="relative rounded-lg border border-[#3E2C1E]/22 dark:border-[#8B7BA3]/35 bg-[#FFFDF7] dark:bg-[#201A2B] p-3.5 sm:p-4 space-y-3 shadow-sm overflow-hidden">
              {/* Header row with doc metadata + ink stamp + close button */}
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-dashed border-[#3E2C1E]/22 dark:border-[#8B7BA3]/35">
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] font-semibold text-[#6A5240] dark:text-[#C4B7D6] px-num">
                    <span>No. Dok: {getDocNumber(displayCase.track, year, displayCase.id)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{agencyShortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{year}</span>
                  </div>
                  <h4 className="font-display text-sm sm:text-base font-extrabold leading-snug text-[#1C130C] dark:text-white text-balance">
                    {displayCase.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline-block select-none border-2 border-[#B83224]/70 dark:border-[#FF8A7A]/75 text-[#B83224] dark:text-[#FF8A7A] px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider uppercase -rotate-6 fx-stamp-slam">
                    Perlu Keputusan
                  </span>
                  <button
                    type="button"
                    onClick={onCloseCase}
                    aria-label="Tutup berkas kasus"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-md border border-[#3E2C1E]/25 dark:border-[#8B7BA3]/45 bg-[#F5ECD7]/80 dark:bg-[#2F273B] hover:bg-[#EFE2C5] dark:hover:bg-[#3A304A] text-[11px] font-bold text-[#3E2C1E] dark:text-[#E3DAF0] cursor-pointer active:scale-95 transition-transform"
                  >
                    <X className="w-3.5 h-3.5 shrink-0" />
                    <span>Tutup</span>
                  </button>
                </div>
              </div>

              {/* Briefing narrative */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5A4331] dark:text-[#FFD06B]">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>Ringkasan Laporan</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#352418] dark:text-[#EAE2F5] leading-relaxed">
                  {displayCase.description}
                </p>
              </div>
            </div>

            {/* Decision Options */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 px-0.5 text-[11px] font-extrabold text-[#3E2C1E] dark:text-[#F5EBD6]">
                <Scale className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                <span>Tentukan Keputusan Dinas</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {displayCase.choices.map((chItem, idx) => {
                  const optionCode = idx === 0 ? 'A' : 'B';
                  const hints = splitEffectHints(chItem.effectHint);
                  return (
                    <button
                      key={chItem.id}
                      type="button"
                      onClick={() => onChoose(displayCase, chItem)}
                      className="group relative flex flex-col justify-between gap-2.5 rounded-lg border-2 border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 bg-[#FFFDF7] dark:bg-[#1E1929] hover:border-[#B83224] dark:hover:border-[#FFD06B] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] p-3.5 text-left min-h-[112px] cursor-pointer transition-all duration-150 shadow-[2px_2px_0px_rgba(62,44,30,0.18)] dark:shadow-[2px_2px_0px_rgba(0,0,0,0.4)] hover:shadow-[3px_3px_0px_rgba(184,50,36,0.28)] dark:hover:shadow-[3px_3px_0px_rgba(255,208,107,0.24)]"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#3E2C1E] dark:bg-[#FFD06B] text-[#FFFDF7] dark:text-[#23180A] text-xs font-extrabold px-num shrink-0 group-hover:bg-[#B83224] dark:group-hover:bg-white transition-colors">
                            {optionCode}
                          </span>
                          <span className="text-[10px] font-bold text-[#6A5240] dark:text-[#C4B7D6] group-hover:text-[#B83224] dark:group-hover:text-[#FFD06B] inline-flex items-center gap-0.5 transition-colors whitespace-nowrap">
                            <span>Pilih</span>
                            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                        <div className="text-xs sm:text-[13px] font-extrabold leading-snug text-[#1C130C] dark:text-white">
                          {chItem.label}
                        </div>
                        <p className="text-[11px] text-[#4A3525] dark:text-[#DDD2EC] leading-snug">
                          {chItem.summary}
                        </p>
                      </div>

                      {/* Clean unboxed impact readout */}
                      <div className="pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-bold px-num">
                        {hints.map((h, hi) => (
                          <span key={h.text} className="inline-flex items-center gap-1.5">
                            {hi > 0 && (
                              <span aria-hidden="true" className="text-[#8C7563] dark:text-[#7F7096]">
                                ·
                              </span>
                            )}
                            <span className={effectToneClass(h.tone)}>
                              {h.text}
                            </span>
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STATE 2: VERDICT STAMPED (AFTER RESOLVING A CASE) */}
        {!displayCase && lastCaseResult && (
          <div className="p-3.5 sm:p-4 space-y-3 fx-dossier-open">
            <div className="relative rounded-lg border border-[#2F7536]/35 dark:border-[#7BE082]/35 bg-[#FFFDF7] dark:bg-[#1E2A22] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-hidden">
              <div className="space-y-1 min-w-0 flex-1 pr-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#1F6A27] dark:text-[#7CE085]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Keputusan Tercatat</span>
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
                  {lastCaseResult.title}
                </div>
                <p className="text-[11px] sm:text-xs text-[#3D4A3F] dark:text-[#CBE3CE] leading-relaxed">
                  {lastCaseResult.summary}
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <span className="select-none border-2 border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085] px-2.5 py-0.5 rounded text-[11px] font-extrabold tracking-widest uppercase fx-stamp-slam">
                  Selesai
                </span>
                {casesLeft > 0 && hasAvailableCases && (
                  <button
                    type="button"
                    onClick={onOpenNext}
                    className="px-btn-primary px-3.5 py-2 text-xs font-extrabold min-h-[40px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Kasus Berikutnya</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}
              </div>
            </div>

            {casesLeft <= 0 && (
              <div className="text-[11px] font-semibold text-[#1F6A27] dark:text-[#8EE896] px-1">
                Semua berkas tahun ini telah diarsipkan. Tekan <strong>+1 THN</strong> untuk menerima berkas kasus baru tahun depan.
              </div>
            )}
          </div>
        )}

        {/* STATE 3: SEALED FOLDER READY TO OPEN */}
        {!displayCase && !lastCaseResult && casesLeft > 0 && (
          <div className="p-3.5 sm:p-4">
            <div className="rounded-lg border border-[#3E2C1E]/22 dark:border-[#8B7BA3]/35 bg-[#FFFDF7] dark:bg-[#221D2E] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[#6A5240] dark:text-[#C4B7D6]">
                  <span className="text-[#B83224] dark:text-[#FFD06B] font-extrabold">
                    Meja Perkara {agencyShortLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="px-num">Sisa {casesLeft}/{maxCasesPerYear} tahun ini</span>
                </div>
                <h4 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
                  Berkas kasus baru siap diperiksa
                </h4>
                <p className="text-[11px] sm:text-xs text-[#4A3525] dark:text-[#D9CEE8] leading-relaxed">
                  Tinjau laporan dinas dan pilih keputusan terbaik — setiap opsi memengaruhi integritas, jaringan, serta kepuasan publik.
                </p>

                {/* Minimal slot indicators */}
                <div className="flex items-center gap-3 pt-1 text-[10.5px] font-bold text-[#5A4331] dark:text-[#C9BCE0]">
                  {Array.from({ length: maxCasesPerYear }).map((_, i) => {
                    const isDone = i < doneCount;
                    return (
                      <span
                        key={i}
                        className={`inline-flex items-center gap-1 ${
                          isDone ? 'text-[#1F6A27] dark:text-[#7CE085]' : 'opacity-80'
                        }`}
                      >
                        <span
                          className={`inline-block w-2 h-2 rounded-sm border ${
                            isDone
                              ? 'bg-[#2F7536] border-[#1F5623] dark:bg-[#7CE085] dark:border-[#7CE085]'
                              : 'bg-transparent border-[#8C7563] dark:border-[#A494BC]'
                          }`}
                        />
                        <span>Kasus {i + 1}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {hasAvailableCases && (
                <button
                  type="button"
                  onClick={onOpenNext}
                  className="px-btn-primary px-4 py-2.5 text-xs sm:text-sm font-extrabold min-h-[44px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 group"
                >
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span>Buka Kasus</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* STATE 4: ALL ANNUAL CASES ARCHIVED */}
        {allDone && !lastCaseResult && (
          <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1F6A27] dark:text-[#7CE085]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Seluruh Kasus Tahun {year} Selesai</span>
              </div>
              <p className="text-[11px] text-[#35563A] dark:text-[#C4DFC7]">
                Berkas telah diarsipkan. Tekan <strong>+1 THN</strong> untuk membuka berkas baru tahun berikutnya.
              </p>
            </div>
            <span className="select-none border-2 border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085] px-2.5 py-0.5 rounded text-[10px] font-extrabold tracking-widest uppercase -rotate-6">
              Diarsipkan
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
