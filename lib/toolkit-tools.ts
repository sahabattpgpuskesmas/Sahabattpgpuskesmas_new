import type { ToolkitConfig, ToolkitTone } from './types';

export type ToolkitTabId =
  | 'kalkulator'
  | 'template'
  | 'perencanaan'
  | 'monev'
  | 'generator'
  | 'bank';

export interface ToolkitCategoryCard {
  id: ToolkitTabId;
  title: string;
  description: string;
  tone: ToolkitTone;
  active?: boolean;
}

export interface PopularToolItem {
  id: string;
  title: string;
  tab: ToolkitTabId;
  subTab?: string;
  popular?: boolean;
  active?: boolean;
  tone: ToolkitTone;
  externalUrl?: string;
}

export const TOOLKIT_CATEGORIES: ToolkitCategoryCard[] = [
  {
    id: 'kalkulator',
    title: 'Kalkulator Gizi',
    description: 'Hitung dan interpretasi status gizi dengan cepat dan sesuai standar.',
    tone: 'emerald',
    active: true,
  },
  {
    id: 'template',
    title: 'Template & Format',
    description: 'Unduh berbagai template dokumen kerja program gizi siap pakai.',
    tone: 'rose',
    active: true,
  },
  {
    id: 'perencanaan',
    title: 'Perencanaan Program',
    description: 'Bantu menyusun analisis situasi, RPK, POA, dan rencana kegiatan gizi.',
    tone: 'amber',
    active: true,
  },
  {
    id: 'monev',
    title: 'Monitoring & Evaluasi',
    description: 'Pantau capaian indikator, analisis hasil, dan susun rencana tindak lanjut.',
    tone: 'violet',
    active: true,
  },
  {
    id: 'generator',
    title: 'Generator Dokumen',
    description: 'Buat draft analisis, laporan, atau dokumen kerja otomatis sesuai kebutuhan.',
    tone: 'sky',
    active: true,
  },
  {
    id: 'bank',
    title: 'Bank Tools Lainnya',
    description: 'Kumpulan alat bantu tambahan untuk mendukung pekerjaan harian TPG.',
    tone: 'teal',
    active: true,
  },
];

export const POPULAR_TOOLS: PopularToolItem[] = [
  {
    id: 'antropometri',
    title: 'Kalkulator Antropometri',
    tab: 'kalkulator',
    subTab: 'imt',
    popular: true,
    active: true,
    tone: 'emerald',
  },
  {
    id: 'analisis-capaian',
    title: 'Generator Analisis Capaian',
    tab: 'generator',
    subTab: 'analisis',
    popular: true,
    active: true,
    tone: 'rose',
  },
  {
    id: 'template-laporan',
    title: 'Template Laporan Program',
    tab: 'template',
    active: true,
    tone: 'violet',
  },
  {
    id: 'rpk-poa',
    title: 'RPK & POA Program Gizi',
    tab: 'perencanaan',
    active: true,
    tone: 'teal',
  },
  {
    id: 'dashboard-monev',
    title: 'Dashboard Monitoring Gizi',
    tab: 'monev',
    active: true,
    tone: 'sky',
  },
  {
    id: 'estimasi-pmt',
    title: 'Estimasi Porsi PMT Lokal',
    tab: 'bank',
    subTab: 'pmt',
    active: true,
    tone: 'amber',
  },
  {
    id: 'checklist-eppgbm',
    title: 'Checklist Validasi e-PPGBM',
    tab: 'bank',
    subTab: 'checklist',
    active: true,
    tone: 'teal',
  },
];

export const DEFAULT_TOOLKIT_CONFIG: ToolkitConfig = {
  categories: TOOLKIT_CATEGORIES.map((c) => ({ ...c, active: c.active !== false })),
  popularTools: POPULAR_TOOLS.map((t) => ({ ...t, active: t.active !== false })),
  customTools: [],
};

export interface ImtResult {
  imt: number;
  category: string;
  severity: 'under' | 'normal' | 'over' | 'obese';
  recommendation: string;
  idealWeight: number;
}

/**
 * Klasifikasi IMT sesuai Kemenkes RI (Permenkes / Pedoman Gizi Seimbang)
 */
