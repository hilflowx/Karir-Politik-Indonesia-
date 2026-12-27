import { useRef, useState } from 'react';
import {
  Download,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { GameState, SaveSlotMeta } from '../../types/game';
import {
  deleteManualSaveSlot,
  exportSavePayload,
  listManualSaveSlots,
  loadGameFromManualSlot,
  saveGameToManualSlot,
  SAVE_SCHEMA_VERSION,
  validateAndParseImport,
} from '../../lib/localStore';
import { formatRp } from '../../lib/format';
import { PixelIconBox } from '../PixelItemIcon';
import { ConfirmDialog } from '../ConfirmDialog';

interface CloudTabProps {
  game: GameState;
  busy: boolean;
  statusMsg: string | null;
  onSaveLocal: () => void;
  onLoadLocal: () => void;
  onDeleteLocal: () => void;
  onLoadState: (next: GameState, msg: string) => void;
  onVerifyAndPublish: () => void;
  onRetire: () => void;
}

export function CloudTab({
  game,
  busy,
  statusMsg,
  onSaveLocal,
  onLoadLocal,
  onDeleteLocal,
  onLoadState,
  onVerifyAndPublish,
  onRetire,
}: CloudTabProps) {
  const [slots, setSlots] = useState<SaveSlotMeta[]>(() => listManualSaveSlots());
  const [localMsg, setLocalMsg] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<{ state: GameState; schemaVersion: number } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    consequences: string[];
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const refreshSlots = () => setSlots(listManualSaveSlots());

  const handleSaveSlot = (slot: 1 | 2 | 3) => {
    const existing = slots.find((s) => s.slot === slot);
    const performSave = () => {
      const meta = saveGameToManualSlot(slot, game);
      refreshSlots();
      setLocalMsg(
        meta
          ? `Slot Manual ${slot} disimpan (${meta.characterName}, tahun ${meta.year}).`
          : `Gagal menyimpan ke Slot Manual ${slot}.`,
      );
      setConfirmState(null);
    };
    if (existing?.exists) {
      setConfirmState({
        title: `Timpa Slot Manual ${slot}?`,
        description: `Slot ${slot} saat ini berisi simpanan "${existing.characterName}" (Tahun ${existing.year}).`,
        consequences: [
          'Simpanan lama di slot ini akan diganti dengan permainan saat ini.',
          'Autosave dan slot lain tidak akan berubah.',
        ],
        confirmLabel: 'Ya, Timpa Slot',
        danger: true,
        onConfirm: performSave,
      });
    } else {
      performSave();
    }
  };

  const handleLoadSlot = (slot: 1 | 2 | 3) => {
    const loaded = loadGameFromManualSlot(slot);
    if (!loaded) {
      setLocalMsg(`Slot Manual ${slot} kosong atau rusak.`);
      return;
    }
    setConfirmState({
      title: `Muat Slot Manual ${slot}?`,
      description: `Beralih ke "${loaded.firstName} ${loaded.dynastyName}" (Tahun ${loaded.year}, usia ${loaded.age} thn).`,
      consequences: [
        'Pastikan Anda sudah menyimpan progres aktif jika ingin menyimpannya.',
        'Autosave akan menyesuaikan setelah permainan dimuat.',
      ],
      confirmLabel: 'Ya, Muat Slot',
      danger: false,
      onConfirm: () => {
        onLoadState(loaded, `Berhasil memuat Slot Manual ${slot} (Tahun ${loaded.year}).`);
        setConfirmState(null);
      },
    });
  };

  const handleDeleteSlot = (slot: 1 | 2 | 3) => {
    const existing = slots.find((s) => s.slot === slot);
    if (!existing?.exists) return;
    setConfirmState({
      title: `Hapus Slot Manual ${slot}?`,
      description: `Simpanan "${existing.characterName}" (Tahun ${existing.year}) akan dihapus permanen dari perangkat ini.`,
      consequences: ['Tindakan ini tidak dapat dibatalkan.', 'Autosave tidak ikut terhapus.'],
      confirmLabel: 'Ya, Hapus Slot',
      danger: true,
      onConfirm: () => {
        deleteManualSaveSlot(slot);
        refreshSlots();
        setLocalMsg(`Slot Manual ${slot} telah dihapus.`);
        setConfirmState(null);
      },
    });
  };

  const handleExport = () => {
    try {
      const payload = exportSavePayload(game);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kpi-save-${game.dynastyName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'slot'}-${game.year}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setImportError(null);
      setLocalMsg(`Ekspor simpanan berhasil (skema v${SAVE_SCHEMA_VERSION}).`);
    } catch {
      setImportError('Gagal mengekspor file simpanan.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError(null);
    if (file.size > 8 * 1024 * 1024) {
      setImportError('Ukuran file terlalu besar (maks. 8 MB).');
      return;
    }
    try {
      const text = await file.text();
      const parsed = validateAndParseImport(text);
      if (parsed.ok === false) {
        setImportError(parsed.error);
        return;
      }
      setPendingImport({ state: parsed.state, schemaVersion: parsed.schemaVersion });
    } catch {
      setImportError('Gagal membaca file yang dipilih.');
    }
  };

  const msgToShow = localMsg || statusMsg;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 px-card p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <PixelIconBox bg="#DCECF9" size={38}>
              <Save className="w-5 h-5 text-[#2E5A88]" />
            </PixelIconBox>
            <div>
              <h3 className="font-pixel text-xs sm:text-sm font-bold">
                Simpanan Lokal & Skor Karier
              </h3>
              <p className="text-[11px] text-[#705845] dark:text-[#B8ACC9]">
                Simpanan hanya tersimpan di peramban perangkat ini. Autosave terpisah dari 3 slot manual (skema v{SAVE_SCHEMA_VERSION}). Tidak ada sinkronisasi cloud.
              </p>
            </div>
          </div>

          {msgToShow && (
            <div className="px-card-flat px-4 py-3 text-xs border-[#E5A93B] bg-[#FFF3CF]/60 dark:bg-[#3A2E1B]">
              {msgToShow}
            </div>
          )}

          {importError && (
            <div className="px-card-flat px-4 py-3 text-xs border-[#C43E2F] bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A]">
              {importError}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onSaveLocal}
              disabled={busy}
              className="px-btn-gold px-3.5 py-2 font-pixel text-[10px] font-bold min-h-[40px] cursor-pointer"
            >
              Simpan Autosave
            </button>
            <button
              type="button"
              onClick={onLoadLocal}
              disabled={busy}
              className="px-btn px-3.5 py-2 font-pixel text-[10px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[40px] cursor-pointer"
            >
              Muat Autosave
            </button>
            <button
              type="button"
              onClick={onVerifyAndPublish}
              disabled={busy}
              className="px-btn-primary px-3.5 py-2 font-pixel text-[10px] font-bold inline-flex items-center gap-1.5 min-h-[40px] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Skor & Klaim
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EFE2C5] dark:border-[#362E44]">
            <button
              type="button"
              onClick={handleExport}
              className="px-btn px-3.5 py-2 font-pixel text-[10px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1.5 min-h-[38px] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Ekspor JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-btn px-3.5 py-2 font-pixel text-[10px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1.5 min-h-[38px] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Impor JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() =>
                setConfirmState({
                  title: 'Hapus Data Permainan Aktif?',
                  description:
                    'Autosave aktif akan dihapus dari peramban ini. Slot simpan manual 1–3 tetap aman.',
                  consequences: [
                    'Progres aktif yang belum disalin ke slot manual akan hilang.',
                    'Riwayat karier dan papan peringkat lokal tetap tersimpan.',
                  ],
                  confirmLabel: 'Ya, Hapus Data',
                  danger: true,
                  onConfirm: () => {
                    onDeleteLocal();
                    setConfirmState(null);
                  },
                })
              }
              className="px-btn px-3.5 py-2 font-pixel text-[10px] font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] min-h-[38px] cursor-pointer"
            >
              Hapus Autosave
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 px-card p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h3 className="font-pixel text-xs sm:text-sm font-bold">Pensiun & Estafet Dinasti</h3>
            <p className="text-xs text-[#705845] dark:text-[#B8ACC9] leading-relaxed">
              Akhiri masa bakti tokoh saat ini, simpan arsip karier (1x per karier), dan pilih anak yang memenuhi syarat sebagai penerus.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setConfirmState({
                title: 'Pensiunkan Karakter & Akhiri Karier?',
                description: `Masa bakti ${game.firstName} ${game.dynastyName} (Tahun ${game.year}) akan berakhir.`,
                consequences: [
                  'Jabatan dan karier aktif karakter saat ini langsung berhenti.',
                  'Anda dapat menyimpan 1 arsip riwayat dan memilih anak penerus bila ada.',
                ],
                confirmLabel: 'Ya, Pensiun',
                danger: true,
                onConfirm: () => {
                  setConfirmState(null);
                  onRetire();
                },
              })
            }
            className="px-btn px-4 py-2.5 font-pixel text-[10px] font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#C43E2F] dark:text-[#F0B94E] min-h-[42px] self-start cursor-pointer"
          >
            Pensiunkan Karakter
          </button>
        </div>
      </div>

      {/* 3 Manual Save Slots */}
      <div className="px-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-pixel text-xs sm:text-sm font-bold">3 Slot Simpan Manual</h3>
          <span className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">
            Tidak pernah ditimpa oleh autosave
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {slots.map((slot) => (
            <div
              key={slot.slot}
              className="px-card-flat p-3.5 flex flex-col justify-between gap-3 bg-[#FFFDF7] dark:bg-[#241E2E]"
            >
              <div className="space-y-1">
                <div className="font-pixel text-[10px] font-bold text-[#B83224] dark:text-[#FFD06B]">
                  Slot Manual #{slot.slot}
                </div>
                {slot.exists ? (
                  <>
                    <div className="text-xs font-extrabold text-[#1C130C] dark:text-white truncate">
                      {slot.characterName}
                    </div>
                    <div className="text-[11px] text-[#574537] dark:text-[#D9CEBE]">
                      Tahun {slot.year} · Usia {slot.age} thn
                    </div>
                    <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9] truncate">
                      {slot.careerTitle}
                    </div>
                    <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">
                      Kekayaan: {formatRp(slot.netWorth ?? 0)}
                    </div>
                    <div className="text-[10px] text-[#705845]/80 dark:text-[#B8ACC9]/80">
                      Disimpan:{' '}
                      {slot.savedAtMs
                        ? new Date(slot.savedAtMs).toLocaleString('id-ID', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                        : '-'}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[#705845] dark:text-[#B8ACC9] py-3">
                    Slot kosong — belum ada simpanan.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSaveSlot(slot.slot)}
                  className="px-btn-gold px-2.5 py-1.5 font-pixel text-[10px] font-bold cursor-pointer"
                >
                  Simpan
                </button>
                {slot.exists && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleLoadSlot(slot.slot)}
                      className="px-btn px-2.5 py-1.5 font-pixel text-[10px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] cursor-pointer"
                    >
                      Muat
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSlot(slot.slot)}
                      aria-label={`Hapus slot ${slot.slot}`}
                      className="px-btn p-1.5 bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Confirmation dialog for slot overwrite/delete, autosave delete, retire */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        consequences={confirmState?.consequences}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      {/* Confirmation dialog before importing validated JSON */}
      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Impor Data Simpanan?"
        description={
          pendingImport
            ? `Ganti permainan aktif dengan "${pendingImport.state.firstName} ${pendingImport.state.dynastyName}" (Tahun ${pendingImport.state.year}, skema v${pendingImport.schemaVersion})?`
            : ''
        }
        consequences={[
          'Permainan aktif saat ini akan ditimpa dengan file impor.',
          'Slot simpan manual 1–3 tidak berubah.',
        ]}
        confirmLabel="Ya, Impor & Muat"
        danger={false}
        onConfirm={() => {
          if (pendingImport) {
            onLoadState(
              pendingImport.state,
              `Berhasil mengimpor simpanan skema v${pendingImport.schemaVersion} (Tahun ${pendingImport.state.year}).`,
            );
            setPendingImport(null);
          }
        }}
        onCancel={() => setPendingImport(null)}
      />
    </div>
  );
}
