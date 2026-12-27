export function formatRp(millions: number): string {
  const abs = Math.abs(millions);
  const sign = millions < 0 ? '-' : '';
  if (abs >= 1000) {
    const bio = abs / 1000;
    return `${sign}Rp ${bio.toLocaleString('id-ID', { maximumFractionDigits: 2 })} miliar`;
  }
  return `${sign}Rp ${Math.round(abs).toLocaleString('id-ID')} juta`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getDayKey(now = new Date()): string {
  const date = new Date(now.getTime() + 7 * 3600_000); // hari berganti 00.00 WIB
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(now = new Date()): string {
  const date = new Date(now.getTime() + 7 * 3600_000);
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function sanitizeId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120) || 'item';
}
