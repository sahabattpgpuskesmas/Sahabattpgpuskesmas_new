'use client';

import React, { Suspense, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Flame,
  LayoutGrid,
  MousePointerClick,
  Settings,
  Star,
  Target,
  Wand2,
  Workflow,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import {
  DEFAULT_TOOLKIT_CONFIG,
  ToolkitTabId,
} from '@/lib/toolkit-tools';
import { sanitizeHref } from '@/lib/article-doc-parser';
import {
  BankToolsLainnyaPanel,
  GeneratorDokumenPanel,
  KalkulatorGiziPanel,
  MonitoringEvaluasiPanel,
  PerencanaanProgramPanel,
  TemplateFormatPanel,
} from '@/components/toolkit/ToolkitPanels';

const CARD_STYLES = {
  emerald: {
    bg: 'bg-[#E9FAF2]',
    border: 'border-emerald-200/80',
    activeRing: 'ring-2 ring-emerald-500 border-emerald-400 shadow-md',
    iconBg: 'bg-emerald-500/15 text-emerald-700',
    arrow: 'text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white border-emerald-300',
    icon: <Calculator className="h-7 w-7" aria-hidden="true" />,
  },
  rose: {
    bg: 'bg-[#FDF0F4]',
    border: 'border-rose-200/80',
    activeRing: 'ring-2 ring-rose-500 border-rose-400 shadow-md',
    iconBg: 'bg-rose-500/15 text-rose-600',
    arrow: 'text-rose-700 group-hover:bg-rose-600 group-hover:text-white border-rose-300',
    icon: <FileText className="h-7 w-7" aria-hidden="true" />,
  },
  amber: {
    bg: 'bg-[#FEF9E7]',
    border: 'border-amber-200/90',
    activeRing: 'ring-2 ring-amber-500 border-amber-400 shadow-md',
    iconBg: 'bg-amber-500/15 text-amber-600',
    arrow: 'text-amber-700 group-hover:bg-amber-600 group-hover:text-white border-amber-300',
    icon: <Calendar className="h-7 w-7" aria-hidden="true" />,
  },
  violet: {
    bg: 'bg-[#F3EEFD]',
    border: 'border-violet-200/80',
    activeRing: 'ring-2 ring-violet-500 border-violet-400 shadow-md',
    iconBg: 'bg-violet-500/15 text-violet-700',
    arrow: 'text-violet-700 group-hover:bg-violet-600 group-hover:text-white border-violet-300',
    icon: <BarChart3 className="h-7 w-7" aria-hidden="true" />,
  },
  sky: {
    bg: 'bg-[#EAF5FE]',
    border: 'border-sky-200/80',
    activeRing: 'ring-2 ring-sky-500 border-sky-400 shadow-md',
    iconBg: 'bg-sky-500/15 text-sky-700',
    arrow: 'text-sky-700 group-hover:bg-sky-600 group-hover:text-white border-sky-300',
    icon: <Wand2 className="h-7 w-7" aria-hidden="true" />,
  },
  teal: {
    bg: 'bg-[#EAF9F0]',
    border: 'border-teal-200/80',
    activeRing: 'ring-2 ring-teal-500 border-teal-400 shadow-md',
    iconBg: 'bg-teal-500/15 text-teal-700',
    arrow: 'text-teal-700 group-hover:bg-teal-600 group-hover:text-white border-teal-300',
    icon: <Briefcase className="h-7 w-7" aria-hidden="true" />,
  },
};

const POPULAR_ICON_MAP: Record<string, React.ReactNode> = {
  antropometri: <Calculator className="h-5 w-5" aria-hidden="true" />,
  'analisis-capaian': <Target className="h-5 w-5" aria-hidden="true" />,
  'template-laporan': <FileText className="h-5 w-5" aria-hidden="true" />,
  'rpk-poa': <Calendar className="h-5 w-5" aria-hidden="true" />,
  'dashboard-monev': <BarChart3 className="h-5 w-5" aria-hidden="true" />,
  'estimasi-pmt': <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />,
  'checklist-eppgbm': <CheckCircle2 className="h-5 w-5" aria-hidden="true" />,
};

const POPULAR_TONE_BG = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  rose: 'bg-rose-50 text-rose-600 border-rose-200/70',
  violet: 'bg-violet-50 text-violet-700 border-violet-200/70',
  teal: 'bg-teal-50 text-teal-700 border-teal-200/70',
  sky: 'bg-sky-50 text-sky-700 border-sky-200/70',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/70',
};

const VALID_TABS: ToolkitTabId[] = [
  'kalkulator',
  'template',
  'perencanaan',
  'monev',
  'generator',
  'bank',
];

