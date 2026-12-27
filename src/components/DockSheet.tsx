import { ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface DockSheetProps {
  open: boolean;
  ariaLabel: string;
  ariaLabelledBy?: string;
  onClose?: () => void;
  maxWidthClass?: string;
  zIndexClass?: string;
  backdropClassName?: string;
  panelClassName?: string;
  closeOnBackdrop?: boolean;
  children: ReactNode;
}

/**
 * Shared dock-anchored bottom sheet matching EventMessageSheet.
 * Slides up flush from the top border line of the bottom navigation dock.
 * Portaled to document.body so parent tab animations never distort fixed anchoring.
 */
export function DockSheet({
  open,
  ariaLabel,
  ariaLabelledBy,
  onClose,
  maxWidthClass = 'sm:max-w-lg',
  zIndexClass = 'z-[48]',
  backdropClassName = 'bg-black/48 backdrop-blur-[2px]',
  panelClassName = '',
  closeOnBackdrop = true,
  children,
}: DockSheetProps) {
  useEffect(() => {
    if (!open || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-x-0 top-0 event-above-dock ${zIndexClass} ${backdropClassName} flex items-end justify-center px-2 sm:px-4 overflow-hidden`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onClick={closeOnBackdrop && onClose ? onClose : undefined}
    >
      <div
        className={`fx-sheet-from-dock bg-[#FFFDF7] dark:bg-[#272133] border-2 border-b-0 border-[#3E2C1E] dark:border-[#8B7BA3] w-full ${maxWidthClass} max-h-[calc(100dvh-108px)] sm:max-h-[calc(100dvh-132px)] rounded-t-2xl rounded-b-none shadow-[0_-10px_32px_rgba(28,19,12,0.28)] flex flex-col overflow-hidden ${panelClassName}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top drag bar matching EventMessageSheet */}
        <div className="pt-2 pb-1 flex justify-center shrink-0 bg-[#F7EED7] dark:bg-[#1E1929]">
          <span className="w-10 h-1 rounded-full bg-[#3E2C1E]/25 dark:bg-white/25" />
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
