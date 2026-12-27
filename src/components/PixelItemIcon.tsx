import React from 'react';
import {
  Activity,
  Award,
  BadgeDollarSign,
  Banknote,
  Blocks,
  BookHeart,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  Building2,
  Coins,
  Crown,
  Dumbbell,
  Flag,
  Flame,
  Gavel,
  Globe,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Megaphone,
  MessageCircle,
  Mic,
  Monitor,
  Music,
  Newspaper,
  NotebookPen,
  Palette,
  PiggyBank,
  Scale,
  Shield,
  Sparkles,
  Stethoscope,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { ActivityCategory, BureaucracyTrackId, BusinessTier, WorkPathId } from '../types/game';

interface PixelBadgeProps {
  bg?: string;
  size?: number;
  children: React.ReactNode;
  className?: string;
}

export function PixelIconBox({ bg = '#EFE2C5', size = 36, children, className = '' }: PixelBadgeProps) {
  return (
    <span
      style={{ width: size, height: size, backgroundColor: bg }}
      className={`inline-flex items-center justify-center border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded shadow-[1px_1px_0px_#4A3728] dark:shadow-[1px_1px_0px_#110E17] shrink-0 ${className}`}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

/** 16x16 crisp pixel-art sprites for all 9 properties/lands/vehicles */
export function PropertyPixelIcon({ catalogId, size = 36 }: { catalogId: string; size?: number }) {
  const s = Math.max(18, size - 10);
  switch (catalogId) {
    case 'kontrakan':
      return (
        <PixelIconBox bg="#FDE6B8" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="2" y="5" width="12" height="2" fill="#C43E2F" />
            <rect x="3" y="3" width="10" height="2" fill="#A83225" />
            <rect x="2" y="7" width="12" height="7" fill="#FFFBF0" />
            <rect x="2" y="7" width="12" height="1" fill="#D4C29A" />
            <rect x="4" y="10" width="2" height="4" fill="#6F4E37" />
            <rect x="10" y="10" width="2" height="4" fill="#6F4E37" />
            <rect x="7" y="9" width="2" height="2" fill="#4A89B8" />
            <rect x="1" y="14" width="14" height="1" fill="#4A3728" />
          </svg>
        </PixelIconBox>
      );
    case 'rumah_sederhana':
      return (
        <PixelIconBox bg="#E6F4E8" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="7" y="2" width="2" height="1" fill="#C43E2F" />
            <rect x="5" y="3" width="6" height="1" fill="#C43E2F" />
            <rect x="3" y="4" width="10" height="2" fill="#D94F3D" />
            <rect x="2" y="6" width="12" height="1" fill="#A83225" />
            <rect x="3" y="7" width="10" height="7" fill="#FFF6DE" />
            <rect x="6" y="10" width="3" height="4" fill="#8B5A2B" />
            <rect x="10" y="9" width="2" height="2" fill="#4A89B8" />
            <rect x="4" y="9" width="1" height="2" fill="#4A89B8" />
            <rect x="1" y="14" width="14" height="1" fill="#4B9A52" />
          </svg>
        </PixelIconBox>
      );
    case 'rumah_menengah':
      return (
        <PixelIconBox bg="#DFECF7" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="3" y="2" width="10" height="2" fill="#2E5A88" />
            <rect x="2" y="4" width="12" height="2" fill="#3C6E9F" />
            <rect x="2" y="6" width="12" height="8" fill="#FFFBF0" />
            <rect x="4" y="7" width="2" height="2" fill="#65A7D8" />
            <rect x="7" y="7" width="2" height="2" fill="#65A7D8" />
            <rect x="10" y="7" width="2" height="2" fill="#65A7D8" />
            <rect x="2" y="9" width="12" height="1" fill="#D6C7AE" />
            <rect x="6" y="10" width="4" height="4" fill="#6F4E37" />
            <rect x="3" y="11" width="2" height="2" fill="#65A7D8" />
            <rect x="11" y="11" width="2" height="2" fill="#65A7D8" />
            <rect x="1" y="14" width="14" height="1" fill="#4B9A52" />
          </svg>
        </PixelIconBox>
      );
    case 'rumah_besar':
      return (
        <PixelIconBox bg="#FBE7B5" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="6" y="1" width="4" height="1" fill="#E5A93B" />
            <rect x="4" y="2" width="8" height="2" fill="#B8332A" />
            <rect x="1" y="4" width="14" height="2" fill="#C43E2F" />
            <rect x="2" y="6" width="12" height="8" fill="#FFFBF0" />
            <rect x="3" y="7" width="1" height="6" fill="#E5C896" />
            <rect x="12" y="7" width="1" height="6" fill="#E5C896" />
            <rect x="5" y="7" width="2" height="2" fill="#4A89B8" />
            <rect x="9" y="7" width="2" height="2" fill="#4A89B8" />
            <rect x="6" y="10" width="4" height="4" fill="#E5A93B" />
            <rect x="7" y="10" width="2" height="4" fill="#8B5A2B" />
            <rect x="1" y="14" width="14" height="1" fill="#4A3728" />
          </svg>
        </PixelIconBox>
      );
    case 'sawah':
      return (
        <PixelIconBox bg="#DCF2DC" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="1" y="2" width="14" height="5" fill="#9ED1F0" />
            <rect x="10" y="3" width="3" height="3" fill="#F0B94E" />
            <rect x="2" y="7" width="12" height="2" fill="#77B855" />
            <rect x="1" y="9" width="14" height="3" fill="#5CA349" />
            <rect x="1" y="12" width="14" height="3" fill="#448536" />
            <rect x="3" y="8" width="1" height="5" fill="#E5C85C" />
            <rect x="6" y="8" width="1" height="5" fill="#E5C85C" />
            <rect x="9" y="8" width="1" height="5" fill="#E5C85C" />
            <rect x="12" y="8" width="1" height="5" fill="#E5C85C" />
          </svg>
        </PixelIconBox>
      );
    case 'lahan_kebun':
      return (
        <PixelIconBox bg="#D8EEDB" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="3" y="4" width="4" height="4" fill="#4B9A52" />
            <rect x="2" y="5" width="6" height="2" fill="#3C7D42" />
            <rect x="9" y="3" width="4" height="4" fill="#4B9A52" />
            <rect x="8" y="4" width="6" height="2" fill="#3C7D42" />
            <rect x="4" y="8" width="2" height="4" fill="#6F4E37" />
            <rect x="10" y="7" width="2" height="5" fill="#6F4E37" />
            <rect x="1" y="11" width="14" height="4" fill="#785233" />
            <rect x="1" y="11" width="14" height="1" fill="#5FB867" />
            <rect x="5" y="5" width="1" height="1" fill="#E5A93B" />
            <rect x="11" y="4" width="1" height="1" fill="#C43E2F" />
          </svg>
        </PixelIconBox>
      );
    case 'motor':
      return (
        <PixelIconBox bg="#FCE4DF" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="10" y="4" width="2" height="2" fill="#4A3728" />
            <rect x="9" y="6" width="3" height="2" fill="#C43E2F" />
            <rect x="5" y="7" width="5" height="2" fill="#C43E2F" />
            <rect x="4" y="6" width="3" height="1" fill="#3B2A1E" />
            <rect x="3" y="9" width="3" height="3" fill="#2B2536" />
            <rect x="4" y="10" width="1" height="1" fill="#E5E7EB" />
            <rect x="10" y="9" width="3" height="3" fill="#2B2536" />
            <rect x="11" y="10" width="1" height="1" fill="#E5E7EB" />
            <rect x="6" y="9" width="4" height="1" fill="#705845" />
            <rect x="12" y="6" width="1" height="1" fill="#F0B94E" />
          </svg>
        </PixelIconBox>
      );
    case 'mobil_keluarga':
      return (
        <PixelIconBox bg="#DCECF9" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="4" y="4" width="8" height="3" fill="#4A89B8" />
            <rect x="5" y="5" width="3" height="2" fill="#BCE0FA" />
            <rect x="9" y="5" width="2" height="2" fill="#BCE0FA" />
            <rect x="2" y="7" width="12" height="4" fill="#356C99" />
            <rect x="1" y="9" width="2" height="2" fill="#2E5A88" />
            <rect x="13" y="9" width="2" height="2" fill="#2E5A88" />
            <rect x="3" y="10" width="3" height="3" fill="#1D1924" />
            <rect x="4" y="11" width="1" height="1" fill="#E5E7EB" />
            <rect x="10" y="10" width="3" height="3" fill="#1D1924" />
            <rect x="11" y="11" width="1" height="1" fill="#E5E7EB" />
            <rect x="13" y="8" width="1" height="1" fill="#F0B94E" />
          </svg>
        </PixelIconBox>
      );
    case 'mobil_mewah':
      return (
        <PixelIconBox bg="#FBE7B5" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="5" y="5" width="6" height="2" fill="#2B2536" />
            <rect x="6" y="5" width="4" height="2" fill="#F0B94E" />
            <rect x="2" y="7" width="12" height="3" fill="#1D1924" />
            <rect x="1" y="8" width="14" height="2" fill="#362E44" />
            <rect x="2" y="8" width="12" height="1" fill="#E5A93B" />
            <rect x="3" y="10" width="3" height="3" fill="#110E17" />
            <rect x="4" y="11" width="1" height="1" fill="#F0B94E" />
            <rect x="10" y="10" width="3" height="3" fill="#110E17" />
            <rect x="11" y="11" width="1" height="1" fill="#F0B94E" />
            <rect x="13" y="7" width="1" height="1" fill="#FFFBF0" />
            <rect x="2" y="2" width="1" height="1" fill="#E5A93B" />
            <rect x="13" y="3" width="1" height="1" fill="#E5A93B" />
          </svg>
        </PixelIconBox>
      );
    case 'rumah_subsidi':
      return (
        <PixelIconBox bg="#FCE4DF" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="4" y="4" width="8" height="2" fill="#E05A47" />
            <rect x="2" y="6" width="12" height="1" fill="#B83224" />
            <rect x="3" y="7" width="10" height="7" fill="#FFFDF7" />
            <rect x="6" y="10" width="2" height="4" fill="#8B5A2B" />
            <rect x="9" y="9" width="2" height="2" fill="#65A7D8" />
            <rect x="1" y="14" width="14" height="1" fill="#4B9A52" />
          </svg>
        </PixelIconBox>
      );
    case 'apartemen':
      return (
        <PixelIconBox bg="#DCECF9" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="4" y="1" width="8" height="13" fill="#4A89B8" />
            <rect x="3" y="2" width="10" height="1" fill="#2E5A88" />
            <rect x="5" y="4" width="2" height="1" fill="#FFF6DE" />
            <rect x="9" y="4" width="2" height="1" fill="#BCE0FA" />
            <rect x="5" y="6" width="2" height="1" fill="#BCE0FA" />
            <rect x="9" y="6" width="2" height="1" fill="#FFF6DE" />
            <rect x="5" y="8" width="2" height="1" fill="#FFF6DE" />
            <rect x="9" y="8" width="2" height="1" fill="#BCE0FA" />
            <rect x="7" y="11" width="2" height="3" fill="#2B2536" />
            <rect x="2" y="14" width="12" height="1" fill="#4A3728" />
          </svg>
        </PixelIconBox>
      );
    case 'vila_bali':
      return (
        <PixelIconBox bg="#DCF2DC" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="6" y="1" width="4" height="1" fill="#C43E2F" />
            <rect x="3" y="2" width="10" height="2" fill="#A83225" />
            <rect x="2" y="4" width="12" height="2" fill="#8B5A2B" />
            <rect x="3" y="6" width="10" height="5" fill="#FFF6DE" />
            <rect x="6" y="8" width="4" height="3" fill="#6F4E37" />
            <rect x="1" y="11" width="14" height="3" fill="#4A89B8" />
            <rect x="2" y="12" width="4" height="1" fill="#BCE0FA" />
            <rect x="10" y="12" width="3" height="1" fill="#BCE0FA" />
            <rect x="1" y="14" width="14" height="1" fill="#4B9A52" />
          </svg>
        </PixelIconBox>
      );
    case 'kios_pasar':
      return (
        <PixelIconBox bg="#FDE6B8" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="2" y="3" width="12" height="2" fill="#4B9A52" />
            <rect x="4" y="3" width="2" height="2" fill="#FFFBF0" />
            <rect x="8" y="3" width="2" height="2" fill="#FFFBF0" />
            <rect x="12" y="3" width="2" height="2" fill="#FFFBF0" />
            <rect x="3" y="5" width="10" height="8" fill="#FFF6DE" />
            <rect x="4" y="8" width="8" height="2" fill="#E5A93B" />
            <rect x="4" y="10" width="8" height="3" fill="#8B5A2B" />
            <rect x="1" y="13" width="14" height="2" fill="#4A3728" />
          </svg>
        </PixelIconBox>
      );
    case 'kos_kosan':
      return (
        <PixelIconBox bg="#EDE4F7" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="1" y="3" width="14" height="2" fill="#5B3E8C" />
            <rect x="2" y="5" width="12" height="9" fill="#FFFBF0" />
            <rect x="3" y="6" width="2" height="3" fill="#8B5A2B" />
            <rect x="7" y="6" width="2" height="3" fill="#8B5A2B" />
            <rect x="11" y="6" width="2" height="3" fill="#8B5A2B" />
            <rect x="2" y="9" width="12" height="1" fill="#D4C29A" />
            <rect x="3" y="11" width="2" height="3" fill="#6F4E37" />
            <rect x="7" y="11" width="2" height="3" fill="#6F4E37" />
            <rect x="11" y="11" width="2" height="3" fill="#6F4E37" />
            <rect x="1" y="14" width="14" height="1" fill="#4A3728" />
          </svg>
        </PixelIconBox>
      );
    case 'ruko':
      return (
        <PixelIconBox bg="#FBE7B5" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="2" y="2" width="12" height="2" fill="#C43E2F" />
            <rect x="2" y="4" width="12" height="10" fill="#FFFBF0" />
            <rect x="4" y="5" width="3" height="2" fill="#4A89B8" />
            <rect x="9" y="5" width="3" height="2" fill="#4A89B8" />
            <rect x="2" y="8" width="12" height="1" fill="#E5A93B" />
            <rect x="3" y="10" width="4" height="4" fill="#A8A29E" />
            <rect x="9" y="10" width="4" height="4" fill="#A8A29E" />
            <rect x="1" y="14" width="14" height="1" fill="#4A3728" />
          </svg>
        </PixelIconBox>
      );
    case 'tambak_ikan':
      return (
        <PixelIconBox bg="#DCECF9" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="1" y="4" width="14" height="10" fill="#785233" />
            <rect x="2" y="5" width="12" height="8" fill="#4A89B8" />
            <rect x="4" y="7" width="3" height="1" fill="#BCE0FA" />
            <rect x="8" y="9" width="3" height="2" fill="#F0B94E" />
            <rect x="11" y="9" width="1" height="2" fill="#E57A2E" />
            <rect x="4" y="10" width="2" height="1" fill="#FFF3B0" />
            <rect x="1" y="3" width="14" height="1" fill="#4B9A52" />
          </svg>
        </PixelIconBox>
      );
    case 'tanah_kavling':
      return (
        <PixelIconBox bg="#E6F4E8" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="1" y="6" width="14" height="8" fill="#77B855" />
            <rect x="1" y="10" width="14" height="4" fill="#5CA349" />
            <rect x="3" y="4" width="1" height="4" fill="#8B5A2B" />
            <rect x="12" y="4" width="1" height="4" fill="#8B5A2B" />
            <rect x="3" y="5" width="10" height="1" fill="#D4C29A" />
            <rect x="6" y="7" width="4" height="3" fill="#FFFBF0" />
            <rect x="7" y="10" width="2" height="2" fill="#8B5A2B" />
            <rect x="7" y="8" width="2" height="1" fill="#C43E2F" />
          </svg>
        </PixelIconBox>
      );
    case 'kebun_sawit':
      return (
        <PixelIconBox bg="#DCF2DC" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="7" y="5" width="2" height="9" fill="#785233" />
            <rect x="2" y="3" width="5" height="2" fill="#3C7D42" />
            <rect x="9" y="3" width="5" height="2" fill="#3C7D42" />
            <rect x="5" y="1" width="6" height="2" fill="#5FB867" />
            <rect x="6" y="5" width="1" height="2" fill="#C43E2F" />
            <rect x="9" y="5" width="1" height="2" fill="#E57A2E" />
            <rect x="1" y="12" width="14" height="3" fill="#448536" />
          </svg>
        </PixelIconBox>
      );
    case 'motor_listrik':
      return (
        <PixelIconBox bg="#DCF2DC" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="10" y="4" width="2" height="2" fill="#2A5E2E" />
            <rect x="9" y="6" width="3" height="2" fill="#4B9A52" />
            <rect x="5" y="7" width="5" height="2" fill="#5FB867" />
            <rect x="4" y="6" width="3" height="1" fill="#2B2536" />
            <rect x="3" y="9" width="3" height="3" fill="#2B2536" />
            <rect x="10" y="9" width="3" height="3" fill="#2B2536" />
            <rect x="6" y="9" width="4" height="1" fill="#4B9A52" />
            <rect x="3" y="2" width="2" height="2" fill="#F0B94E" />
            <rect x="4" y="3" width="2" height="2" fill="#FFF3B0" />
          </svg>
        </PixelIconBox>
      );
    case 'kapal_nelayan':
      return (
        <PixelIconBox bg="#DCECF9" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="7" y="2" width="1" height="7" fill="#6F4E37" />
            <rect x="8" y="3" width="4" height="3" fill="#FFFBF0" />
            <rect x="8" y="6" width="3" height="1" fill="#C43E2F" />
            <rect x="2" y="9" width="12" height="2" fill="#8B5A2B" />
            <rect x="4" y="11" width="8" height="1" fill="#6F4E37" />
            <rect x="1" y="12" width="14" height="3" fill="#2E5A88" />
            <rect x="2" y="12" width="4" height="1" fill="#BCE0FA" />
            <rect x="9" y="13" width="5" height="1" fill="#65A7D8" />
          </svg>
        </PixelIconBox>
      );
    case 'mobil_niaga':
      return (
        <PixelIconBox bg="#FDEBD0" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="8" y="4" width="5" height="3" fill="#E5A93B" />
            <rect x="10" y="5" width="2" height="2" fill="#BCE0FA" />
            <rect x="2" y="7" width="12" height="4" fill="#C98A1C" />
            <rect x="2" y="6" width="6" height="1" fill="#8B5A2B" />
            <rect x="3" y="10" width="3" height="3" fill="#1D1924" />
            <rect x="10" y="10" width="3" height="3" fill="#1D1924" />
            <rect x="4" y="11" width="1" height="1" fill="#E5E7EB" />
            <rect x="11" y="11" width="1" height="1" fill="#E5E7EB" />
          </svg>
        </PixelIconBox>
      );
    case 'mobil_listrik':
      return (
        <PixelIconBox bg="#DCF2DC" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="4" y="5" width="8" height="2" fill="#3C7D42" />
            <rect x="5" y="5" width="6" height="2" fill="#BCE0FA" />
            <rect x="2" y="7" width="12" height="4" fill="#4B9A52" />
            <rect x="3" y="8" width="10" height="1" fill="#7CE085" />
            <rect x="3" y="10" width="3" height="3" fill="#1D1924" />
            <rect x="10" y="10" width="3" height="3" fill="#1D1924" />
            <rect x="4" y="11" width="1" height="1" fill="#FFF3B0" />
            <rect x="11" y="11" width="1" height="1" fill="#FFF3B0" />
            <rect x="12" y="2" width="2" height="2" fill="#F0B94E" />
          </svg>
        </PixelIconBox>
      );
    default:
      return (
        <PixelIconBox bg="#EFE2C5" size={size}>
          <Building2 className="w-4 h-4 text-[#705845]" />
        </PixelIconBox>
      );
  }
}

/** 16x16 pixel sprite icons for Business types & tiers */
export function BusinessPixelIcon({
  name,
  tier,
  size = 34,
}: {
  name: string;
  tier?: BusinessTier;
  size?: number;
}) {
  const s = Math.max(16, size - 10);
  const lower = name.toLowerCase();

  if (lower.includes('warung') || lower.includes('kelontong') || lower.includes('toko online')) {
    return (
      <PixelIconBox bg="#FDE6B8" size={size}>
        <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
          <rect x="2" y="3" width="12" height="3" fill="#C43E2F" />
          <rect x="4" y="3" width="2" height="3" fill="#FFFBF0" />
          <rect x="8" y="3" width="2" height="3" fill="#FFFBF0" />
          <rect x="12" y="3" width="2" height="3" fill="#FFFBF0" />
          <rect x="2" y="6" width="12" height="8" fill="#FFF6DE" />
          <rect x="4" y="8" width="8" height="3" fill="#4A89B8" />
          <rect x="3" y="12" width="10" height="2" fill="#8B5A2B" />
        </svg>
      </PixelIconBox>
    );
  }
  if (lower.includes('sawit')) {
    return (
      <PixelIconBox bg="#DCF2DC" size={size}>
        <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
          <rect x="7" y="6" width="2" height="8" fill="#785233" />
          <rect x="3" y="4" width="4" height="2" fill="#4B9A52" />
          <rect x="9" y="4" width="4" height="2" fill="#4B9A52" />
          <rect x="5" y="2" width="6" height="2" fill="#5FB867" />
          <rect x="6" y="6" width="1" height="2" fill="#C43E2F" />
          <rect x="9" y="6" width="1" height="2" fill="#E5A93B" />
          <rect x="3" y="13" width="10" height="2" fill="#448536" />
        </svg>
      </PixelIconBox>
    );
  }
  if (lower.includes('tambang') || lower.includes('pabrik')) {
    return (
      <PixelIconBox bg="#E6E1DA" size={size}>
        <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
          <rect x="10" y="2" width="3" height="6" fill="#705845" />
          <rect x="11" y="1" width="2" height="1" fill="#A8A29E" />
          <rect x="2" y="7" width="12" height="7" fill="#574537" />
          <rect x="2" y="6" width="3" height="1" fill="#C43E2F" />
          <rect x="6" y="6" width="3" height="1" fill="#C43E2F" />
          <rect x="4" y="9" width="2" height="2" fill="#F0B94E" />
          <rect x="8" y="9" width="2" height="2" fill="#F0B94E" />
          <rect x="11" y="10" width="2" height="4" fill="#3B2A1E" />
        </svg>
      </PixelIconBox>
    );
  }
  if (lower.includes('restoran') || lower.includes('kafe')) {
    return (
      <PixelIconBox bg="#FCE4DF" size={size}>
        <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
          <rect x="5" y="2" width="1" height="2" fill="#A8A29E" />
          <rect x="8" y="1" width="1" height="3" fill="#A8A29E" />
          <rect x="3" y="5" width="8" height="6" fill="#FFFBF0" />
          <rect x="3" y="5" width="8" height="1" fill="#6F4E37" />
          <rect x="11" y="6" width="2" height="3" fill="#D6C7AE" />
          <rect x="2" y="11" width="10" height="2" fill="#C43E2F" />
        </svg>
      </PixelIconBox>
    );
  }
  if (lower.includes('aplikasi') || lower.includes('konten') || tier === 'digital') {
    return (
      <PixelIconBox bg="#DCECF9" size={size}>
        <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
          <rect x="2" y="3" width="12" height="8" fill="#2B2536" />
          <rect x="3" y="4" width="10" height="6" fill="#65A7D8" />
          <rect x="5" y="6" width="2" height="2" fill="#F0B94E" />
          <rect x="8" y="5" width="3" height="1" fill="#FFFBF0" />
          <rect x="8" y="7" width="2" height="1" fill="#FFFBF0" />
          <rect x="1" y="11" width="14" height="2" fill="#4A3728" />
        </svg>
      </PixelIconBox>
    );
  }
  if (lower.includes('bengkel') || lower.includes('rental') || lower.includes('logistik') || lower.includes('travel')) {
    return (
      <PixelIconBox bg="#FDEBD0" size={size}>
        <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
          <rect x="2" y="5" width="8" height="5" fill="#E5A93B" />
          <rect x="10" y="6" width="4" height="4" fill="#C43E2F" />
          <rect x="11" y="7" width="2" height="2" fill="#BCE0FA" />
          <rect x="3" y="10" width="3" height="3" fill="#2B2536" />
          <rect x="10" y="10" width="3" height="3" fill="#2B2536" />
          <rect x="4" y="11" width="1" height="1" fill="#FFFBF0" />
          <rect x="11" y="11" width="1" height="1" fill="#FFFBF0" />
        </svg>
      </PixelIconBox>
    );
  }

  const tierBg: Record<string, string> = {
    kecil: '#FDE6B8',
    menengah: '#DFECF7',
    besar: '#FBE7B5',
    digital: '#DCECF9',
  };
  return (
    <PixelIconBox bg={tier ? tierBg[tier] : '#EFE2C5'} size={size}>
      <Briefcase className="w-4 h-4 text-[#4A3728]" />
    </PixelIconBox>
  );
}

/** 16x16 pixel-art sprites for Gold, Mutual Fund, Stocks & Crypto */
export function InvestmentPixelIcon({ id, size = 40 }: { id: string; size?: number }) {
  const s = Math.max(18, size - 10);
  switch (id) {
    case 'emas':
      return (
        <PixelIconBox bg="#FBE7B5" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="4" y="5" width="8" height="3" fill="#E5A93B" />
            <rect x="5" y="5" width="6" height="1" fill="#FFF3B0" />
            <rect x="2" y="8" width="12" height="4" fill="#C98A1C" />
            <rect x="3" y="9" width="10" height="2" fill="#F0B94E" />
            <rect x="4" y="9" width="5" height="1" fill="#FFF3B0" />
            <rect x="2" y="12" width="12" height="1" fill="#8B5A12" />
            <rect x="2" y="2" width="2" height="2" fill="#FFFBF0" />
            <rect x="12" y="3" width="2" height="2" fill="#FFF3B0" />
          </svg>
        </PixelIconBox>
      );
    case 'reksadana_indeks':
      return (
        <PixelIconBox bg="#DCF2DC" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="2" y="2" width="12" height="12" fill="#FFFBF0" />
            <rect x="2" y="12" width="12" height="2" fill="#4A3728" />
            <rect x="3" y="8" width="2" height="4" fill="#5FB867" />
            <rect x="6" y="6" width="2" height="6" fill="#4B9A52" />
            <rect x="9" y="5" width="2" height="7" fill="#3C7D42" />
            <rect x="12" y="3" width="1" height="9" fill="#2A5E2E" />
            <rect x="3" y="6" width="2" height="1" fill="#E5A93B" />
            <rect x="6" y="4" width="2" height="1" fill="#E5A93B" />
            <rect x="9" y="3" width="2" height="1" fill="#E5A93B" />
          </svg>
        </PixelIconBox>
      );
    case 'saham_bluechip':
      return (
        <PixelIconBox bg="#DCECF9" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="3" y="3" width="10" height="11" fill="#2E5A88" />
            <rect x="4" y="2" width="8" height="1" fill="#4A89B8" />
            <rect x="5" y="4" width="2" height="2" fill="#BCE0FA" />
            <rect x="9" y="4" width="2" height="2" fill="#BCE0FA" />
            <rect x="5" y="7" width="2" height="2" fill="#BCE0FA" />
            <rect x="9" y="7" width="2" height="2" fill="#BCE0FA" />
            <rect x="6" y="11" width="4" height="3" fill="#FFFBF0" />
            <rect x="11" y="9" width="3" height="2" fill="#4B9A52" />
            <rect x="12" y="8" width="2" height="1" fill="#5FB867" />
          </svg>
        </PixelIconBox>
      );
    case 'saham_teknologi':
      return (
        <PixelIconBox bg="#EDE4F7" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="4" y="4" width="8" height="8" fill="#5B3E8C" />
            <rect x="5" y="5" width="6" height="6" fill="#2B2536" />
            <rect x="6" y="6" width="4" height="4" fill="#65A7D8" />
            <rect x="7" y="7" width="2" height="2" fill="#FFF3B0" />
            <rect x="5" y="2" width="1" height="2" fill="#E5A93B" />
            <rect x="8" y="2" width="1" height="2" fill="#E5A93B" />
            <rect x="10" y="2" width="1" height="2" fill="#E5A93B" />
            <rect x="5" y="12" width="1" height="2" fill="#E5A93B" />
            <rect x="8" y="12" width="1" height="2" fill="#E5A93B" />
            <rect x="10" y="12" width="1" height="2" fill="#E5A93B" />
            <rect x="2" y="5" width="2" height="1" fill="#E5A93B" />
            <rect x="2" y="9" width="2" height="1" fill="#E5A93B" />
            <rect x="12" y="5" width="2" height="1" fill="#E5A93B" />
            <rect x="12" y="9" width="2" height="1" fill="#E5A93B" />
          </svg>
        </PixelIconBox>
      );
    case 'kripto':
      return (
        <PixelIconBox bg="#FCE4DF" size={size}>
          <svg width={s} height={s} viewBox="0 0 16 16" shapeRendering="crispEdges">
            <rect x="5" y="2" width="6" height="1" fill="#C43E2F" />
            <rect x="3" y="3" width="10" height="2" fill="#E57A2E" />
            <rect x="2" y="5" width="12" height="6" fill="#F0B94E" />
            <rect x="3" y="11" width="10" height="2" fill="#E57A2E" />
            <rect x="5" y="13" width="6" height="1" fill="#C43E2F" />
            <rect x="7" y="4" width="1" height="8" fill="#FFFBF0" />
            <rect x="6" y="5" width="3" height="1" fill="#FFFBF0" />
            <rect x="6" y="7" width="4" height="1" fill="#FFFBF0" />
            <rect x="6" y="10" width="4" height="1" fill="#FFFBF0" />
            <rect x="9" y="6" width="1" height="1" fill="#FFFBF0" />
            <rect x="9" y="8" width="1" height="2" fill="#FFFBF0" />
          </svg>
        </PixelIconBox>
      );
    default:
      return (
        <PixelIconBox bg="#FBE7B5" size={size}>
          <Coins className="w-4 h-4 text-[#9E6B15]" />
        </PixelIconBox>
      );
  }
}

/** Wealth summary stat icon badge */
export function WealthStatIcon({ kind, size = 32 }: { kind: string; size?: number }) {
  const cls = 'w-4 h-4';
  switch (kind) {
    case 'cash':
      return <PixelIconBox bg="#DCF2DC" size={size}><Banknote className={`${cls} text-[#3C7D42]`} /></PixelIconBox>;
    case 'investment':
      return <PixelIconBox bg="#FBE7B5" size={size}><TrendingUp className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
    case 'assets':
      return <PixelIconBox bg="#DCECF9" size={size}><Building2 className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
    case 'debt':
      return <PixelIconBox bg="#FCE4DF" size={size}><TrendingDown className={`${cls} text-[#C43E2F]`} /></PixelIconBox>;
    case 'networth':
      return <PixelIconBox bg="#FBE7B5" size={size}><Coins className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
    case 'income':
      return <PixelIconBox bg="#DCF2DC" size={size}><TrendingUp className={`${cls} text-[#3C7D42]`} /></PixelIconBox>;
    case 'expense':
      return <PixelIconBox bg="#FDEBD0" size={size}><Wallet className={`${cls} text-[#A85D22]`} /></PixelIconBox>;
    case 'cashflow':
      return <PixelIconBox bg="#DCECF9" size={size}><BadgeDollarSign className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
    case 'dirty':
      return <PixelIconBox bg="#FCE4DF" size={size}><Flame className={`${cls} text-[#C43E2F]`} /></PixelIconBox>;
    default:
      return <PixelIconBox bg="#EFE2C5" size={size}><Wallet className={`${cls} text-[#4A3728]`} /></PixelIconBox>;
  }
}

/** Work path icons */
export function WorkPathIcon({ path, size = 34 }: { path: Exclude<WorkPathId, 'none'>; size?: number }) {
  const cls = 'w-4 h-4';
  switch (path) {
    case 'swasta':
      return <PixelIconBox bg="#DCECF9" size={size}><Briefcase className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
    case 'pns':
      return <PixelIconBox bg="#E6F4E8" size={size}><Landmark className={`${cls} text-[#3C7D42]`} /></PixelIconBox>;
    case 'pengusaha':
      return <PixelIconBox bg="#FBE7B5" size={size}><Coins className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
    case 'profesional':
      return <PixelIconBox bg="#EDE4F7" size={size}><GraduationCap className={`${cls} text-[#5B3E8C]`} /></PixelIconBox>;
    case 'lsm':
      return <PixelIconBox bg="#FCE4DF" size={size}><Megaphone className={`${cls} text-[#C43E2F]`} /></PixelIconBox>;
  }
}

/** Bureaucracy track icons */
export function BureaucracyIcon({ track, size = 34 }: { track: BureaucracyTrackId; size?: number }) {
  const cls = 'w-4 h-4';
  switch (track) {
    case 'pns_daerah':
    case 'asn_kementerian':
      return <PixelIconBox bg="#E6F4E8" size={size}><Building2 className={`${cls} text-[#3C7D42]`} /></PixelIconBox>;
    case 'asn_pppk':
      return <PixelIconBox bg="#EFE2C5" size={size}><Users className={`${cls} text-[#705845]`} /></PixelIconBox>;
    case 'asn_kemenkeu':
      return <PixelIconBox bg="#FBE7B5" size={size}><Landmark className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
    case 'asn_diplomat':
      return <PixelIconBox bg="#DCECF9" size={size}><Award className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
    case 'asn_guru_nakes':
      return <PixelIconBox bg="#EDE4F7" size={size}><Users className={`${cls} text-[#5B3E8C]`} /></PixelIconBox>;
    case 'kejaksaan':
      return <PixelIconBox bg="#FCE4DF" size={size}><Gavel className={`${cls} text-[#C43E2F]`} /></PixelIconBox>;
    case 'tni_polri':
    case 'tni_akmil':
    case 'tni_bintara':
    case 'tni_ad_akmil':
    case 'tni_ad_bintara':
      return <PixelIconBox bg="#DCF2DC" size={size}><Shield className={`${cls} text-[#2A5E2E]`} /></PixelIconBox>;
    case 'tni_al_aal':
    case 'tni_al_bintara':
      return <PixelIconBox bg="#DCECF9" size={size}><Shield className={`${cls} text-[#1F4E78]`} /></PixelIconBox>;
    case 'tni_au_aau':
    case 'tni_au_bintara':
      return <PixelIconBox bg="#E6EEF9" size={size}><Shield className={`${cls} text-[#3A68A8]`} /></PixelIconBox>;
    case 'polri_akpol':
    case 'polri_bintara':
      return <PixelIconBox bg="#FDEBD0" size={size}><Shield className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
    case 'yudikatif':
    case 'mahkamah_agung':
      return <PixelIconBox bg="#DCECF9" size={size}><Scale className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
    case 'mahkamah_konstitusi':
      return <PixelIconBox bg="#FCE4DF" size={size}><Landmark className={`${cls} text-[#9E2A22]`} /></PixelIconBox>;
    case 'komisi_yudisial':
      return <PixelIconBox bg="#E6F4E8" size={size}><Scale className={`${cls} text-[#2A5E2E]`} /></PixelIconBox>;
    case 'bin':
      return <PixelIconBox bg="#E6E1DA" size={size}><Shield className={`${cls} text-[#4A3728]`} /></PixelIconBox>;
    case 'lembaga':
    case 'kpk':
      return <PixelIconBox bg="#FCE4DF" size={size}><Shield className={`${cls} text-[#B83224]`} /></PixelIconBox>;
    case 'bpk':
      return <PixelIconBox bg="#FBE7B5" size={size}><Award className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
    case 'bawaslu':
      return <PixelIconBox bg="#EDE4F7" size={size}><Award className={`${cls} text-[#5B3E8C]`} /></PixelIconBox>;
    case 'ombudsman':
      return <PixelIconBox bg="#DCECF9" size={size}><Users className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
    case 'bumn':
    case 'bumn_bank':
    case 'bumn_energi':
    case 'bumn_telko':
    case 'bumn_infra':
    case 'bumn_industri':
    case 'bumn_pangan':
    case 'bumn_wisata':
      return <PixelIconBox bg="#FBE7B5" size={size}><Landmark className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
  }
}

/** Authentic Indonesian KPU Ballot Box & Paku Pencoblos emblem for Pemilu headers */
export function PemiluBallotIcon({ size = 36 }: { size?: number }) {
  const s = Math.max(20, size - 8);
  return (
    <PixelIconBox bg="#FFF6E5" size={size}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        {/* Ballot paper entering slot */}
        <path d="M7.5 4.5H15L16.5 9.5H6L7.5 4.5Z" fill="#FFFFFF" stroke="#3E2C1E" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Red-white punch hole / mark */}
        <circle cx="11.2" cy="7" r="1.2" fill="#B83224" />
        {/* Paku pencoblos (golden ballot nail) diagonally crossing */}
        <path d="M16.5 2.5L20 5.5L13.5 9.5L12.2 8.2L16.5 2.5Z" fill="#E5A93B" stroke="#3E2C1E" strokeWidth="1.2" strokeLinejoin="round" />
        <line x1="15.5" y1="3.8" x2="18.5" y2="6.4" stroke="#FFF3B0" strokeWidth="1" />
        {/* Ballot box lid */}
        <rect x="3" y="9" width="18" height="3.2" rx="0.8" fill="#E2E8F0" stroke="#3E2C1E" strokeWidth="1.5" />
        <rect x="7" y="10.2" width="10" height="1.1" rx="0.5" fill="#1C130C" />
        {/* Transparent ballot box body */}
        <rect x="4.5" y="12.2" width="15" height="9.2" rx="1" fill="#FFFFFF" stroke="#3E2C1E" strokeWidth="1.5" />
        {/* Folded red-white seal band inspired by KPU RI */}
        <rect x="4.5" y="14.5" width="15" height="2" fill="#B83224" />
        <rect x="4.5" y="16.5" width="15" height="1.8" fill="#F8FAFC" />
        {/* Small gold seal */}
        <circle cx="12" cy="16.4" r="2.1" fill="#E5A93B" stroke="#3E2C1E" strokeWidth="1.1" />
        <rect x="11.3" y="15.7" width="1.4" height="1.4" fill="#FFF3B0" />
      </svg>
    </PixelIconBox>
  );
}

/**
 * Distinct authentic Indonesian office & election emblems by political ladder level:
 *  - 0–2: Kader Partai (lencana merah-emas)
 *  - 3:   DPRD Kab/Kota (Perisai Daerah Biru-Perak + Padi-Kapas)
 *  - 4:   Bupati / Wali Kota (Permendagri: Sinar Emas + Lingkaran Dalam Perak + Garuda Emas)
 *  - 5:   DPRD Provinsi (Perisai Provinsi Hijau Zamrud-Emas + Padi-Kapas)
 *  - 6:   Gubernur (Permendagri: Sinar Emas + Lingkaran Dalam Emas Penuh + Garuda Emas)
 *  - 7:   DPR RI (Bulat Merah-Putih + 17 Kapas & 45 Padi + Parlemen)
 *  - 8:   Menteri Kabinet (Pin Melati 5 Kelopak & Pita Merah-Putih)
 *  - 9:   Presiden RI (Bintang Emas 5 Sudut + Padi-Kapas Penuh Kepresidenan)
 */
export function PoliticalLevelIcon({ level, size = 32 }: { level: number; size?: number }) {
  const s = Math.max(18, size - 8);

  // 9 — Presiden RI (Bintang Emas + Padi & Kapas Penuh Kepresidenan)
  if (level >= 9) {
    return (
      <PixelIconBox bg="#FFF2C6" size={size}>
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          {/* Padi (left) & Kapas (right) golden wreath */}
          <path d="M5.5 16.5C3.5 13 4.2 7.5 8 4.8" stroke="#D99B1E" strokeWidth="2" strokeLinecap="round" />
          <path d="M18.5 16.5C20.5 13 19.8 7.5 16 4.8" stroke="#2F7536" strokeWidth="2" strokeLinecap="round" />
          <circle cx="5.2" cy="11.5" r="1.2" fill="#F0B94E" />
          <circle cx="6.2" cy="8" r="1.2" fill="#F0B94E" />
          <circle cx="18.8" cy="11.5" r="1.25" fill="#FFFFFF" stroke="#2F7536" strokeWidth="0.9" />
          <circle cx="17.8" cy="8" r="1.25" fill="#FFFFFF" stroke="#2F7536" strokeWidth="0.9" />
          {/* Inner red-white presidential medallion */}
          <circle cx="12" cy="11.2" r="5.8" fill="#B83224" stroke="#8C5F0B" strokeWidth="1.4" />
          <path d="M6.2 11.2A5.8 5.8 0 0 0 17.8 11.2H6.2Z" fill="#FFFBF0" />
          {/* Iconic 5-point gold Presidential Star */}
          <polygon
            points="12,6.7 13.3,9.7 16.6,9.9 14.1,12.1 14.9,15.3 12,13.6 9.1,15.3 9.9,12.1 7.4,9.9 10.7,9.7"
            fill="#F5C84B"
            stroke="#5C3B07"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Ribbon base */}
          <path d="M7.5 19L12 17.3L16.5 19L15.4 21.3L12 19.9L8.6 21.3L7.5 19Z" fill="#B83224" stroke="#3E2C1E" strokeWidth="1" />
        </svg>
      </PixelIconBox>
    );
  }

  // 8 — Menteri Kabinet (Melati 5 Kelopak Emas & Pita Merah Putih)
  if (level === 8) {
    return (
      <PixelIconBox bg="#FCE4DF" size={size}>
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          {/* Sash / Pita Merah Putih */}
          <path d="M6 17.5L12 14.8L18 17.5L16.5 21.5L12 19.2L7.5 21.5L6 17.5Z" fill="#B83224" stroke="#3E2C1E" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M8.5 18.6L12 17L15.5 18.6L14.7 20.5L12 19.2L9.3 20.5L8.5 18.6Z" fill="#FFFFFF" />
          {/* Maroon velvet backing disc */}
          <circle cx="12" cy="10.2" r="7" fill="#7B1F24" stroke="#C98A1C" strokeWidth="1.5" />
          {/* 5-petal Melati (Jasmine) emblem */}
          <circle cx="12" cy="6.4" r="2.2" fill="#FFFDF7" stroke="#9E6B15" strokeWidth="0.9" />
          <circle cx="15.5" cy="9" r="2.2" fill="#FFFDF7" stroke="#9E6B15" strokeWidth="0.9" />
          <circle cx="14.2" cy="13.2" r="2.2" fill="#FFFDF7" stroke="#9E6B15" strokeWidth="0.9" />
          <circle cx="9.8" cy="13.2" r="2.2" fill="#FFFDF7" stroke="#9E6B15" strokeWidth="0.9" />
          <circle cx="8.5" cy="9" r="2.2" fill="#FFFDF7" stroke="#9E6B15" strokeWidth="0.9" />
          <circle cx="12" cy="10.2" r="2.1" fill="#F0B94E" stroke="#5C3B07" strokeWidth="0.9" />
        </svg>
      </PixelIconBox>
    );
  }

  // 7 — DPR RI (Bulat Merah-Putih + 17 Kapas & 45 Padi + Parlemen Nasional)
  if (level === 7) {
    return (
      <PixelIconBox bg="#FDE9E6" size={size}>
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="12" cy="11.5" r="8.2" fill="#FFFBF0" stroke="#9E2A22" strokeWidth="1.5" />
          {/* Left Padi arc (gold) */}
          <path d="M6.4 15.8C4.8 12.6 5.2 8.2 8.2 5.9" stroke="#D99B1E" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="5.9" cy="11.4" r="1" fill="#F0B94E" />
          <circle cx="6.6" cy="8.5" r="1" fill="#F0B94E" />
          {/* Right Kapas arc (green-white) */}
          <path d="M17.6 15.8C19.2 12.6 18.8 8.2 15.8 5.9" stroke="#2F7536" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="18.1" cy="11.4" r="1.15" fill="#FFFFFF" stroke="#2F7536" strokeWidth="0.8" />
          <circle cx="17.4" cy="8.5" r="1.15" fill="#FFFFFF" stroke="#2F7536" strokeWidth="0.8" />
          {/* Iconic MPR/DPR dome silhouette in gold & crimson */}
          <path d="M7.8 14.5C7.8 11.4 9.7 9.6 12 9.6C14.3 9.6 16.2 11.4 16.2 14.5H7.8Z" fill="#C98A1C" stroke="#3E2C1E" strokeWidth="1.1" />
          <line x1="12" y1="6.8" x2="12" y2="9.6" stroke="#9E2A22" strokeWidth="1.3" />
          <circle cx="12" cy="6.6" r="1" fill="#E5A93B" />
          {/* Bottom crimson DPR RI banner */}
          <rect x="6" y="15.2" width="12" height="3.8" rx="0.8" fill="#B83224" stroke="#3E2C1E" strokeWidth="1" />
          <rect x="8.2" y="16.6" width="7.6" height="1" rx="0.4" fill="#FFF3B0" />
        </svg>
      </PixelIconBox>
    );
  }

  // 6 — Gubernur (Permendagri: Tanda Jabatan Sinar Emas 45 + Lingkaran Dalam EMAS PENUH + Garuda)
  if (level === 6) {
    return (
      <PixelIconBox bg="#FFF2C6" size={size}>
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          {/* Outer radiating gold sunburst */}
          <polygon
            points="12,1.8 14.2,5.3 18.2,4.2 17.8,8.2 21.5,9.9 19,13 21,16.5 17,17.2 16,21 12,19 8,21 7,17.2 3,16.5 5,13 2.5,9.9 6.2,8.2 5.8,4.2 9.8,5.3"
            fill="#F0B94E"
            stroke="#7A4F09"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* INNER CIRCLE = FULL GOLD (specifically distinguishing Gubernur from Bupati/Wali Kota!) */}
          <circle cx="12" cy="11.8" r="5.6" fill="#D99B1E" stroke="#6E4709" strokeWidth="1.2" />
          {/* Stylized gold Garuda wings */}
          <path d="M8 11.2C9.5 9.8 11 10.2 12 11.2C13 10.2 14.5 9.8 16 11.2L14.5 12.8L12 14.2L9.5 12.8L8 11.2Z" fill="#FFF3B0" stroke="#5C3B07" strokeWidth="0.9" strokeLinejoin="round" />
          <circle cx="12" cy="9.4" r="1.2" fill="#FFF3B0" stroke="#5C3B07" strokeWidth="0.8" />
          {/* Small red-white collar accent */}
          <rect x="9.5" y="15.3" width="5" height="1.2" fill="#B83224" />
        </svg>
      </PixelIconBox>
    );
  }

  // 5 — DPRD Provinsi (Perisai Provinsi Hijau Zamrud-Emas + Padi-Kapas)
  if (level === 5) {
    return (
      <PixelIconBox bg="#E1F4E5" size={size}>
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          {/* Shield outer frame (DPRD Provinsi) */}
          <path d="M12 2.5L20 5.5V12C20 16.8 16.5 20.1 12 21.8C7.5 20.1 4 16.8 4 12V5.5L12 2.5Z" fill="#1E6B45" stroke="#2D2218" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M12 4.3L18.2 6.6V11.8C18.2 15.6 15.5 18.2 12 19.7C8.5 18.2 5.8 15.6 5.8 11.8V6.6L12 4.3Z" fill="#2A8557" stroke="#F0B94E" strokeWidth="1" />
          {/* Regional star + stylized roof/hall */}
          <polygon points="12,6.2 12.8,8 14.8,8.1 13.2,9.3 13.7,11.2 12,10.1 10.3,11.2 10.8,9.3 9.2,8.1 11.2,8" fill="#F5C84B" />
          <path d="M8 14.5H16M9 14.5V12.2M12 14.5V12M15 14.5V12.2" stroke="#FFFBF0" strokeWidth="1.3" strokeLinecap="round" />
          {/* Gold base ribbon */}
          <rect x="7.8" y="15.8" width="8.4" height="2" rx="0.5" fill="#F0B94E" />
        </svg>
      </PixelIconBox>
    );
  }

  // 4 — Bupati / Wali Kota (Permendagri: Sinar Emas + Lingkaran Dalam PERAK/SILVER + Garuda Emas)
  if (level === 4) {
    return (
      <PixelIconBox bg="#E8F0F8" size={size}>
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          {/* Outer radiating gold sunburst */}
          <polygon
            points="12,2.2 14,5.4 17.8,4.6 17.4,8.3 21,10 18.6,12.9 20.5,16.2 16.8,17 15.8,20.5 12,18.7 8.2,20.5 7.2,17 3.5,16.2 5.4,12.9 3,10 6.6,8.3 6.2,4.6 10,5.4"
            fill="#E5A93B"
            stroke="#3E2C1E"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* INNER CIRCLE = SILVER/PERAK (distinct per Permendagri for Bupati & Wali Kota!) */}
          <circle cx="12" cy="11.8" r="5.6" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
          <circle cx="12" cy="11.8" r="4.3" fill="#E2E8F0" />
          {/* Stylized Gold Garuda Emblem in center */}
          <path d="M8.3 11.4C9.7 10 11 10.4 12 11.4C13 10.4 14.3 10 15.7 11.4L14.3 12.9L12 14.1L9.7 12.9L8.3 11.4Z" fill="#E5A93B" stroke="#5C3B07" strokeWidth="0.9" strokeLinejoin="round" />
          <circle cx="12" cy="9.6" r="1.1" fill="#F0B94E" stroke="#5C3B07" strokeWidth="0.8" />
        </svg>
      </PixelIconBox>
    );
  }

  // 3 — DPRD Kab/Kota (Perisai Daerah Biru-Perak + Pilar + Padi-Kapas)
  if (level === 3) {
    return (
      <PixelIconBox bg="#DCECF9" size={size}>
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          {/* Shield shape (Perisai Pemda DPRD Kab/Kota) */}
          <path d="M12 2.8L19.5 5.6V12C19.5 16.5 16.2 19.8 12 21.4C7.8 19.8 4.5 16.5 4.5 12V5.6L12 2.8Z" fill="#235789" stroke="#2D2218" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M12 4.5L17.8 6.7V11.8C17.8 15.4 15.2 18 12 19.4C8.8 18 6.2 15.4 6.2 11.8V6.7L12 4.5Z" fill="#3274B3" stroke="#E2E8F0" strokeWidth="0.9" />
          {/* Local council hall roof & 3 pillars */}
          <path d="M7.5 10.6L12 7.5L16.5 10.6H7.5Z" fill="#F0B94E" stroke="#2D2218" strokeWidth="0.8" strokeLinejoin="round" />
          <rect x="8.8" y="10.8" width="1.5" height="4.2" fill="#FFFDF7" />
          <rect x="11.25" y="10.8" width="1.5" height="4.2" fill="#FFFDF7" />
          <rect x="13.7" y="10.8" width="1.5" height="4.2" fill="#FFFDF7" />
          <rect x="7.8" y="15.2" width="8.4" height="1.6" rx="0.4" fill="#E2E8F0" />
        </svg>
      </PixelIconBox>
    );
  }

  // 0–2 — Kader Partai / Warga Sipil (Lencana Kader Merah-Krem & Bintang)
  return (
    <PixelIconBox bg="#EFE2C5" size={size}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M6 4H18V14.5L12 19.5L6 14.5V4Z" fill="#B83224" stroke="#3E2C1E" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M6 10.5H18V14.5L12 19.5L6 14.5V10.5Z" fill="#FFFBF0" />
        <polygon points="12,5.6 12.9,7.7 15.2,7.9 13.5,9.3 14,11.5 12,10.3 10,11.5 10.5,9.3 8.8,7.9 11.1,7.7" fill="#F5C84B" stroke="#3E2C1E" strokeWidth="0.7" />
      </svg>
    </PixelIconBox>
  );
}