function ToolkitContent({ initialTab }: { initialTab: ToolkitTabId }) {
  const { state } = useAppStore();
  const toolkitConfig = state.toolkitConfig || DEFAULT_TOOLKIT_CONFIG;
  const visibleCategories = toolkitConfig.categories.filter((c) => c.active !== false);
  const categoriesList = visibleCategories.length > 0 ? visibleCategories : DEFAULT_TOOLKIT_CONFIG.categories;
  const visiblePopularTools = toolkitConfig.popularTools.filter((t) => t.active !== false);
  const activeCustomTools = toolkitConfig.customTools.filter((t) => t.active);

  const [activeTab, setActiveTab] = useState<ToolkitTabId>(
    categoriesList.some((c) => c.id === initialTab) ? initialTab : categoriesList[0].id
  );
  const [subTabKey, setSubTabKey] = useState<string | undefined>(undefined);
  const [panelVersion, setPanelVersion] = useState(0);

  const workspaceRef = useRef<HTMLElement>(null);
  const popularScrollRef = useRef<HTMLDivElement>(null);

  const openTool = (tab: ToolkitTabId, subTab?: string) => {
    setActiveTab(tab);
    setSubTabKey(subTab);
    setPanelVersion((v) => v + 1);
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const scrollPopular = (direction: 'left' | 'right') => {
    const el = popularScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction === 'left' ? -280 : 280, behavior: 'smooth' });
  };

  const activeCategory = categoriesList.find((c) => c.id === activeTab) || categoriesList[0];
  const categoryCustomTools = activeCustomTools.filter((t) => t.categoryId === activeCategory.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">›</span>
        <span className="font-semibold text-teal-800">Toolkit Program Gizi Puskesmas</span>
      </nav>

      {/* Main Split Layout: Left Hero + 6 Category Cards | Right Manfaat + Alur Penggunaan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 space-y-7">
          {/* Hero Banner matching reference mockup */}
          <section className="relative overflow-hidden rounded-3xl border border-teal-200/70 bg-[#DFF7F2] shadow-xs min-h-[240px] sm:min-h-[260px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/toolkit-hero-banner.jpg"
              alt="Ilustrasi Tenaga Pelaksana Gizi menggunakan Toolkit Program Gizi Puskesmas"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-95"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#DFF7F2] via-[#DFF7F2]/92 sm:via-[#DFF7F2]/80 to-transparent" />
            <div className="relative z-10 max-w-md p-6 sm:p-9">
              <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-[1.15] text-[#0E3B49]">
                Toolkit Program Gizi{' '}
                <span className="relative inline-block">
                  Puskesmas
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-amber-300/80"
                  />
                </span>
              </h1>
              <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-700">
                Kumpulan alat bantu praktis untuk mendukung perencanaan, pelaksanaan, monitoring, dan evaluasi program gizi di Puskesmas.
              </p>
            </div>
          </section>

          {/* 6 Category Cards */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg sm:text-xl font-extrabold text-[#0E3B49]">
                <LayoutGrid className="h-5 w-5 text-teal-600" aria-hidden="true" />
                <span>Pilih Tools Sesuai Kebutuhanmu</span>
              </h2>
              <button
                type="button"
                onClick={() => openTool(activeTab)}
                className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900"
              >
                <span>Lihat Semua Tools</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {categoriesList.map((cat) => {
                const style = CARD_STYLES[cat.tone];
                const isActive = activeTab === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => openTool(cat.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-4 sm:p-5 text-left transition-all ${style.bg} ${
                      isActive ? style.activeRing : `${style.border} hover:-translate-y-0.5 hover:shadow-sm`
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${style.iconBg}`}
                      >
                        {style.icon}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm sm:text-base font-extrabold leading-snug text-[#0E3B49]">
                          {cat.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {cat.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full border bg-white/80 transition-colors ${style.arrow}`}
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT SIDEBAR: Manfaat Toolkit & Alur Penggunaan */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-[#EDFBF4] to-[#F7FBF8] p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base sm:text-lg font-extrabold text-[#0E3B49]">
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>Manfaat Toolkit</span>
            </h2>
            <ul className="mt-4 space-y-3 text-xs sm:text-sm font-medium text-slate-700">
              {[
                'Mempercepat penyusunan dokumen kerja',
                'Memudahkan analisis dan pelaporan',
                'Meningkatkan akurasi dan kesesuaian standar',
                'Hemat waktu dan lebih efisien',
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base sm:text-lg font-extrabold text-[#0E3B49]">
              <Workflow className="h-5 w-5 text-teal-600" aria-hidden="true" />
              <span>Alur Penggunaan</span>
            </h2>
            <ol className="mt-4 space-y-3">
              {[
                { num: 1, text: 'Pilih jenis tools sesuai kebutuhan', icon: <MousePointerClick className="h-4 w-4 text-teal-700" /> },
                { num: 2, text: 'Isi data atau unduh template', icon: <FileSpreadsheet className="h-4 w-4 text-teal-700" /> },
                { num: 3, text: 'Sesuaikan dengan kondisi Puskesmas', icon: <Settings className="h-4 w-4 text-teal-700" /> },
                { num: 4, text: 'Simpan, unduh, atau cetak hasilnya', icon: <Download className="h-4 w-4 text-teal-700" /> },
              ].map((step) => (
                <li
                  key={step.num}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-600 font-display text-xs font-extrabold text-white tabular-nums">
                    {step.num}
                  </span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50">
                    {step.icon}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                    {step.text}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>

      {/* Tools Populer Strip matching reference mockup */}
      <section className="space-y-3.5">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#0E3B49]">
          <Flame className="h-5 w-5 fill-orange-400 text-orange-500" aria-hidden="true" />
          <span>Tools Populer</span>
        </h2>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollPopular('left')}
            className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-teal-50 hover:text-teal-700"
            aria-label="Geser tools populer ke kiri"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            ref={popularScrollRef}
            className="flex flex-1 gap-3.5 overflow-x-auto pb-2 pt-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {visiblePopularTools.map((tool) => {
              const iconNode = POPULAR_ICON_MAP[tool.id] || <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />;
              const safeExtUrl = sanitizeHref(tool.externalUrl);
              if (safeExtUrl) {
                return (
                  <a
                    key={tool.id}
                    href={safeExtUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative flex min-w-[205px] shrink-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-xs hover:border-teal-300 hover:shadow-sm transition-all"
                  >
                    {tool.popular && (
                      <span className="absolute -top-2 right-3 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                        Populer
                      </span>
                    )}
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${POPULAR_TONE_BG[tool.tone]}`}
                    >
                      {iconNode}
                    </span>
                    <span className="text-xs sm:text-sm font-bold leading-snug text-[#0E3B49] flex items-center gap-1">
                      <span>{tool.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                    </span>
                  </a>
                );
              }
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => openTool(tool.tab, tool.subTab)}
                  className="relative flex min-w-[205px] shrink-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-xs hover:border-teal-300 hover:shadow-sm transition-all"
                >
                  {tool.popular && (
                    <span className="absolute -top-2 right-3 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      Populer
                    </span>
                  )}
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${POPULAR_TONE_BG[tool.tone]}`}
                  >
                    {iconNode}
                  </span>
                  <span className="text-xs sm:text-sm font-bold leading-snug text-[#0E3B49]">
                    {tool.title}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollPopular('right')}
            className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-teal-50 hover:text-teal-700"
            aria-label="Geser tools populer ke kanan"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Active Interactive Tool Workspace */}
      <section
        ref={workspaceRef}
        className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${CARD_STYLES[activeCategory.tone].iconBg}`}
            >
              {CARD_STYLES[activeCategory.tone].icon}
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0E3B49]">
                {activeCategory.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">{activeCategory.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveTab(cat.id);
                  setSubTabKey(undefined);
                  setPanelVersion((v) => v + 1);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                  activeTab === cat.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        <div key={`${activeTab}-${panelVersion}`} className="space-y-6">
          {activeTab === 'kalkulator' && <KalkulatorGiziPanel initialSubTab={subTabKey} />}
          {activeTab === 'template' && <TemplateFormatPanel />}
          {activeTab === 'perencanaan' && <PerencanaanProgramPanel />}
          {activeTab === 'monev' && <MonitoringEvaluasiPanel />}
          {activeTab === 'generator' && <GeneratorDokumenPanel initialSubTab={subTabKey} />}
          {activeTab === 'bank' && <BankToolsLainnyaPanel initialSubTab={subTabKey} />}

          {categoryCustomTools.length > 0 && (
            <div className="border-t border-slate-100 pt-5 space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#0E3B49]">
                Tools &amp; Tautan Tambahan dari Admin ({categoryCustomTools.length})
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categoryCustomTools.map((tool) => (
                  <div
                    key={tool.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 ${POPULAR_TONE_BG[tool.tone]}`}
                  >
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#0E3B49]">
                        {tool.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                    {(() => {
                      const safeUrl = sanitizeHref(tool.url);
                      if (!safeUrl) return null;
                      return (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-teal-800 shadow-2xs hover:bg-teal-600 hover:text-white transition-colors"
                        >
                          <span>Buka Tool</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      );
                    })()}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ToolkitRouter() {
  const searchParams = useSearchParams();
  const rawTab = searchParams.get('tab') as ToolkitTabId | null;
  const initialTab: ToolkitTabId =
    rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'kalkulator';
  return <ToolkitContent key={initialTab} initialTab={initialTab} />;
}

export default function ToolkitPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Memuat Toolkit Program Gizi Puskesmas...
        </div>
      }
    >
      <ToolkitRouter />
    </Suspense>
  );
}
