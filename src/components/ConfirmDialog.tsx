import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { DockSheet } from './DockSheet';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  consequences?: string[];
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  variant?: 'sheet' | 'center';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  consequences = [],
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  danger = true,
  variant = 'sheet',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open || variant !== 'center') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, variant, onCancel]);

  if (!open) return null;

  const content = (
    <div className="p-4 sm:p-5 space-y-3.5 sm:space-y-4 overflow-y-auto flex-1 min-h-0">
      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl border-2 border-[#3E2C1E] flex items-center justify-center shrink-0 ${
              danger ? 'bg-[#FCE4DF] text-[#B83224]' : 'bg-[#FFF3CF] text-[#9E6B15]'
            }`}
          >
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-pixel text-xs sm:text-sm font-bold text-[#1C130C] dark:text-white leading-snug">
              {title}
            </h3>
            <p className="text-xs text-[#574537] dark:text-[#E2D8C8] mt-1 leading-relaxed">
              {description}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Tutup dialog"
          className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {consequences.length > 0 && (
        <div className="px-card-flat p-2.5 sm:p-3 bg-[#FFF8E6] dark:bg-[#2B2536] space-y-1">
          <div className="font-pixel text-[10px] font-bold uppercase tracking-wide text-[#705845] dark:text-[#D1C4E9]">
            Konsekuensi Tindakan:
          </div>
          <ul className="space-y-1 text-xs text-[#4A3525] dark:text-[#E2D8C8] list-disc pl-4">
            {consequences.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2 pt-0.5 sm:pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-btn px-3.5 py-1.5 sm:px-4 sm:py-2 font-pixel text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[38px] sm:min-h-[40px] cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`px-btn px-3.5 py-1.5 sm:px-4 sm:py-2 font-pixel text-xs font-bold min-h-[38px] sm:min-h-[40px] cursor-pointer ${
            danger
              ? 'bg-[#C43E2F] hover:bg-[#A93224] text-white'
              : 'px-btn-gold'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );

  if (variant === 'center') {
    return (
      <div
        className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/60 backdrop-blur-[3px]"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => {
          if (e.target === e.currentTarget) onCancel();
        }}
      >
        <div className="modal-center-pop w-full max-w-md max-h-[88dvh] flex flex-col bg-[#FFFDF7] dark:bg-[#231D2E] border-2 border-[#3E2C1E] dark:border-[#8B7BA3] rounded-2xl shadow-[0_18px_48px_rgba(28,19,12,0.38)] overflow-hidden">
          {content}
        </div>
      </div>
    );
  }

  return (
    <DockSheet
      open={open}
      ariaLabel={title}
      onClose={onCancel}
      maxWidthClass="sm:max-w-md"
      zIndexClass="z-[90]"
      backdropClassName="bg-black/58 backdrop-blur-[2px]"
    >
      {content}
    </DockSheet>
  );
}