/** Shop item icon */
export function ShopItemIcon({ kind, size = 40 }: { kind: 'consultant' | 'rename' | 'frame'; size?: number }) {
  if (kind === 'consultant') {
    return (
      <PixelIconBox bg="#FCE4DF" size={size}>
        <Sparkles className="w-5 h-5 text-[#C43E2F]" />
      </PixelIconBox>
    );
  }
  if (kind === 'rename') {
    return (
      <PixelIconBox bg="#DCECF9" size={size}>
        <Crown className="w-5 h-5 text-[#2E5A88]" />
      </PixelIconBox>
    );
  }
  return (
    <PixelIconBox bg="#FBE7B5" size={size}>
      <Award className="w-5 h-5 text-[#9E6B15]" />
    </PixelIconBox>
  );
}

export const ACTIVITY_CATEGORY_META: Record<
  ActivityCategory,
  { label: string; bg: string; chipCls: string; iconCls: string }
> = {
  akademik: {
    label: 'Akademik',
    bg: '#DCECF9',
    chipCls: 'bg-[#DCECF9] text-[#1E4770] border-[#4A89B8]',
    iconCls: 'text-[#2E5A88]',
  },
  fisik: {
    label: 'Fisik',
    bg: '#DCF2DC',
    chipCls: 'bg-[#DCF2DC] text-[#225C29] border-[#4B9A52]',
    iconCls: 'text-[#2E7D32]',
  },
  kreatif: {
    label: 'Kreatif',
    bg: '#FBE7B5',
    chipCls: 'bg-[#FBE7B5] text-[#6B4300] border-[#C98A1C]',
    iconCls: 'text-[#9E6B15]',
  },
  sosial: {
    label: 'Sosial',
    bg: '#FCE4DF',
    chipCls: 'bg-[#FCE4DF] text-[#7F2318] border-[#C43E2F]',
    iconCls: 'text-[#C43E2F]',
  },
};

