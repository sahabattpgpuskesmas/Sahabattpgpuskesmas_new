'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BarChart3,
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import {
  calculateEnergyNeeds,
  calculateFluidHollidaySegar,
  calculateImtKemenkes,
  downloadWordDocument,
  triggerFileDownload,
} from '@/lib/toolkit-tools';
import { formatCurrencyIDR } from '@/lib/download-helper';

// ============================================================
// 1. KALKULATOR GIZI
// ============================================================
export function KalkulatorGiziPanel({ initialSubTab }: { initialSubTab?: string }) {
  const { notify } = useAppStore();
  const [subTab, setSubTab] = useState<'imt' | 'energi' | 'cairan'>(
    initialSubTab === 'energi' || initialSubTab === 'cairan' ? initialSubTab : 'imt'
  );

  // IMT State
  const [gender, setGender] = useState<'L' | 'P'>('P');
  const [weight, setWeight] = useState('56');
  const [height, setHeight] = useState('158');

  // Energi State
  const [age, setAge] = useState('28');
  const [formula, setFormula] = useState<'mifflin' | 'harris'>('mifflin');
  const [activity, setActivity] = useState('1.55');
  const [stress, setStress] = useState('1.0');

  // Cairan State
  const [fluidWeight, setFluidWeight] = useState('14');

  const imtResult = useMemo(
    () => calculateImtKemenkes(Number(weight), Number(height), gender),
    [weight, height, gender]
  );

  const energyResult = useMemo(
    () =>
      calculateEnergyNeeds({
        weightKg: Number(weight),
        heightCm: Number(height),
        ageYears: Number(age),
        gender,
        activityFactor: Number(activity),
        stressFactor: Number(stress),
        formula,
      }),
    [weight, height, age, gender, activity, stress, formula]
  );

  const fluidMl = useMemo(() => calculateFluidHollidaySegar(Number(fluidWeight)), [fluidWeight]);

  const copySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify({ type: 'success', title: 'Hasil perhitungan berhasil disalin!' });
    } catch {
      notify({ type: 'info', title: 'Salin hasil secara manual dari kartu hasil.' });
    }
  };

  const severityBadge = {
    under: 'bg-amber-100 text-amber-900 ring-amber-200',
    normal: 'bg-emerald-100 text-emerald-900 ring-emerald-200',
    over: 'bg-orange-100 text-orange-900 ring-orange-200',
    obese: 'bg-rose-100 text-rose-900 ring-rose-200',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'imt' as const, label: 'IMT & Berat Ideal' },
          { id: 'energi' as const, label: 'Kebutuhan Energi & Makro' },
          { id: 'cairan' as const, label: 'Kebutuhan Cairan (Anak)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              subTab === t.id
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'imt' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-6">
            <h4 className="font-display text-sm font-bold text-slate-900">
              Data Antropometri Pasien
            </h4>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Jenis Kelamin</label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['L', 'P'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      gender === g
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {g === 'L' ? 'Laki-laki' : 'Perempuan'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Berat Badan (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Tinggi Badan (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  min="50"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setWeight('');
                setHeight('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Angka
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 lg:col-span-6">
            {imtResult ? (
              <>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Hasil Interpretasi Kemenkes RI
                  </p>
                  <div className="mt-3 flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-4xl font-extrabold text-[#0E3B49] tabular-nums">
                      {imtResult.imt.toFixed(1)}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">kg/m²</span>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ring-1 ${severityBadge[imtResult.severity]}`}
                    >
                      {imtResult.category}
                    </span>
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-slate-700">
                    <strong>Berat Badan Ideal (estimasi Broca):</strong>{' '}
                    <span className="font-bold tabular-nums text-emerald-900">
                      {imtResult.idealWeight.toFixed(1)} kg
                    </span>
                  </p>
                  <div className="mt-3 rounded-xl border border-emerald-200/80 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                    <strong>Saran Tindak Lanjut:</strong> {imtResult.recommendation}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      copySummary(
                        `IMT: ${imtResult.imt.toFixed(1)} kg/m² (${imtResult.category})\nBB: ${weight} kg | TB: ${height} cm | BBI: ${imtResult.idealWeight.toFixed(1)} kg\nSaran: ${imtResult.recommendation}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Salin Hasil
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-600">
                Masukkan berat badan (kg) dan tinggi badan (cm) yang valid untuk melihat interpretasi status gizi.
              </p>
            )}
          </div>
        </div>
      )}

      {subTab === 'energi' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-6">
            <h4 className="font-display text-sm font-bold text-slate-900">
              Parameter Kebutuhan Energi
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Rumus BMR</label>
                <select
                  value={formula}
                  onChange={(e) => setFormula(e.target.value as 'mifflin' | 'harris')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
                >
                  <option value="mifflin">Mifflin-St Jeor</option>
                  <option value="harris">Harris-Benedict</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Usia (tahun)</label>
                <input
                  type="number"
                  min="1"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Berat (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Tinggi (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Faktor Aktivitas</label>
                <select
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="1.2">Bedrest / Sangat Ringan (1.2)</option>
                  <option value="1.375">Ringan (1.375)</option>
                  <option value="1.55">Sedang (1.55)</option>
                  <option value="1.725">Berat (1.725)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Faktor Stres</label>
                <select
                  value={stress}
                  onChange={(e) => setStress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="1.0">Normal (1.0)</option>
                  <option value="1.1">Infeksi Ringan (1.1)</option>
                  <option value="1.2">Demam / Pasca Operasi (1.2)</option>
                  <option value="1.3">Pemulihan / Stres Sedang (1.3)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 lg:col-span-6 space-y-4">
            {energyResult ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-3.5 border border-emerald-100">
                    <p className="text-[11px] font-semibold text-slate-500">BMR</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                      {Math.round(energyResult.bmr).toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-slate-500">kkal/hari</p>
                  </div>
                  <div className="rounded-xl bg-emerald-600 p-3.5 text-white">
                    <p className="text-[11px] font-semibold text-emerald-100">Total Energi (TEE)</p>
                    <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">
                      {Math.round(energyResult.tee).toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-emerald-100">kkal/hari</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-white p-3 border border-slate-200">
                    <p className="text-[10px] font-bold uppercase text-amber-700">Karbo 60%</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-slate-900 tabular-nums">
                      {Math.round(energyResult.carbsGram)} g
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-slate-200">
                    <p className="text-[10px] font-bold uppercase text-rose-700">Protein 15%</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-slate-900 tabular-nums">
                      {Math.round(energyResult.proteinGram)} g
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-slate-200">
                    <p className="text-[10px] font-bold uppercase text-sky-700">Lemak 25%</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-slate-900 tabular-nums">
                      {Math.round(energyResult.fatGram)} g
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copySummary(
                      `Kebutuhan Energi (${formula === 'mifflin' ? 'Mifflin-St Jeor' : 'Harris-Benedict'})\nBMR: ${Math.round(energyResult.bmr)} kkal | TEE: ${Math.round(energyResult.tee)} kkal/hari\nKarbohidrat (60%): ${Math.round(energyResult.carbsGram)} g | Protein (15%): ${Math.round(energyResult.proteinGram)} g | Lemak (25%): ${Math.round(energyResult.fatGram)} g`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin Kebutuhan Energi
                </button>
              </>
            ) : (
              <p className="text-sm text-slate-600">Lengkapi usia, berat, dan tinggi badan untuk menghitung energi harian.</p>
            )}
          </div>
        </div>
      )}

      {subTab === 'cairan' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-5">
            <h4 className="font-display text-sm font-bold text-slate-900">
              Kebutuhan Cairan Harian (Rumus Holliday-Segar)
            </h4>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Berat Badan Anak (kg)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                value={fluidWeight}
                onChange={(e) => setFluidWeight(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              10 kg pertama: 100 mL/kg · 10 kg berikutnya: 50 mL/kg · Setiap kg di atas 20 kg: 20 mL/kg.
            </p>
          </div>
          <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 lg:col-span-7 flex flex-col justify-center">
            {fluidMl !== null ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-800">
                    Total Kebutuhan Cairan / 24 Jam
                  </p>
                  <p className="mt-2 font-display text-4xl font-extrabold text-[#0E3B49] tabular-nums">
                    {Math.round(fluidMl).toLocaleString('id-ID')} mL
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Setara ≈ <strong className="tabular-nums">{(fluidMl / 24).toFixed(0)} mL/jam</strong> atau{' '}
                    <strong className="tabular-nums">{(fluidMl / 200).toFixed(1)} gelas</strong> (200 mL).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copySummary(
                      `Kebutuhan cairan Holliday-Segar (BB ${fluidWeight} kg): ${Math.round(fluidMl)} mL/24 jam (~${(fluidMl / 24).toFixed(0)} mL/jam)`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin Hasil
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-600">Masukkan berat badan anak yang valid.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 2. TEMPLATE & FORMAT
// ============================================================
const BUILTIN_TEMPLATES = [
  {
    id: 'tpl-skdn',
    title: 'Template Rekap SKDN Bulanan Posyandu',
    format: 'CSV',
    desc: 'Format tabel siap buka di Excel untuk menghitung D/S, N/D, dan K/S per Posyandu.',
    filename: 'template-rekap-skdn-posyandu.csv',
    content:
      'No,Nama Posyandu,Bulan,S (Jumlah Balita),K (Punya KMS/KIA),D (Ditimbang),N (Naik BB),BGM,D/S (%),N/D (%),Keterangan\n1,Posyandu Melati,Januari,80,78,70,56,1,87.5,80.0,Data contoh\n2,Posyandu Mawar,Januari,65,64,55,44,0,84.6,80.0,Data contoh\n',
  },
  {
    id: 'tpl-pmt',
    title: 'Format Monitoring Distribusi PMT Lokal',
    format: 'CSV',
    desc: 'Daftar hadir, jumlah porsi, BB awal/akhir, serta kepatuhan konsumsi sasaran PMT.',
    filename: 'template-monitoring-pmt-lokal.csv',
    content:
      'No,Nama Sasaran,Kategori (Balita/Bumil KEK),Desa/Kelurahan,BB Awal (kg),TB/PB Awal (cm),Hari Ke-,Porsi Diterima,Dihabiskan (Ya/Tidak),BB Evaluasi (kg),Catatan\n1,Contoh Balita A,Balita,Kelurahan A,9.2,78.5,14,14,Ya,9.5,Nafsu makan baik\n',
  },
  {
    id: 'tpl-rpk',
    title: 'Template RPK & POA Program Gizi',
    format: 'CSV',
    desc: 'Matriks Rencana Pelaksanaan Kegiatan (RPK) tahunan lengkap dengan jadwal & anggaran.',
    filename: 'template-rpk-poa-gizi.csv',
    content:
      'No,Program/Kegiatan,Tujuan,Sasaran,Target,Waktu Pelaksanaan,Lokasi,Sumber Dana,Estimasi Anggaran (Rp),Penanggung Jawab\n1,PMT Lokal Balita Gizi Kurang,Meningkatkan status gizi,Balita Gizi Kurang,25 Balita,Triwulan I-IV,Wilayah Puskesmas,BOK,45000000,TPG Puskesmas\n2,Validasi Data e-PPGBM,Meningkatkan kualitas data,Operator & Kader,100%,Setiap Bulan,Puskesmas,BOK,2500000,TPG Puskesmas\n',
  },
  {
    id: 'tpl-laporan',
    title: 'Kerangka Laporan Bulanan Program Gizi',
    format: 'DOC',
    desc: 'Draft laporan Word siap edit mencakup pendahuluan, capaian, masalah, dan RTL.',
    filename: 'template-laporan-bulanan-program-gizi.doc',
    content: `LAPORAN BULANAN PROGRAM GIZI PUSKESMAS
Puskesmas : [Nama Puskesmas]
Bulan / Tahun : [Bulan Tahun]
Pelaksana : [Nama TPG / NIP]

1. PENDAHULUAN
Uraikan singkat gambaran pelaksanaan pelayanan gizi bulan berjalan.

2. CAPAIAN INDIKATOR UTAMA
- Cakupan D/S : ...%
- Cakupan ASI Eksklusif : ...%
- Cakupan Vitamin A : ...%
- Ibu Hamil KEK mendapat PMT : ...%
- Balita Gizi Kurang mendapat PMT : ...%

3. KENDALA / HAMBATAN
Tuliskan kendala lapangan yang ditemukan.

4. RENCANA TINDAK LANJUT (RTL)
Tuliskan langkah perbaikan, sasaran, waktu pelaksanaan, dan penanggung jawab.`,
  },
];

export function TemplateFormatPanel() {
  const { state, requestDocumentDownload, notify } = useAppStore();

  const handleDownloadTemplate = (tpl: (typeof BUILTIN_TEMPLATES)[number]) => {
    if (tpl.format === 'DOC') {
      downloadWordDocument(tpl.filename, tpl.title, tpl.content);
    } else {
      triggerFileDownload(tpl.filename, `\ufeff${tpl.content}`, 'text/csv;charset=utf-8;');
    }
    notify({
      type: 'success',
      title: `Template "${tpl.title}" diunduh!`,
      description: 'Silakan sesuaikan isinya dengan kondisi Puskesmas Anda.',
    });
  };

  const portalTemplates = state.documents
    .filter((d) => d.published)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {BUILTIN_TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
                  {tpl.format === 'CSV' ? (
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" />
                  )}
                  {tpl.format === 'CSV' ? 'Excel / CSV' : 'Word (.doc)'}
                </span>
              </div>
              <h4 className="mt-3 font-display text-sm sm:text-base font-bold text-slate-900">
                {tpl.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{tpl.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDownloadTemplate(tpl)}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Template Siap Pakai
            </button>
          </div>
        ))}
      </div>

      {portalTemplates.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-bold text-slate-900">
              Dokumen &amp; Format Terkait dari Perpustakaan Portal
            </h4>
            <Link
              href="/dokumen"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
            >
              Lihat Semua Dokumen
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {portalTemplates.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-bold text-slate-900">{doc.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {doc.documentType} · {doc.fileFormat} ({doc.fileSize})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => requestDocumentDownload(doc)}
                  className="shrink-0 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Unduh
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 3. PERENCANAAN PROGRAM (RPK & POA)
// ============================================================
interface PlanRow {
  id: string;
  kegiatan: string;
  sasaran: string;
  jadwal: string;
  sumberDana: string;
  anggaran: number;
  pj: string;
}

const DEFAULT_PLAN_ROWS: PlanRow[] = [
  {
    id: 'p1',
    kegiatan: 'Pemberian Makanan Tambahan (PMT) Lokal Balita',
    sasaran: '25 Balita Gizi Kurang',
    jadwal: 'Jan – Jun',
    sumberDana: 'BOK',
    anggaran: 35000000,
    pj: 'TPG Puskesmas',
  },
  {
    id: 'p2',
    kegiatan: 'Sweeping & Distribusi Vitamin A',
    sasaran: 'Seluruh Balita 6–59 Bln',
    jadwal: 'Feb & Agu',
    sumberDana: 'BOK',
    anggaran: 4500000,
    pj: 'Bidan & TPG',
  },
  {
    id: 'p3',
    kegiatan: 'Kelas Edukasi Ibu Hamil & MPASI',
    sasaran: 'Ibu Hamil & Ibu Balita',
    jadwal: 'Triwulan I–IV',
    sumberDana: 'APBD',
    anggaran: 8000000,
    pj: 'Tim Gizi & Promkes',
  },
];

export function PerencanaanProgramPanel() {
  const { notify } = useAppStore();
  const [puskesmas, setPuskesmas] = useState('Puskesmas Contoh');
  const [tahun, setTahun] = useState('2027');
  const [rows, setRows] = useState<PlanRow[]>(DEFAULT_PLAN_ROWS);
  const [newKegiatan, setNewKegiatan] = useState('');
  const [newSasaran, setNewSasaran] = useState('');
  const [newJadwal, setNewJadwal] = useState('Triwulan I');
  const [newSumber, setNewSumber] = useState('BOK');
  const [newAnggaran, setNewAnggaran] = useState('');
  const [newPj, setNewPj] = useState('TPG Puskesmas');

  const totalBudget = rows.reduce((sum, r) => sum + r.anggaran, 0);

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKegiatan.trim()) return;
    setRows((prev) => [
      ...prev,
      {
        id: `plan-${Date.now()}`,
        kegiatan: newKegiatan.trim(),
        sasaran: newSasaran.trim() || '-',
        jadwal: newJadwal.trim() || '-',
        sumberDana: newSumber,
        anggaran: Math.max(0, Number(newAnggaran) || 0),
        pj: newPj.trim() || 'TPG Puskesmas',
      },
    ]);
    setNewKegiatan('');
    setNewSasaran('');
    setNewAnggaran('');
  };

  const handleExportCsv = () => {
    const header = 'No,Kegiatan,Sasaran,Jadwal,Sumber Dana,Anggaran (Rp),PJ\n';
    const body = rows
      .map(
        (r, i) =>
          `${i + 1},"${r.kegiatan.replace(/"/g, '""')}","${r.sasaran.replace(/"/g, '""')}","${r.jadwal}",${r.sumberDana},${r.anggaran},"${r.pj}"`
      )
      .join('\n');
    triggerFileDownload(
      `RPK-POA-Gizi-${tahun}.csv`,
      `\ufeff${header}${body}\n,,,,Total,${totalBudget},`,
      'text/csv;charset=utf-8;'
    );
    notify({ type: 'success', title: 'RPK & POA berhasil diekspor ke CSV!' });
  };

  const handleExportWord = () => {
    const text = [
      `Puskesmas : ${puskesmas}`,
      `Tahun Anggaran : ${tahun}`,
      `Total Rencana Anggaran : ${formatCurrencyIDR(totalBudget)}`,
      '',
      ...rows.map(
        (r, i) =>
          `${i + 1}. ${r.kegiatan} | Sasaran: ${r.sasaran} | Jadwal: ${r.jadwal} | Sumber: ${r.sumberDana} | Anggaran: ${formatCurrencyIDR(r.anggaran)} | PJ: ${r.pj}`
      ),
    ].join('\n');
    downloadWordDocument(`RPK-POA-Gizi-${tahun}.doc`, `RPK & POA Program Gizi ${tahun}`, text);
    notify({ type: 'success', title: 'Draft RPK & POA berhasil diunduh (.doc)!' });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-amber-950">Nama Puskesmas</label>
          <input
            type="text"
            value={puskesmas}
            onChange={(e) => setPuskesmas(e.target.value)}
            className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-amber-950">Tahun Rencana</label>
          <input
            type="text"
            value={tahun}
            onChange={(e) => setTahun(e.target.value)}
            className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm tabular-nums"
          />
        </div>
      </div>

      <form onSubmit={handleAddRow} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
        <input
          type="text"
          value={newKegiatan}
          onChange={(e) => setNewKegiatan(e.target.value)}
          placeholder="Nama kegiatan baru..."
          className="sm:col-span-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
          required
        />
        <input
          type="text"
          value={newSasaran}
          onChange={(e) => setNewSasaran(e.target.value)}
          placeholder="Sasaran"
          className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
        />
        <input
          type="text"
          value={newJadwal}
          onChange={(e) => setNewJadwal(e.target.value)}
          placeholder="Jadwal"
          className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
        />
        <select
          value={newSumber}
          onChange={(e) => setNewSumber(e.target.value)}
          className="sm:col-span-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs"
        >
          <option value="BOK">BOK</option>
          <option value="APBD">APBD</option>
          <option value="BLUD">BLUD</option>
          <option value="Swadaya">Swadaya</option>
        </select>
        <input
          type="number"
          value={newAnggaran}
          onChange={(e) => setNewAnggaran(e.target.value)}
          placeholder="Rp"
          className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm tabular-nums"
        />
        <input
          type="hidden"
          value={newPj}
          onChange={(e) => setNewPj(e.target.value)}
        />
        <button
          type="submit"
          className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Baris
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-slate-600">
              <th className="px-4 py-3 font-semibold">Kegiatan</th>
              <th className="px-3 py-3 font-semibold">Sasaran</th>
              <th className="px-3 py-3 font-semibold">Jadwal</th>
              <th className="px-3 py-3 font-semibold">Sumber</th>
              <th className="px-3 py-3 font-semibold text-right">Anggaran</th>
              <th className="px-3 py-3 font-semibold text-right">Hapus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 font-semibold text-slate-900">{r.kegiatan}</td>
                <td className="px-3 py-2.5 text-slate-600">{r.sasaran}</td>
                <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{r.jadwal}</td>
                <td className="px-3 py-2.5 font-semibold text-teal-800">{r.sumberDana}</td>
                <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums">
                  {formatCurrencyIDR(r.anggaran)}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((item) => item.id !== r.id))}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    aria-label="Hapus baris"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 bg-amber-50/60 font-bold text-slate-900">
              <td colSpan={4} className="px-4 py-3 text-right text-xs uppercase tracking-wide">
                Total Estimasi Anggaran ({rows.length} kegiatan)
              </td>
              <td className="px-3 py-3 text-right font-mono text-sm tabular-nums text-amber-900">
                {formatCurrencyIDR(totalBudget)}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-wrap gap-2.5 justify-end">
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Unduh Excel / CSV
        </button>
        <button
          type="button"
          onClick={handleExportWord}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
        >
          <Download className="h-4 w-4" />
          Unduh Draft Word (.doc)
        </button>
      </div>
    </div>
  );
}

// ============================================================
// 4. MONITORING & EVALUASI
// ============================================================
interface IndicatorRow {
  id: string;
  name: string;
  target: number;
  actual: number;
}

const DEFAULT_INDICATORS: IndicatorRow[] = [
  { id: 'ind1', name: 'D/S (Partisipasi Penimbangan Balita)', target: 85, actual: 82 },
  { id: 'ind2', name: 'ASI Eksklusif (0–6 Bulan)', target: 70, actual: 74 },
  { id: 'ind3', name: 'Distribusi Kapsul Vitamin A', target: 90, actual: 93 },
  { id: 'ind4', name: 'TTD Remaja Putri (Sesuai Standar)', target: 75, actual: 64 },
  { id: 'ind5', name: 'Bumil KEK Mendapat PMT', target: 90, actual: 88 },
];

export function MonitoringEvaluasiPanel() {
  const { notify } = useAppStore();
  const [indicators, setIndicators] = useState<IndicatorRow[]>(DEFAULT_INDICATORS);

  const updateValue = (id: string, field: 'target' | 'actual', val: string) => {
    const num = Math.max(0, Math.min(100, Number(val) || 0));
    setIndicators((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: num } : row))
    );
  };

  const achievedCount = indicators.filter((i) => i.actual >= i.target).length;
  const needAction = indicators.filter((i) => i.actual < i.target);

  const analysisText = useMemo(() => {
    const lines = [
      `Ringkasan Monitoring & Evaluasi Program Gizi (${achievedCount}/${indicators.length} indikator tercapai):`,
      '',
      ...indicators.map((i) => {
        const diff = i.actual - i.target;
        const status = diff >= 0 ? 'TERCAPAI' : diff >= -5 ? 'PERLU AKSELERASI' : 'PRIORITAS INTERVENSI';
        return `- ${i.name}: Realisasi ${i.actual}% vs Target ${i.target}% (${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%) — ${status}`;
      }),
      '',
      needAction.length > 0
        ? `Rencana Tindak Lanjut (RTL): Prioritaskan penguatan sweeping, konseling, dan validasi data pada indikator ${needAction.map((n) => n.name).join(', ')}.`
        : 'Seluruh indikator telah mencapai target. Pertahankan mutu layanan dan keberlanjutan pemantauan bulanan.',
    ];
    return lines.join('\n');
  }, [indicators, achievedCount, needAction]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(analysisText);
      notify({ type: 'success', title: 'Analisis & RTL berhasil disalin!' });
    } catch {
      notify({ type: 'info', title: 'Salin analisis dari kotak ringkasan.' });
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4">
          <p className="text-xs font-semibold text-violet-800">Indikator Tercapai</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-violet-950 tabular-nums">
            {achievedCount} / {indicators.length}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
          <p className="text-xs font-semibold text-amber-800">Perlu Tindak Lanjut</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-amber-950 tabular-nums">
            {needAction.length} indikator
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-xs font-semibold text-emerald-800">Rata-rata Realisasi</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-950 tabular-nums">
            {Math.round(indicators.reduce((s, i) => s + i.actual, 0) / Math.max(1, indicators.length))}%
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {indicators.map((ind) => {
          const diff = ind.actual - ind.target;
          const isOk = diff >= 0;
          const isWarn = diff < 0 && diff >= -5;
          return (
            <div key={ind.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-slate-900">{ind.name}</p>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOk ? 'bg-emerald-500' : isWarn ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, ind.actual))}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="text-[11px] font-semibold text-slate-500">
                    Target %
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={ind.target}
                      onChange={(e) => updateValue(ind.id, 'target', e.target.value)}
                      className="ml-1 w-14 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold tabular-nums text-slate-900"
                    />
                  </label>
                  <label className="text-[11px] font-semibold text-slate-500">
                    Capai %
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={ind.actual}
                      onChange={(e) => updateValue(ind.id, 'actual', e.target.value)}
                      className="ml-1 w-14 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold tabular-nums text-slate-900"
                    />
                  </label>
                  <span
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold whitespace-nowrap ${
                      isOk
                        ? 'bg-emerald-50 text-emerald-800'
                        : isWarn
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {isOk ? 'Tercapai' : isWarn ? 'Mendekati' : 'Prioritas'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-violet-200 bg-violet-50/40 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-violet-950">
            Analisis Otomatis &amp; Rencana Tindak Lanjut (RTL)
          </h4>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-800 hover:bg-violet-50"
            >
              <Copy className="h-3.5 w-3.5" />
              Salin
            </button>
            <button
              type="button"
              onClick={() =>
                downloadWordDocument(
                  'analisis-monev-gizi.doc',
                  'Analisis Capaian & RTL Program Gizi',
                  analysisText
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Word
            </button>
          </div>
        </div>
        <pre className="whitespace-pre-wrap rounded-xl bg-white p-4 font-sans text-xs leading-relaxed text-slate-700 border border-violet-100">
          {analysisText}
        </pre>
      </div>
    </div>
  );
}

// ============================================================
// 5. GENERATOR DOKUMEN
// ============================================================
export function GeneratorDokumenPanel({ initialSubTab }: { initialSubTab?: string }) {
  const { notify } = useAppStore();
  const [docType, setDocType] = useState<'laporan' | 'analisis' | 'undangan'>(
    initialSubTab === 'analisis' || initialSubTab === 'undangan' ? initialSubTab : 'laporan'
  );
  const [puskesmas, setPuskesmas] = useState('UPTD Puskesmas ...');
  const [title, setTitle] = useState('Pelaksanaan Pemantauan Pertumbuhan & PMT Lokal');
  const [period, setPeriod] = useState('Desember 2026');
  const [author, setAuthor] = useState('Tenaga Pelaksana Gizi');
  const [location, setLocation] = useState('Aula Puskesmas / Posyandu');
  const [summary, setSummary] = useState(
    'Kegiatan berjalan lancar dengan partisipasi aktif kader dan sasaran balita/ibu hamil.'
  );
  const [followUp, setFollowUp] = useState(
    'Melakukan kunjungan rumah pada sasaran yang belum hadir serta validasi data e-PPGBM.'
  );

  const generatedText = useMemo(() => {
    if (docType === 'undangan') {
      return `UNDANGAN KEGIATAN PROGRAM GIZI
${puskesmas}

Perihal : Undangan ${title}
Periode / Tanggal : ${period}
Tempat : ${location}

Yth. Bapak/Ibu Lintas Sektor / Kader Posyandu
di Tempat

Dengan hormat, dalam rangka penguatan pelayanan gizi masyarakat di wilayah kerja ${puskesmas}, kami mengundang Bapak/Ibu untuk hadir pada kegiatan "${title}" yang akan dilaksanakan pada ${period} bertempat di ${location}.

Agenda singkat: ${summary}

Tindak lanjut yang diharapkan: ${followUp}

Demikian undangan ini kami sampaikan. Atas perhatian dan kehadirannya kami ucapkan terima kasih.

Hormat kami,
${author}
${puskesmas}`;
    }

    if (docType === 'analisis') {
      return `ANALISIS CAPAIAN PROGRAM GIZI
${puskesmas} — Periode ${period}

1. FOKUS ANALISIS
${title}

2. RINGKASAN HASIL & TEMUAN
${summary}

3. AKAR MASALAH & KENDALA
Diperlukan penguatan koordinasi kader, ketepatan waktu pelaporan, serta edukasi gizi berkelanjutan di tingkat keluarga.

4. RENCANA TINDAK LANJUT (RTL)
${followUp}

Disusun oleh,
${author}`;
    }

    return `LAPORAN KEGIATAN PROGRAM GIZI
${puskesmas}

Judul Kegiatan : ${title}
Waktu / Periode : ${period}
Lokasi : ${location}
Pelaksana : ${author}

A. URAIAN KEGIATAN
${summary}

B. HASIL & EVALUASI
Pelaksanaan kegiatan telah terdokumentasi dengan baik dan mendukung indikator kinerja program gizi Puskesmas.

C. RENCANA TINDAK LANJUT
${followUp}

Dilaporkan oleh,
${author}
${puskesmas}`;
  }, [docType, puskesmas, title, period, author, location, summary, followUp]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedText);
      notify({ type: 'success', title: 'Draft dokumen berhasil disalin!' });
    } catch {
      notify({ type: 'info', title: 'Salin draft secara manual dari kotak pratinjau.' });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'laporan' as const, label: 'Laporan' },
            { id: 'analisis' as const, label: 'Analisis Capaian' },
            { id: 'undangan' as const, label: 'Surat Undangan' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDocType(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                docType === item.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-sky-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">Nama Puskesmas</label>
          <input
            type="text"
            value={puskesmas}
            onChange={(e) => setPuskesmas(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Judul / Topik</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Periode / Tanggal</label>
            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Pelaksana / Penulis</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Lokasi</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Ringkasan Hasil / Agenda</label>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Rencana Tindak Lanjut</label>
          <textarea
            rows={2}
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-sky-200 bg-sky-50/40 p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-200/70">
          <h4 className="font-display text-sm font-bold text-sky-950">
            Pratinjau Draft Otomatis
          </h4>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-50"
            >
              <Copy className="h-3.5 w-3.5" />
              Salin
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak
            </button>
            <button
              type="button"
              onClick={() =>
                downloadWordDocument(`draft-${docType}-gizi.doc`, title, generatedText)
              }
              className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Word
            </button>
          </div>
        </div>
        <pre className="mt-4 flex-1 whitespace-pre-wrap rounded-xl border border-sky-100 bg-white p-5 font-sans text-xs sm:text-sm leading-relaxed text-slate-800">
          {generatedText}
        </pre>
      </div>
    </div>
  );
}

// ============================================================
// 6. BANK TOOLS LAINNYA
// ============================================================
const URT_DATA = [
  { food: 'Nasi Putih', urt: '1 gelas / 3/4 centong besar', gram: 100, note: '≈ 175 kkal' },
  { food: 'Telur Ayam', urt: '1 butir ukuran sedang', gram: 55, note: 'Protein hewani' },
  { food: 'Daging Ayam Tanpa Kulit', urt: '1 potong sedang', gram: 40, note: '≈ 7 g protein' },
  { food: 'Ikan Segar', urt: '1 potong sedang', gram: 40, note: '≈ 7 g protein' },
  { food: 'Tempe', urt: '2 potong sedang', gram: 50, note: 'Protein nabati' },
  { food: 'Tahu', urt: '1 biji besar', gram: 110, note: 'Protein nabati' },
  { food: 'Minyak Goreng', urt: '1 sendok teh', gram: 5, note: '≈ 50 kkal' },
  { food: 'Gula Pasir', urt: '1 sendok makan', gram: 13, note: '≈ 50 kkal' },
  { food: 'Sayuran Matang', urt: '1 mangkok kecil', gram: 100, note: '≈ 25 kkal' },
];

const EPPGBM_CHECKLIST = [
  'Identitas NIK, nama lengkap, tanggal lahir, dan jenis kelamin balita sudah valid.',
  'Tanggal pengukuran sesuai bulan berjalan dan tidak mendahului tanggal lahir.',
  'Berat badan (kg) dan tinggi/panjang badan (cm) sudah dicek satuan & outlier-nya.',
  'Cara ukur terlentang (PB) vs berdiri (TB) sudah sesuai usia (< 24 bln vs ≥ 24 bln).',
  'Data balita tidak naik BB (T), BGM, dan risiko stunting sudah diverifikasi ulang.',
  'Data pemberian PMT, Vitamin A, dan ASI Eksklusif sudah diperbarui.',
];

export function BankToolsLainnyaPanel({ initialSubTab }: { initialSubTab?: string }) {
  const [subTab, setSubTab] = useState<'urt' | 'pmt' | 'checklist'>(
    initialSubTab === 'pmt' || initialSubTab === 'checklist' ? initialSubTab : 'urt'
  );
  const [targets, setTargets] = useState('25');
  const [days, setDays] = useState('56');
  const [costPerPortion, setCostPerPortion] = useState('16500');
  const [checked, setChecked] = useState<boolean[]>(() => EPPGBM_CHECKLIST.map(() => false));

  const totalPortions = Math.max(0, Number(targets) || 0) * Math.max(0, Number(days) || 0);
  const totalCost = totalPortions * Math.max(0, Number(costPerPortion) || 0);
  const checkedCount = checked.filter(Boolean).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'urt' as const, label: 'Konversi URT ↔ Gram', icon: <Utensils className="h-3.5 w-3.5" /> },
          { id: 'pmt' as const, label: 'Estimasi Porsi PMT Lokal', icon: <Calculator className="h-3.5 w-3.5" /> },
          { id: 'checklist' as const, label: 'Checklist Validasi e-PPGBM', icon: <ClipboardCheck className="h-3.5 w-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              subTab === t.id
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'urt' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-teal-50/60 text-teal-950">
                <th className="px-4 py-3 font-semibold">Bahan Makanan</th>
                <th className="px-4 py-3 font-semibold">Ukuran Rumah Tangga (URT)</th>
                <th className="px-4 py-3 font-semibold text-right">Berat (gram)</th>
                <th className="px-4 py-3 font-semibold">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {URT_DATA.map((item) => (
                <tr key={item.food}>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">{item.food}</td>
                  <td className="px-4 py-2.5 text-slate-700">{item.urt}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-teal-800 tabular-nums">
                    {item.gram} g
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'pmt' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Jumlah Sasaran</label>
              <input
                type="number"
                min="1"
                value={targets}
                onChange={(e) => setTargets(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Lama Hari (HMA)</label>
              <input
                type="number"
                min="1"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Biaya / Porsi (Rp)</label>
              <input
                type="number"
                min="1000"
                step="500"
                value={costPerPortion}
                onChange={(e) => setCostPerPortion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="lg:col-span-5 rounded-2xl border border-teal-200 bg-teal-50/60 p-5 flex flex-col justify-center">
            <p className="text-xs font-semibold text-teal-800">Total Kebutuhan PMT Lokal</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#0E3B49] tabular-nums">
              {totalPortions.toLocaleString('id-ID')} porsi
            </p>
            <p className="mt-1 text-sm font-bold text-teal-900 tabular-nums">
              Estimasi Anggaran: {formatCurrencyIDR(totalCost)}
            </p>
          </div>
        </div>
      )}

      {subTab === 'checklist' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                Checklist Kualitas Data Sebelum Unggah e-PPGBM
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {checkedCount} dari {EPPGBM_CHECKLIST.length} poin sudah diperiksa
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChecked(EPPGBM_CHECKLIST.map(() => false))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi
            </button>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600 transition-all"
              style={{ width: `${(checkedCount / EPPGBM_CHECKLIST.length) * 100}%` }}
            />
          </div>
          <ul className="space-y-2.5">
            {EPPGBM_CHECKLIST.map((item, idx) => (
              <li key={item}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 hover:bg-teal-50/40">
                  <input
                    type="checkbox"
                    checked={checked[idx]}
                    onChange={() =>
                      setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                    }
                    className="mt-0.5 h-4 w-4 accent-teal-600"
                  />
                  <span
                    className={`text-xs sm:text-sm ${
                      checked[idx] ? 'line-through text-slate-400' : 'text-slate-800'
                    }`}
                  >
                    {item}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {checkedCount === EPPGBM_CHECKLIST.length && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Data siap diunggah dan dilaporkan ke sistem e-PPGBM!
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Re-export icons helper label metadata
export const TOOLKIT_PANEL_ICONS = {
  kalkulator: Calculator,
  template: FileText,
  perencanaan: Calendar,
  monev: BarChart3,
  generator: Sparkles,
  bank: AlertCircle,
};
