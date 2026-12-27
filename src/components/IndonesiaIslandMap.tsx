import { useMemo, useState } from 'react';
import { MapPin, Minus, Plus, RotateCcw } from 'lucide-react';
import { getProvinceById, PROVINCES } from '../data/provinces';
import {
  INDONESIA_MAP_HEIGHT,
  INDONESIA_MAP_WIDTH,
  INDONESIA_PROVINCE_PATHS,
} from '../lib/indonesiaGeo';

export type IslandFilterId =
  | 'Semua'
  | 'Sumatra'
  | 'Jawa'
  | 'Kalimantan'
  | 'Sulawesi'
  | 'BaliNusa'
  | 'Maluku'
  | 'Papua';

export function provinceMatchesIsland(region: string, filter: IslandFilterId): boolean {
  if (filter === 'Semua') return true;
  if (filter === 'BaliNusa') {
    return region === 'Bali' || region === 'Nusa Tenggara Barat' || region === 'Nusa Tenggara Timur';
  }
  return region === filter;
}

export function getIslandForRegion(region: string): IslandFilterId {
  if (region === 'Bali' || region === 'Nusa Tenggara Barat' || region === 'Nusa Tenggara Timur') {
    return 'BaliNusa';
  }
  if (region === 'Sumatra') return 'Sumatra';
  if (region === 'Jawa') return 'Jawa';
  if (region === 'Kalimantan') return 'Kalimantan';
  if (region === 'Sulawesi') return 'Sulawesi';
  if (region === 'Maluku') return 'Maluku';
  if (region === 'Papua') return 'Papua';
  return 'Semua';
}

const ISLAND_META: {
  id: Exclude<IslandFilterId, 'Semua'>;
  label: string;
  color: string;
}[] = [
  { id: 'Sumatra', label: 'Sumatra', color: '#6E9C62' },
  { id: 'Jawa', label: 'Jawa', color: '#D49A42' },
  { id: 'Kalimantan', label: 'Kalimantan', color: '#5A8D63' },
  { id: 'Sulawesi', label: 'Sulawesi', color: '#4E8F8D' },
  { id: 'BaliNusa', label: 'Bali & Nusa', color: '#C27E52' },
  { id: 'Maluku', label: 'Maluku', color: '#7D71A3' },
  { id: 'Papua', label: 'Papua', color: '#559472' },
];

const ISLAND_COLOR_MAP = new Map<IslandFilterId, string>(
  ISLAND_META.map((item) => [item.id, item.color]),
);

interface IndonesiaIslandMapProps {
  selectedIsland: IslandFilterId;
  selectedProvinceId: number;
  onSelectIsland: (island: IslandFilterId) => void;
  onSelectProvince: (provinceId: number) => void;
}