/** Colorful icon badge for every childhood/teen activity */
export function ActivityPixelIcon({
  activityId,
  category,
  size = 42,
}: {
  activityId: string;
  category: ActivityCategory;
  size?: number;
}) {
  const iconCls = size >= 40 ? 'w-5 h-5' : 'w-4 h-4';
  const catMeta = ACTIVITY_CATEGORY_META[category];

  const renderIcon = () => {
    switch (activityId) {
      // Bayi
      case 'merangkak':
        return <Activity className={`${iconCls} text-[#2E7D32]`} />;
      case 'bicara_bayi':
        return <MessageCircle className={`${iconCls} text-[#C43E2F]`} />;
      case 'mainan_bayi':
        return <Blocks className={`${iconCls} text-[#9E6B15]`} />;
      case 'dongeng_ortu':
        return <BookHeart className={`${iconCls} text-[#C43E2F]`} />;
      // Balita
      case 'huruf_angka':
        return <BookOpen className={`${iconCls} text-[#2E5A88]`} />;
      case 'gambar_tk':
        return <Palette className={`${iconCls} text-[#9E6B15]`} />;
      case 'bermain_teman_tk':
        return <Users className={`${iconCls} text-[#C43E2F]`} />;
      case 'nyanyi_tk':
        return <Music className={`${iconCls} text-[#9E6B15]`} />;
      // SD Awal
      case 'belajar_sd':
        return <NotebookPen className={`${iconCls} text-[#2E5A88]`} />;
      case 'olahraga_sd':
        return <Dumbbell className={`${iconCls} text-[#2E7D32]`} />;
      case 'seni_sd':
        return <Palette className={`${iconCls} text-[#9E6B15]`} />;
      case 'bantu_ortu_sd':
        return <HeartHandshake className={`${iconCls} text-[#C43E2F]`} />;
      case 'lomba_sd':
        return <Trophy className={`${iconCls} text-[#9E6B15]`} />;
      // SD Akhir
      case 'belajar_kompleks':
        return <BookOpenCheck className={`${iconCls} text-[#2E5A88]`} />;
      case 'komputer_sd':
        return <Monitor className={`${iconCls} text-[#2E5A88]`} />;
      case 'nabung_saku':
        return <PiggyBank className={`${iconCls} text-[#9E6B15]`} />;
      case 'ekskul_sd_akhir':
        return <Flag className={`${iconCls} text-[#2E7D32]`} />;
      // SMP
      case 'belajar_smp':
        return <BookOpenCheck className={`${iconCls} text-[#2E5A88]`} />;
      case 'osis_smp':
        return <Users className={`${iconCls} text-[#C43E2F]`} />;
      case 'public_speaking':
        return <Mic className={`${iconCls} text-[#C43E2F]`} />;
      case 'olahraga_seni_smp':
        return <Dumbbell className={`${iconCls} text-[#2E7D32]`} />;
      case 'kursus_smp':
        return <Globe className={`${iconCls} text-[#2E5A88]`} />;
      // SMA
      case 'belajar_sma':
        return <GraduationCap className={`${iconCls} text-[#2E5A88]`} />;
      case 'osis_sma':
        return <Megaphone className={`${iconCls} text-[#C43E2F]`} />;
      case 'lomba_akademik':
        return <Trophy className={`${iconCls} text-[#2E5A88]`} />;
      case 'sosial_sma':
        return <HeartHandshake className={`${iconCls} text-[#C43E2F]`} />;
      case 'keuangan_sma':
        return <Wallet className={`${iconCls} text-[#2E5A88]`} />;
      default:
        return <Sparkles className={`${iconCls} ${catMeta.iconCls}`} />;
    }
  };

  return (
    <PixelIconBox bg={activityId === 'nabung_saku' ? '#FBE7B5' : catMeta.bg} size={size}>
      {renderIcon()}
    </PixelIconBox>
  );
}

