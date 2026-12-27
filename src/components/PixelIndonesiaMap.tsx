import { useEffect, useMemo, useState } from 'react';
import { MapPin, Maximize2, Megaphone, Minimize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { getProvinceById, PROVINCES } from '../data/provinces';
import { getPartyColor, getProvinceRealInfo } from '../data/indonesiaLife';
import {
  campaignInProvince,
  ensureWorldMeta,
  getProvincePartySnapshot,
} from '../lib/gameEngine';
import {
  INDONESIA_MAP_HEIGHT as MAP_HEIGHT,
  INDONESIA_MAP_WIDTH as MAP_WIDTH,
  INDONESIA_PROVINCE_PATHS as COMPUTED_PATHS,
} from '../lib/indonesiaGeo';
import { GameState } from '../types/game';

function supportColor(val: number): string {
  if (val >= 65) return '#B83224';
  if (val >= 45) return '#2F7536';
  if (val >= 28) return '#D99B26';
  return '#C9BCA1';
}

function supportLabel(val: number): string {
  if (val >= 65) return 'Basis Utama';
  if (val >= 45) return 'Kuat';
  if (val >= 28) return 'Netral';
  return 'Lemah';
}

export function PixelIndonesiaMap({
  game,
  onUpdate,
  onSound,
}: {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin') => void;
}) {
  const meta = ensureWorldMeta(game);
  const [selectedId, setSelectedId] = useState<number>(game.provinceId);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [mapMode, setMapMode] = useState<'support' | 'party'>('support');
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  // Keep body scroll locked & Escape key working cleanly while fullscreen map is open
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFullscreen]);

  // Keep selectedId valid if game resets to another home province
  useEffect(() => {
    if (!PROVINCES.some((p) => p.id === selectedId)) {
      setSelectedId(game.provinceId);
    }
  }, [game.provinceId, selectedId]);

  const selectedProv = getProvinceById(selectedId);
  const selectedReal = getProvinceRealInfo(selectedId);
  const selectedSupport = meta.regionalSupport[String(selectedId)] ?? 15;

  // Memoize all 38 province snapshots so hover/click never recomputes 38 party tables per frame
  const provincePartyMap = useMemo(() => {
    const map = new Map<number, ReturnType<typeof getProvincePartySnapshot>>();
    for (const p of PROVINCES) {
      map.set(p.id, getProvincePartySnapshot(game, p.id));
    }
    return map;
  }, [game]);

  const selectedPartySnap =
    provincePartyMap.get(selectedId) ?? getProvincePartySnapshot(game, selectedId);

  const campaignedThisYear = useMemo(() => {
    if (meta.campaignProvincesYear !== game.year) return new Set<string>();
    return new Set(meta.campaignProvincesUsed ?? []);
  }, [meta.campaignProvincesUsed, meta.campaignProvincesYear, game.year]);
  const selectedCampaigned = campaignedThisYear.has(String(selectedId));

  const mapStats = useMemo(() => {
    let sum = 0;
    let strongCount = 0;
    let best = { id: PROVINCES[0].id, name: PROVINCES[0].name, val: -1 };
    let weakest = { id: PROVINCES[0].id, name: PROVINCES[0].name, val: 101 };
    for (const p of PROVINCES) {
      const val = meta.regionalSupport[String(p.id)] ?? 15;
      sum += val;
      if (val >= 45) strongCount += 1;
      if (val > best.val) best = { id: p.id, name: p.name, val };
      if (val < weakest.val) weakest = { id: p.id, name: p.name, val };
    }
    return {
      avg: Math.round(sum / PROVINCES.length),
      strongCount,
      best,
      weakest,
    };
  }, [meta.regionalSupport]);

  const sortedRivals = useMemo(
    () => [...meta.rivals].sort((a, b) => b.electability - a.electability),
    [meta.rivals],
  );
  const topRival = sortedRivals[selectedId % Math.max(1, sortedRivals.length)];

  const leadingPartyLegend = useMemo(() => {
    const counts = new Map<string, { shortName: string; count: number; color: string }>();
    for (const p of PROVINCES) {
      const snap = provincePartyMap.get(p.id);
      if (!snap) continue;
      const curr = counts.get(snap.topParty.id);
      if (curr) curr.count += 1;
      else {
        counts.set(snap.topParty.id, {
          shortName: snap.topParty.shortName,
          count: 1,
          color: getPartyColor(snap.topParty.id),
        });
      }
    }
    return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 8);
  }, [provincePartyMap]);

  const hoveredInfo = useMemo(() => {
    if (!hoveredId) return null;
    const p = getProvinceById(hoveredId);
    const val = meta.regionalSupport[String(hoveredId)] ?? 15;
    const snap = provincePartyMap.get(hoveredId);
    if (!snap) return null;
    return { name: p.name, val, party: snap.topParty.shortName, share: snap.topSharePct };
  }, [hoveredId, provincePartyMap, meta.regionalSupport]);

  const selectedPath = useMemo(
    () => COMPUTED_PATHS.find((x) => x.provinceId === selectedId),
    [selectedId],
  );
  const homePath = useMemo(
    () => COMPUTED_PATHS.find((x) => x.provinceId === game.provinceId),
    [game.provinceId],
  );

  const clampedTopPct = Math.max(0, Math.min(100, selectedPartySnap.topSharePct));
  const maxRunnerUp = Math.max(0, 100 - clampedTopPct);
  const runnerUpEstPct = Math.max(
    0,
    Math.min(maxRunnerUp, Math.max(8, clampedTopPct - 5)),
  );
  const othersPct = Math.max(0, 100 - clampedTopPct - runnerUpEstPct);

  const mapViewport = (
    <div
      className={`overflow-auto overscroll-contain bg-[#C5E0F0] dark:bg-[#162738] ${
        isFullscreen ? 'flex-1 min-h-0 flex items-center' : 'max-h-[340px]'
      }`}
    >
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="h-auto block select-none shrink-0"
        style={{
          width: zoom > 1 ? `${Math.round(zoom * 100)}%` : '100%',
          maxWidth: 'none',
        }}
        role="img"
        aria-label="Peta Vektor Indonesia 38 Provinsi"
      >
        {/* Subtle atlas graticule */}
        <g stroke="#1E4E79" strokeOpacity="0.12" strokeWidth="0.9" strokeDasharray="3 7">
          <line x1="0" y1="130" x2={MAP_WIDTH} y2="130" />
          <line x1="0" y1="195" x2={MAP_WIDTH} y2="195" />
          <line x1="0" y1="260" x2={MAP_WIDTH} y2="260" />
          <line x1="200" y1="0" x2="200" y2={MAP_HEIGHT} />
          <line x1="400" y1="0" x2="400" y2={MAP_HEIGHT} />
          <line x1="600" y1="0" x2="600" y2={MAP_HEIGHT} />
          <line x1="800" y1="0" x2="800" y2={MAP_HEIGHT} />
        </g>

        {/* 38 Provinces (no per-path opacity transition or SVG transform to avoid mobile GPU tearing) */}
        {COMPUTED_PATHS.map((item) => {
          const isSelected = item.provinceId === selectedId;
          const isHome = item.provinceId === game.provinceId;
          const val = meta.regionalSupport[String(item.provinceId)] ?? 15;
          const pSnap = provincePartyMap.get(item.provinceId);
          const fill =
            mapMode === 'support'
              ? supportColor(val)
              : pSnap
                ? getPartyColor(pSnap.topParty.id)
                : '#C9BCA1';

          return (
            <path
              key={item.kode}
              d={item.d}
              fill={fill}
              fillOpacity={isSelected ? 1 : hoveredId === item.provinceId ? 0.94 : 0.88}
              stroke={isSelected ? '#FFFFFF' : isHome ? '#FFD06B' : '#2C1F14'}
              strokeWidth={isSelected ? 2.6 : isHome ? 1.8 : 0.7}
              strokeLinejoin="round"
              className="cursor-pointer outline-none"
              onMouseEnter={() => setHoveredId(item.provinceId)}
              onMouseLeave={() => setHoveredId((prev) => (prev === item.provinceId ? null : prev))}
              onClick={() => {
                setSelectedId(item.provinceId);
                setNotice(null);
                onSound?.('click');
              }}
            >
              <title>
                {item.nama}: {val}%
                {pSnap ? ` | Partai kuat: ${pSnap.topParty.shortName} (${pSnap.topSharePct}%)` : ''}
              </title>
            </path>
          );
        })}

        {/* Selected Province Ring */}
        {selectedPath && selectedId !== game.provinceId && (
          <g
            pointerEvents="none"
            transform={`translate(${selectedPath.centroid[0]}, ${selectedPath.centroid[1]})`}
          >
            <circle r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.95" />
            <circle r="3" fill="#B83224" stroke="#FFFFFF" strokeWidth="1" />
          </g>
        )}

        {/* Home Province Marker */}
        {homePath && (
          <g
            pointerEvents="none"
            transform={`translate(${homePath.centroid[0]}, ${homePath.centroid[1]})`}
          >
            <circle r="8" fill="#FFD06B" fillOpacity="0.3" />
            <circle r="4.8" fill="#FFD06B" stroke="#1C130C" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );

  const legendStrip = (
    <div className="border-t border-[#3E2C1E]/15 dark:border-white/10 bg-[#FFFDF7] dark:bg-[#231D2E] px-3 py-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-[#3E2C1E] dark:text-[#E3DAF0] shrink-0">
      {mapMode === 'support' ? (
        <>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2 rounded-[2px] inline-block" style={{ backgroundColor: '#C9BCA1' }} />
            &lt;28%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2 rounded-[2px] inline-block" style={{ backgroundColor: '#D99B26' }} />
            28–44%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2 rounded-[2px] inline-block" style={{ backgroundColor: '#2F7536' }} />
            45–64%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2 rounded-[2px] inline-block" style={{ backgroundColor: '#B83224' }} />
            65%+
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full inline-block bg-[#FFD06B] border border-[#1C130C]" />
            Asal
          </span>
        </>
      ) : (
        leadingPartyLegend.map((lp) => (
          <span key={lp.shortName} className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2 rounded-[2px] inline-block" style={{ backgroundColor: lp.color }} />
            <span>
              {lp.shortName} <strong className="px-num">({lp.count})</strong>
            </span>
          </span>
        ))
      )}
    </div>
  );

  const controlsAndDetails = (
    <div className="p-3.5 sm:p-4 space-y-3 bg-[#FFFDF7] dark:bg-[#272133] shrink-0">
      {/* Single-row Mode Toggle & Zoom / Fullscreen */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
        <div
          className="inline-flex p-0.5 rounded-lg bg-[#EFE2C5] dark:bg-[#1E1929] border border-[#3E2C1E]/20 dark:border-[#6A5C7E]/40"
          role="tablist"
          aria-label="Mode tampilan peta"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mapMode === 'support'}
            onClick={() => {
              setMapMode('support');
              onSound?.('click');
            }}
            className={`px-2.5 py-1.5 text-[11px] font-bold rounded-md min-h-[34px] whitespace-nowrap cursor-pointer transition-colors ${
              mapMode === 'support'
                ? 'bg-[#B83224] text-white'
                : 'text-[#4A3525] dark:text-[#E3DAF0]'
            }`}
          >
            Dukungan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mapMode === 'party'}
            onClick={() => {
              setMapMode('party');
              onSound?.('click');
            }}
            className={`px-2.5 py-1.5 text-[11px] font-bold rounded-md min-h-[34px] whitespace-nowrap cursor-pointer transition-colors ${
              mapMode === 'party'
                ? 'bg-[#B83224] text-white'
                : 'text-[#4A3525] dark:text-[#E3DAF0]'
            }`}
          >
            Partai
          </button>
        </div>

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
            aria-label="Perkecil Peta"
            className="px-btn p-1.5 bg-[#FFFDF7] dark:bg-[#2B2536] min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))))}
            aria-label="Perbesar Peta"
            className="px-btn p-1.5 bg-[#FFFDF7] dark:bg-[#2B2536] min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset Zoom"
              className="px-btn p-1.5 bg-[#FFFDF7] dark:bg-[#2B2536] min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsFullscreen((v) => !v);
              onSound?.('click');
            }}
            aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            className="px-btn p-1.5 bg-[#FFFDF7] dark:bg-[#2B2536] min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Selected Province Summary */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-tight flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
              <span className="truncate">{selectedProv.name}</span>
              {selectedId === game.provinceId && (
                <span className="text-[10.5px] font-bold text-[#9E6B15] dark:text-[#FFD06B] shrink-0">
                  · Asal
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 px-num">
              {selectedReal.capital} · {selectedReal.dptJuta} jt pemilih · Ambang {selectedReal.pilkadaThresholdPct}% · UMP Rp {selectedReal.umpJutaPerTahun} jt
            </div>
          </div>

          <button
            type="button"
            disabled={game.age < 18 || selectedCampaigned}
            onClick={() => {
              const res = campaignInProvince(game, selectedId);
              if (res.error) {
                setNotice({ text: res.error, isError: true });
                onSound?.('warn');
              } else {
                onUpdate(res.state, `Kampanye di ${selectedProv.name}: basis suara +${res.gain}%!`);
                setNotice({
                  text: `Kampanye berhasil (+${res.gain}% dukungan).`,
                });
                onSound?.('good');
              }
            }}
            className="px-btn-primary px-3 py-2 text-[11.5px] font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer disabled:opacity-50"
          >
            <Megaphone className="w-3.5 h-3.5 shrink-0" />
            <span>{selectedCampaigned ? 'Sudah Kampanye' : 'Kampanye · 25 jt'}</span>
          </button>
        </div>

        {/* Support & Party bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#4A3525] dark:text-[#E3DAF0] font-semibold">
                Dukungan · {supportLabel(selectedSupport)}
              </span>
              <span className="px-num font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                {selectedSupport}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EFE2C5] dark:bg-[#17121F] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.max(2, selectedSupport))}%`,
                  backgroundColor: supportColor(selectedSupport),
                }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
              <span className="truncate">
                <strong className="text-[#1C130C] dark:text-white">{selectedPartySnap.topParty.shortName}</strong>{' '}
                <span className="px-num">{clampedTopPct}%</span>
                {' · '}
                {selectedPartySnap.runnerUp.shortName} ~<span className="px-num">{runnerUpEstPct}%</span>
              </span>
              {othersPct > 0 && <span className="px-num shrink-0">Lain {othersPct}%</span>}
            </div>
            <div className="h-2 rounded-full overflow-hidden flex bg-[#E6DAC0] dark:bg-[#17121F]">
              <div
                style={{
                  width: `${clampedTopPct}%`,
                  backgroundColor: getPartyColor(selectedPartySnap.topParty.id),
                }}
              />
              <div
                style={{
                  width: `${runnerUpEstPct}%`,
                  backgroundColor: getPartyColor(selectedPartySnap.runnerUp.id),
                }}
                className="opacity-75"
              />
            </div>
          </div>
        </div>

        {notice && (
          <div
            className={`text-xs font-bold rounded-lg px-3 py-2 border ${
              notice.isError
                ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/60 text-[#8F2418] dark:text-[#FF9E8E]'
                : 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52]/60 text-[#1E5623] dark:text-[#8BE092]'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {/* 3. Simple National Stats & Quick-Jump Links */}
      <div className="pt-2.5 border-t border-[#3E2C1E]/12 dark:border-white/10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
        <span className="px-num">
          Nasional <strong className="text-[#1C130C] dark:text-white">{mapStats.avg}%</strong>
          {' · '}Kuat <strong className="text-[#2F7536] dark:text-[#7CE085]">{mapStats.strongCount}/38</strong>
          {topRival ? ` · Rival: ${topRival.name}` : ''}
        </span>
        <span className="inline-flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedId(mapStats.best.id);
              setNotice(null);
              onSound?.('click');
            }}
            className="font-bold text-[#B83224] dark:text-[#FFD06B] underline-offset-2 hover:underline cursor-pointer"
          >
            Terkuat ({mapStats.best.val}%)
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedId(mapStats.weakest.id);
              setNotice(null);
              onSound?.('click');
            }}
            className="font-bold text-[#4A3525] dark:text-[#E3DAF0] underline-offset-2 hover:underline cursor-pointer"
          >
            Terlemah ({mapStats.weakest.val}%)
          </button>
        </span>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Peta Indonesia Layar Penuh"
        className="fixed inset-0 z-[70] bg-[#FFFDF7] dark:bg-[#1A1622] flex flex-col overflow-hidden"
      >
        <div className="relative flex-1 min-h-0 flex flex-col bg-[#C5E0F0] dark:bg-[#162738]">
          {hoveredInfo && (
            <div className="pointer-events-none absolute top-2 left-2 z-10 bg-[#FFFDF7] dark:bg-[#272133] border border-[#3E2C1E]/45 dark:border-[#8B7BA3] px-2.5 py-1 rounded-md text-[11px] font-bold shadow-sm text-[#1C130C] dark:text-white">
              <span>{hoveredInfo.name}</span>
              <span className="text-[#6C5440] dark:text-[#CFC3E0] mx-1">·</span>
              <span className="px-num">
                {mapMode === 'support'
                  ? `${hoveredInfo.val}%`
                  : `${hoveredInfo.party} ${hoveredInfo.share}%`}
              </span>
            </div>
          )}
          {mapViewport}
          {legendStrip}
        </div>
        {controlsAndDetails}
      </div>
    );
  }

  return (
    <div className="px-card overflow-hidden">
      <div className="relative bg-[#C5E0F0] dark:bg-[#162738]">
        {hoveredInfo && (
          <div className="pointer-events-none absolute top-2 left-2 z-10 bg-[#FFFDF7] dark:bg-[#272133] border border-[#3E2C1E]/45 dark:border-[#8B7BA3] px-2.5 py-1 rounded-md text-[11px] font-bold shadow-sm text-[#1C130C] dark:text-white">
            <span>{hoveredInfo.name}</span>
            <span className="text-[#6C5440] dark:text-[#CFC3E0] mx-1">·</span>
            <span className="px-num">
              {mapMode === 'support'
                ? `${hoveredInfo.val}%`
                : `${hoveredInfo.party} ${hoveredInfo.share}%`}
            </span>
          </div>
        )}
        {mapViewport}
        {legendStrip}
      </div>
      {controlsAndDetails}
    </div>
  );
}