export function IndonesiaIslandMap({
  selectedIsland,
  selectedProvinceId,
  onSelectIsland,
  onSelectProvince,
}: IndonesiaIslandMapProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number>(1);

  const selectedProvincePath = useMemo(
    () => INDONESIA_PROVINCE_PATHS.find((item) => item.provinceId === selectedProvinceId) ?? null,
    [selectedProvinceId],
  );

  const hoveredInfo = useMemo(() => {
    if (!hoveredId) return null;
    const p = getProvinceById(hoveredId);
    return { name: p.name, region: p.region, language: p.language };
  }, [hoveredId]);

  const countFor = (id: IslandFilterId) =>
    PROVINCES.filter((p) => provinceMatchesIsland(p.region, id)).length;

  return (
    <div className="space-y-2.5">
      <div className="relative rounded-lg border-2 border-[#4A3728] dark:border-[#6A5C7E] overflow-hidden bg-[#CFE6F3] dark:bg-[#192838] shadow-inner">
        {/* Compact map toolbar */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#FFF8E7]/95 dark:bg-[#2B2536]/95 border-b border-[#4A3728]/30 dark:border-[#6A5C7E]/50">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#3B2A1E] dark:text-[#F7F1E3] min-w-0 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#C43E2F] shrink-0" />
            <span className="truncate">Klik provinsi langsung di peta</span>
          </div>

          <div className="inline-flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
              aria-label="Perkecil Peta"
              className="px-btn p-1.5 bg-[#FFFDF7] dark:bg-[#1D1924] min-h-[30px] min-w-[30px] flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))))}
              aria-label="Perbesar Peta"
              className="px-btn p-1.5 bg-[#FFFDF7] dark:bg-[#1D1924] min-h-[30px] min-w-[30px] flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset Zoom"
              className="px-btn p-1.5 bg-[#FFFDF7] dark:bg-[#1D1924] min-h-[30px] min-w-[30px] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Hover Tooltip */}
        {hoveredInfo && (
          <div className="pointer-events-none absolute top-12 left-2.5 z-10 bg-[#FFFDF7]/95 dark:bg-[#272133]/95 border-2 border-[#3E2C1E] dark:border-[#8B7BA3] px-2.5 py-1 rounded text-xs font-bold text-[#1C130C] dark:text-[#F7F1E3] shadow">
            {hoveredInfo.name} · {hoveredInfo.language}
          </div>
        )}

        {/* Projected Indonesia Vector SVG */}
        <div className="overflow-auto overscroll-contain max-h-[290px] sm:max-h-[310px] bg-[#CFE6F3] dark:bg-[#192838]">
          <svg
            viewBox={`0 0 ${INDONESIA_MAP_WIDTH} ${INDONESIA_MAP_HEIGHT}`}
            className="h-auto block select-none"
            style={{
              width: zoom > 1 ? `${Math.round(zoom * 100)}%` : '100%',
              maxWidth: 'none',
            }}
            role="img"
            aria-label="Peta Indonesia"
          >
            {/* Subtle ocean coordinate grid */}
            <g stroke="#255D88" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="4 6">
              <line x1="0" y1="195" x2={INDONESIA_MAP_WIDTH} y2="195" />
              <line x1="240" y1="0" x2="240" y2={INDONESIA_MAP_HEIGHT} />
              <line x1="480" y1="0" x2="480" y2={INDONESIA_MAP_HEIGHT} />
              <line x1="720" y1="0" x2="720" y2={INDONESIA_MAP_HEIGHT} />
            </g>

            {INDONESIA_PROVINCE_PATHS.map((item) => {
              const isSelected = item.provinceId === selectedProvinceId;
              const isHovered = item.provinceId === hoveredId;
              const inFilter = provinceMatchesIsland(item.region, selectedIsland);
              const islandId = getIslandForRegion(item.region);
              const baseColor = ISLAND_COLOR_MAP.get(islandId) ?? '#7EA86E';

              const fill = isSelected ? '#C43E2F' : baseColor;
              const fillOpacity = isSelected ? 1 : isHovered ? 0.96 : inFilter ? 0.86 : 0.28;
              const stroke = isSelected ? '#FFF8E7' : isHovered ? '#FFF8E7' : '#2D2118';
              const strokeWidth = isSelected ? 2.4 : isHovered ? 1.8 : 0.8;

              return (
                <path
                  key={item.kode}
                  d={item.d}
                  fill={fill}
                  fillOpacity={fillOpacity}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                  role="button"
                  tabIndex={0}
                  aria-label={`Pilih provinsi ${item.nama}`}
                  className="cursor-pointer outline-none focus:stroke-[#FFD06B]"
                  onMouseEnter={() => setHoveredId(item.provinceId)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === item.provinceId ? null : prev))}
                  onClick={() => onSelectProvince(item.provinceId)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProvince(item.provinceId);
                    }
                  }}
                >
                  <title>{item.nama}</title>
                </path>
              );
            })}

            {/* Selected Province Pin */}
            {selectedProvincePath && (
              <g
                pointerEvents="none"
                transform={`translate(${selectedProvincePath.centroid[0]}, ${selectedProvincePath.centroid[1]})`}
              >
                <circle r="7" fill="#FFD06B" fillOpacity="0.45" />
                <circle r="4.2" fill="#FFD06B" stroke="#1C130C" strokeWidth="1.5" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Island filter buttons */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => onSelectIsland('Semua')}
          className={`px-btn px-2.5 py-1.5 text-[11px] font-bold min-h-[34px] whitespace-nowrap cursor-pointer ${
            selectedIsland === 'Semua'
              ? 'bg-[#C43E2F] text-white'
              : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#574537] dark:text-[#E2D8C8]'
          }`}
        >
          Semua
        </button>
        {ISLAND_META.map((isl) => {
          const active = selectedIsland === isl.id;
          return (
            <button
              key={isl.id}
              type="button"
              onClick={() => onSelectIsland(isl.id)}
              title={`${isl.label} (${countFor(isl.id)} provinsi)`}
              className={`px-btn px-2.5 py-1.5 text-[11px] font-bold min-h-[34px] whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                active
                  ? 'bg-[#C43E2F] text-white'
                  : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#574537] dark:text-[#E2D8C8]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-sm border border-[#2D2118]/60 shrink-0"
                style={{ backgroundColor: active ? '#FFD06B' : isl.color }}
                aria-hidden="true"
              />
              {isl.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
