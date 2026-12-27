import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import indonesiaTopo from '@nusawilayah/geo-data/dist/provinsi.topo.json';
import { getProvinceById } from '../data/provinces';
import { KEMENDAGRI_TO_PROVINCE_ID } from '../data/indonesiaLife';

interface ProvFeatureProps {
  kode: string;
  nama: string;
  id: string;
}

export const INDONESIA_MAP_WIDTH = 960;
export const INDONESIA_MAP_HEIGHT = 390;

export interface ComputedProvincePath {
  provinceId: number;
  kode: string;
  nama: string;
  region: string;
  d: string;
  centroid: [number, number];
}

function fmtCoord(n: number): string {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/** Reduce dense coastline vertices (< tol px apart) so mobile WebView GPUs stay smooth and tear-free. */
function simplifySvgPath(raw: string, tol = 1.35): string {
  const tolSq = tol * tol;
  const out: string[] = [];
  const re = /([MLZmlz])([^MLZmlz]*)/g;
  let match: RegExpExecArray | null;
  let lastX = NaN;
  let lastY = NaN;
  let ringHasLine = false;

  while ((match = re.exec(raw)) !== null) {
    const cmd = match[1];
    if (cmd === 'Z' || cmd === 'z') {
      if (ringHasLine) {
        out.push('Z');
      }
      lastX = NaN;
      lastY = NaN;
      ringHasLine = false;
      continue;
    }
    const nums = match[2].trim().match(/-?\d*\.?\d+/g);
    if (!nums || nums.length < 2) continue;
    const x = parseFloat(nums[0]);
    const y = parseFloat(nums[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

    if (cmd === 'M' || cmd === 'm') {
      out.push(`M${fmtCoord(x)},${fmtCoord(y)}`);
      lastX = x;
      lastY = y;
      ringHasLine = false;
    } else {
      const dx = x - lastX;
      const dy = y - lastY;
      if (Number.isNaN(lastX) || dx * dx + dy * dy >= tolSq) {
        out.push(`L${fmtCoord(x)},${fmtCoord(y)}`);
        lastX = x;
        lastY = y;
        ringHasLine = true;
      }
    }
  }
  return out.join('');
}

// Compute real projected 38-province vector paths once and share across all maps
export const INDONESIA_PROVINCE_PATHS: ComputedProvincePath[] = (() => {
  const topo = indonesiaTopo as unknown as Topology<{
    wilayah: GeometryCollection<ProvFeatureProps>;
  }>;
  const fc = feature(topo, topo.objects.wilayah) as FeatureCollection<Geometry, ProvFeatureProps>;
  const projection = geoMercator().fitExtent(
    [
      [14, 14],
      [INDONESIA_MAP_WIDTH - 14, INDONESIA_MAP_HEIGHT - 14],
    ],
    fc,
  );
  const pathGen = geoPath(projection).digits(1);

  return fc.features
    .map((f) => {
      const kode = String(f.properties?.kode ?? '');
      const provinceId = KEMENDAGRI_TO_PROVINCE_ID[kode];
      if (!provinceId) return null;
      const prov = getProvinceById(provinceId);
      const d = simplifySvgPath(pathGen(f) ?? '', 1.35);
      const centroid = pathGen.centroid(f);
      return {
        provinceId,
        kode,
        nama: prov.name,
        region: prov.region,
        d,
        centroid: [
          Number.isFinite(centroid[0]) ? Math.round(centroid[0] * 10) / 10 : 0,
          Number.isFinite(centroid[1]) ? Math.round(centroid[1] * 10) / 10 : 0,
        ] as [number, number],
      };
    })
    .filter((item): item is ComputedProvincePath => item !== null && item.d.length > 0);
})();
