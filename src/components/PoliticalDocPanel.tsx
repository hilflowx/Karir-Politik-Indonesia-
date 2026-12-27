import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  FileX2,
  Flag,
} from 'lucide-react';
import { getYearlyPoliticalDocs } from '../data/politicalDocuments';
import { ensureGovernanceMeta, evaluatePoliticalDoc } from '../lib/governanceEngine';
import { GameState } from '../types/game';

interface PoliticalDocPanelProps {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin' | 'gavel' | 'fanfare' | 'ott' | 'levelup') => void;
}

export function PoliticalDocPanel({ game, onUpdate, onSound }: PoliticalDocPanelProps) {
  const [flaggedByDoc, setFlaggedByDoc] = useState<Record<string, string[]>>({});
  const [lastResult, setLastResult] = useState<{
    outcome: 'ok' | 'warn' | 'bad';
    summary: string;
    detail: string;
  } | null>(null);

  const docs = getYearlyPoliticalDocs(game);
  const gov = ensureGovernanceMeta(game);
  const resolvedIds = gov.resolvedDocIds ?? [];
  const pendingDocs = docs.filter((d) => !resolvedIds.includes(d.id));
  const activeDoc = pendingDocs[0] ?? null;
  const activeFlags = activeDoc ? (flaggedByDoc[activeDoc.id] ?? []) : [];

  const toggleFlag = (docId: string, fieldId: string) => {
    setFlaggedByDoc((prev) => {
      const cur = prev[docId] ?? [];
      const next = cur.includes(fieldId)
        ? cur.filter((id) => id !== fieldId)
        : [...cur, fieldId];
      return { ...prev, [docId]: next };
    });
    onSound?.('click');
  };

  const handleDecision = (decision: 'approve' | 'reject') => {
    if (!activeDoc) return;
    const res = evaluatePoliticalDoc(game, activeDoc.id, decision, activeFlags);
    if (res.error) {
      onSound?.('warn');
      return;
    }
    setLastResult({
      outcome: res.outcome ?? 'ok',
      summary: res.summary ?? '',
      detail: res.detail ?? '',
    });
    onUpdate(res.state, res.summary);
    onSound?.(res.outcome === 'ok' ? 'gavel' : 'warn');
  };

  return (
    <section
      aria-label="Pemeriksaan Berkas Keputusan Resmi"
      className="px-card p-3.5 sm:p-4 space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/15 dark:border-white/15">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
            <span>Meja Verifikasi Berkas Resmi</span>
          </h3>
          <p className="text-[11px] text-[#5A4331] dark:text-[#CFC3E0]">
            Periksa tiap rincian, tandai bagian janggal sebagai <strong className="text-[#9E2B1E] dark:text-[#FF9E8E]">Curiga</strong>, lalu tanda tangani atau tolak.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 pt-0.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            {docs.map((d) => {
              const done = resolvedIds.includes(d.id);
              return (
                <span
                  key={d.id}
                  className={`w-2.5 h-2.5 rounded-[2px] border ${
                    done
                      ? 'bg-[#2F7536] border-[#225C2A] dark:bg-[#5FB867] dark:border-[#7CE085]'
                      : 'bg-transparent border-[#3E2C1E]/35 dark:border-white/30'
                  }`}
                />
              );
            })}
          </div>
          <span className="px-num text-[11px] font-extrabold text-[#1C130C] dark:text-white whitespace-nowrap">
            {docs.length - pendingDocs.length}/{docs.length} Selesai
          </span>
        </div>
      </div>

      {lastResult && (
        <div
          className={`rounded-xl border p-2.5 text-xs flex items-start gap-2 ${
            lastResult.outcome === 'ok'
              ? 'bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4A9455]/50 text-[#225C2A] dark:text-[#7CE085]'
              : lastResult.outcome === 'bad'
                ? 'bg-[#FDE4E1] dark:bg-[#3A1E1B] border-[#B83224]/50 text-[#9E2A22] dark:text-[#FF9E94]'
                : 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#C99B3B]/50 text-[#7D520F] dark:text-[#FFD06B]'
          }`}
        >
          {lastResult.outcome === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0 space-y-0.5">
            <div className="font-extrabold leading-snug">{lastResult.summary}</div>
            <div className="text-[11px] opacity-95 leading-snug">{lastResult.detail}</div>
          </div>
        </div>
      )}

      {!activeDoc ? (
        <div className="px-bento-tile px-3 py-4 text-center space-y-1">
          <div className="text-xs font-extrabold text-[#225C2A] dark:text-[#7CE085]">
            Seluruh Berkas Tahun {game.year} Telah Diputus
          </div>
          <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
            Lanjut +1 tahun untuk memeriksa dokumen keputusan berikutnya.
          </div>
        </div>
      ) : (
        <article className="rounded-xl border border-[#3E2C1E]/22 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#211B2B] overflow-hidden">
          {/* Letterhead Strip */}
          <div className="px-3.5 py-2.5 bg-[#F4E9D2]/70 dark:bg-[#2B2338] border-b border-[#3E2C1E]/15 dark:border-white/12 flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-bold text-[#9C2A1E] dark:text-[#FFD06B] px-num">
                <span>{activeDoc.docNumber}</span>
                <span className="opacity-45">·</span>
                <span>{activeDoc.tierLabel}</span>
                <span className="opacity-45">·</span>
                <span>Kode {activeDoc.docCode}</span>
              </div>
              <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
                {activeDoc.title}
              </h4>
              <div className="text-[11px] text-[#5A4331] dark:text-[#CFC3E0]">
                Pengusul: {activeDoc.issuer}
              </div>
            </div>
            <div className="text-right shrink-0 text-[10.5px] font-bold text-[#5A4331] dark:text-[#CFC3E0] px-num">
              Berkas #{docs.length - pendingDocs.length + 1}
            </div>
          </div>

          {/* Paper Hairline Inspection Rows */}
          <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
            {activeDoc.fields.map((field) => {
              const flagged = activeFlags.includes(field.id);
              return (
                <button
                  key={field.id}
                  type="button"
                  aria-pressed={flagged}
                  onClick={() => toggleFlag(activeDoc.id, field.id)}
                  className={`w-full text-left px-3.5 py-2.5 min-h-[48px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    flagged
                      ? 'bg-[#FCEBE6] dark:bg-[#3A2024]'
                      : 'hover:bg-[#F7EFE0]/60 dark:hover:bg-[#2A2336]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[10.5px] font-semibold text-[#6C5440] dark:text-[#B8ACC9]">
                      {field.label}
                    </div>
                    <div className="text-xs font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                      {field.value}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-extrabold shrink-0 whitespace-nowrap ${
                      flagged
                        ? 'text-[#B83224] dark:text-[#FF9E8E]'
                        : 'text-[#6C5440]/65 dark:text-[#B8ACC9]/65'
                    }`}
                  >
                    <Flag className={`w-3.5 h-3.5 ${flagged ? 'fill-current' : ''}`} />
                    <span>{flagged ? 'Curiga' : 'Tandai'}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Risk Footer + Action Bar */}
          <div className="px-3.5 py-3 bg-[#F9F2E3]/65 dark:bg-[#261F31] border-t border-[#3E2C1E]/15 dark:border-white/12 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#5A4331] dark:text-[#D2C7E2]">
                {activeFlags.length > 0
                  ? `${activeFlags.length} baris ditandai curiga — pertimbangkan Tolak & Audit.`
                  : 'Belum ada baris ditandai. Ketuk baris di atas jika ada kejanggalan.'}
              </span>
              <span className="px-num font-bold text-[#1C130C] dark:text-[#FFD06B] shrink-0">
                {activeFlags.length}/{activeDoc.fields.length} ditandai
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDecision('approve')}
                className="px-btn-primary px-3 py-2.5 text-xs font-extrabold min-h-[44px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Setujui &amp; TTD</span>
              </button>
              <button
                type="button"
                onClick={() => handleDecision('reject')}
                className="px-btn px-3 py-2.5 text-xs font-extrabold min-h-[44px] bg-[#FCEBE6] dark:bg-[#3A2024] text-[#9E2B1E] dark:text-[#FF9E8E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileX2 className="w-4 h-4 shrink-0" />
                <span>Tolak &amp; Audit</span>
              </button>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
