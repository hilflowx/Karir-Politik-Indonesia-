import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

const AUTO_RELOAD_KEY = 'kpi_last_chunk_reload_at';

function isStaleModuleError(error: Error | null | undefined): boolean {
  const msg = error?.message || '';
  return (
    /Cannot read properties of null \(reading '(useState|useEffect|useMemo|useCallback|useRef|useContext)'\)/i.test(msg) ||
    /Invalid hook call/i.test(msg) ||
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /Loading chunk \d+ failed/i.test(msg)
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
    if (isStaleModuleError(error)) {
      try {
        const last = Number(window.sessionStorage.getItem(AUTO_RELOAD_KEY) || '0');
        const now = Date.now();
        if (!Number.isFinite(last) || now - last > 15_000) {
          window.sessionStorage.setItem(AUTO_RELOAD_KEY, String(now));
          window.location.reload();
        }
      } catch {
        // Ignore storage errors in restricted iframes
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 px-canvas-bg text-[#2B1D13] dark:text-[#FFFBF0]">
          <div className="px-card max-w-lg w-full p-6 space-y-3">
            <h2 className="font-pixel text-lg font-bold">
              Terjadi Gangguan Sistem
            </h2>
            <p className="text-sm text-[#5A4331] dark:text-[#D2C7E2] break-words leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-btn-primary px-4 py-2 font-pixel text-xs font-bold whitespace-nowrap min-h-[42px]"
            >
              Muat Ulang Tampilan
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