/** Icon badge for childhood dream jobs */
export function DreamJobIcon({ job, size = 32 }: { job: string; size?: number }) {
  const cls = 'w-4 h-4';
  if (job.includes('Guru')) {
    return <PixelIconBox bg="#DCECF9" size={size}><GraduationCap className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
  }
  if (job.includes('Dokter')) {
    return <PixelIconBox bg="#DCF2DC" size={size}><Stethoscope className={`${cls} text-[#2E7D32]`} /></PixelIconBox>;
  }
  if (job.includes('Pengacara') || job.includes('Hakim')) {
    return <PixelIconBox bg="#EDE4F7" size={size}><Scale className={`${cls} text-[#5B3E8C]`} /></PixelIconBox>;
  }
  if (job.includes('Pengusaha')) {
    return <PixelIconBox bg="#FBE7B5" size={size}><Briefcase className={`${cls} text-[#9E6B15]`} /></PixelIconBox>;
  }
  if (job.includes('Ilmuwan') || job.includes('Insinyur')) {
    return <PixelIconBox bg="#DCECF9" size={size}><Wrench className={`${cls} text-[#2E5A88]`} /></PixelIconBox>;
  }
  if (job.includes('Wartawan')) {
    return <PixelIconBox bg="#FDEBD0" size={size}><Newspaper className={`${cls} text-[#A85D22]`} /></PixelIconBox>;
  }
  if (job.includes('TNI') || job.includes('Polri')) {
    return <PixelIconBox bg="#DCF2DC" size={size}><Shield className={`${cls} text-[#2E7D32]`} /></PixelIconBox>;
  }
  return <PixelIconBox bg="#FCE4DF" size={size}><Crown className={`${cls} text-[#C43E2F]`} /></PixelIconBox>;
}