export function calculateImtKemenkes(
  weightKg: number,
  heightCm: number,
  gender: 'L' | 'P'
): ImtResult | null {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || weightKg <= 0 || heightCm < 50) {
    return null;
  }
  const heightM = heightCm / 100;
  const imt = weightKg / (heightM * heightM);

  // Berat badan ideal modifikasi Broca
  const brocaFactor = gender === 'L' ? 0.1 : 0.15;
  const base = Math.max(0, heightCm - 100);
  const idealWeight = heightCm <= 150 ? base : base - base * brocaFactor;

  if (imt < 17.0) {
    return {
      imt,
      category: 'Sangat Kurus (Kekurangan BB Tingkat Berat)',
      severity: 'under',
      idealWeight,
      recommendation:
        'Lakukan skrining klinis, evaluasi asupan energi-protein, dan rujuk/intervensi PMT sesuai indikasi.',
    };
  }
  if (imt < 18.5) {
    return {
      imt,
      category: 'Kurus (Kekurangan BB Tingkat Ringan)',
      severity: 'under',
      idealWeight,
      recommendation:
        'Anjurkan peningkatan asupan energi & protein hewani bertahap serta pemantauan BB bulanan.',
    };
  }
  if (imt <= 25.0) {
    return {
      imt,
      category: 'Normal / Ideal',
      severity: 'normal',
      idealWeight,
      recommendation:
        'Pertahankan pola makan Isi Piringku, aktivitas fisik minimal 30 menit/hari, dan hidrasi cukup.',
    };
  }
  if (imt <= 27.0) {
    return {
      imt,
      category: 'Gemuk (Kelebihan BB Tingkat Ringan)',
      severity: 'over',
      idealWeight,
      recommendation:
        'Kurangi gula-garam-lemak berlebih, perbanyak sayur & buah, serta evaluasi aktivitas fisik mingguan.',
    };
  }
  return {
    imt,
    category: 'Obesitas (Kelebihan BB Tingkat Berat)',
    severity: 'obese',
    idealWeight,
    recommendation:
      'Lakukan konseling gizi terstruktur, pemantauan faktor risiko PTM (TD, GDS, profil lipid), dan rujukan kolaboratif.',
  };
}

export interface EnergyResult {
  bmr: number;
  tee: number;
  carbsGram: number;
  proteinGram: number;
  fatGram: number;
}

export function calculateEnergyNeeds(params: {
  weightKg: number;
  heightCm: number;
  ageYears: number;
  gender: 'L' | 'P';
  activityFactor: number;
  stressFactor: number;
  formula: 'mifflin' | 'harris';
}): EnergyResult | null {
  const { weightKg, heightCm, ageYears, gender, activityFactor, stressFactor, formula } = params;
  if (weightKg <= 0 || heightCm <= 0 || ageYears <= 0) return null;

  let bmr: number;
  if (formula === 'mifflin') {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageYears + (gender === 'L' ? 5 : -161);
  } else {
    bmr =
      gender === 'L'
        ? 66.5 + 13.75 * weightKg + 5.003 * heightCm - 6.755 * ageYears
        : 655.1 + 9.563 * weightKg + 1.85 * heightCm - 4.676 * ageYears;
  }

  const tee = Math.max(0, bmr * activityFactor * stressFactor);
  // Proporsi standar gizi seimbang: Karbo 60%, Protein 15%, Lemak 25%
  const carbsGram = (tee * 0.6) / 4;
  const proteinGram = (tee * 0.15) / 4;
  const fatGram = (tee * 0.25) / 9;

  return { bmr, tee, carbsGram, proteinGram, fatGram };
}

/**
 * Kebutuhan cairan harian (Holliday-Segar)
 */
export function calculateFluidHollidaySegar(weightKg: number): number | null {
  if (!Number.isFinite(weightKg) || weightKg <= 0) return null;
  if (weightKg <= 10) return weightKg * 100;
  if (weightKg <= 20) return 1000 + (weightKg - 10) * 50;
  return 1500 + (weightKg - 20) * 20;
}

export function escapeHtmlText(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadWordDocument(filename: string, title: string, plainTextBody: string) {
  const safeTitle = escapeHtmlText(title);
  const safeBody = escapeHtmlText(plainTextBody)
    .split('\n')
    .map((line) => (line.trim() ? `<p style="margin:0 0 8px 0;">${line}</p>` : '<br/>'))
    .join('');
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${safeTitle}</title>
</head>
<body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5;color:#111827;">
<h2 style="color:#0f766e;margin-bottom:12px;">${safeTitle}</h2>
${safeBody}
<hr style="margin-top:24px;border:none;border-top:1px solid #cbd5e1;" />
<p style="font-size:9pt;color:#64748b;">Dibuat dengan Toolkit Program Gizi Puskesmas — Sahabat Tenaga Pelaksana Gizi</p>
</body>
</html>`;
  triggerFileDownload(
    filename.endsWith('.doc') ? filename : `${filename}.doc`,
    `\ufeff${html}`,
    'application/msword'
  );
}
