import { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';

interface TutorialBannerProps {
  onDismiss: () => void;
}

const STEPS = [
  {
    title: '1. Jalani Tahun & Bangun Statistik',
    body: 'Tekan tombol +1 THN untuk melangkah maju. Gunakan menu Sekolah/Aktivitas untuk meningkatkan Kecerdasan, Karisma, Jaringan, dan Integritas.',
  },
  {
    title: '2. Karier, Usaha & Investasi',
    body: 'Di menu Karier (Sekolah, Kerja, Usaha, Negara) Anda bisa berkuliah, bekerja, atau membangun bisnis. Semua properti, usaha, dan investasi masuk hitungan kekayaan bersih.',
  },
  {
    title: '3. Politik, Pemilu 5 Tahunan & Janji',
    body: 'Di menu Politik (Partai, Pemilu, Jabatan), ikuti Tangga Karier Politik, pantau kalender pemilu lima tahunan, dan tepati janji kampanye selama masa jabatan.',
  },
  {
    title: '4. Simpan Aman & Lanjutkan Dinasti',
    body: 'Autosave berjalan terpisah dari 3 slot simpan manual. Anda juga bisa mengekspor/impor simpanan dan memilih anak penerus saat akhir karier.',
  },
];

export function TutorialBanner({ onDismiss }: TutorialBannerProps) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <div className="px-card p-3.5 sm:p-4 border-[#E5A93B] bg-[#FFF8E6]/95 dark:bg-[#2F271B]/95 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-pixel text-[10px] font-bold uppercase tracking-wide text-[#9E6B15] dark:text-[#FFD06B]">
            Panduan Singkat ({step + 1}/{STEPS.length})
          </div>
          <h4 className="font-pixel text-xs font-bold text-[#1C130C] dark:text-white mt-0.5">
            {current.title}
          </h4>
          <p className="text-[11px] sm:text-xs text-[#4A3525] dark:text-[#E2D8C8] mt-1 leading-relaxed">
            {current.body}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup panduan"
          className="px-btn p-1 bg-[#FFFBF0] dark:bg-[#2B2536] cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onDismiss}
          className="text-[10px] font-bold underline text-[#705845] dark:text-[#D1C4E9] cursor-pointer"
        >
          Lewati panduan
        </button>
        <button
          type="button"
          onClick={() => {
            if (step + 1 < STEPS.length) setStep((s) => s + 1);
            else onDismiss();
          }}
          className="px-btn-gold px-3 py-1.5 font-pixel text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          {step + 1 < STEPS.length ? 'Berikutnya' : 'Mengerti'}
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
