'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { DEFAULT_TOOLKIT_CONFIG } from '@/lib/toolkit-tools';
import type {
  ToolkitCategoryConfig,
  ToolkitCustomTool,
  ToolkitPopularConfig,
  ToolkitTabKey,
  ToolkitTone,
} from '@/lib/types';

const TONE_OPTIONS: { value: ToolkitTone; label: string }[] = [
  { value: 'emerald', label: 'Hijau Emerald' },
  { value: 'teal', label: 'Teal' },
  { value: 'rose', label: 'Merah Muda' },
  { value: 'amber', label: 'Kuning Amber' },
  { value: 'violet', label: 'Ungu Violet' },
  { value: 'sky', label: 'Biru Langit' },
];

const TAB_LABELS: Record<ToolkitTabKey, string> = {
  kalkulator: 'Kalkulator Gizi',
  template: 'Template & Format',
  perencanaan: 'Perencanaan Program',
  monev: 'Monitoring & Evaluasi',
  generator: 'Generator Dokumen',
  bank: 'Bank Tools Lainnya',
};

export function AdminToolkitTab() {
  const { state, updateToolkitConfig, resetToolkitConfig, requestConfirm, notify } = useAppStore();
  const config = state.toolkitConfig || DEFAULT_TOOLKIT_CONFIG;

  // Draft editable categories
  const [categories, setCategories] = useState<ToolkitCategoryConfig[]>(config.categories);

  // Popular tool form state
  const [popTitle, setPopTitle] = useState('');
  const [popTab, setPopTab] = useState<ToolkitTabKey>('kalkulator');
  const [popTone, setPopTone] = useState<ToolkitTone>('emerald');
  const [popBadge, setPopBadge] = useState(true);
  const [popUrl, setPopUrl] = useState('');

  // Custom tool form state
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customCategory, setCustomCategory] = useState<ToolkitTabKey>('bank');
  const [customTone, setCustomTone] = useState<ToolkitTone>('teal');
  const [customUrl, setCustomUrl] = useState('');

  const handleSaveCategories = () => {
    updateToolkitConfig({
      ...config,
      categories: categories.map((c) => ({
        ...c,
        title: c.title.trim() || TAB_LABELS[c.id],
        description: c.description.trim(),
      })),
    });
  };

  const updateCategoryDraft = (
    id: ToolkitTabKey,
    patch: Partial<ToolkitCategoryConfig>
  ) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleAddPopular = (e: React.FormEvent) => {
    e.preventDefault();
    if (!popTitle.trim()) return;
    const newItem: ToolkitPopularConfig = {
      id: `pop-${Date.now()}`,
      title: popTitle.trim(),
      tab: popTab,
      tone: popTone,
      popular: popBadge,
      active: true,
      externalUrl: popUrl.trim() || undefined,
    };
    updateToolkitConfig({
      ...config,
      popularTools: [...config.popularTools, newItem],
    });
    setPopTitle('');
    setPopUrl('');
  };

  const handleTogglePopularBadge = (id: string) => {
    updateToolkitConfig({
      ...config,
      popularTools: config.popularTools.map((t) =>
        t.id === id ? { ...t, popular: !t.popular } : t
      ),
    });
  };

  const handleTogglePopularActive = (id: string) => {
    updateToolkitConfig({
      ...config,
      popularTools: config.popularTools.map((t) =>
        t.id === id ? { ...t, active: t.active === false ? true : false } : t
      ),
    });
  };

  const handleDeletePopular = (item: ToolkitPopularConfig) => {
    requestConfirm({
      title: 'Hapus Tools Populer?',
      description: `"${item.title}" akan dihapus dari daftar Tools Populer pada halaman Toolkit.`,
      confirmLabel: 'Hapus',
      danger: true,
      onConfirm: () => {
        updateToolkitConfig({
          ...config,
          popularTools: config.popularTools.filter((t) => t.id !== item.id),
        });
      },
    });
  };

  const handleAddCustomTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customDesc.trim()) {
      notify({
        type: 'error',
        title: 'Nama dan deskripsi tool tambahan wajib diisi.',
      });
      return;
    }
    const newTool: ToolkitCustomTool = {
      id: `tool-${Date.now()}`,
      title: customTitle.trim(),
      description: customDesc.trim(),
      categoryId: customCategory,
      tone: customTone,
      url: customUrl.trim() || undefined,
      active: true,
    };
    updateToolkitConfig({
      ...config,
      customTools: [newTool, ...config.customTools],
    });
    setCustomTitle('');
    setCustomDesc('');
    setCustomUrl('');
  };

  const handleToggleCustomActive = (id: string) => {
    updateToolkitConfig({
      ...config,
      customTools: config.customTools.map((t) =>
        t.id === id ? { ...t, active: !t.active } : t
      ),
    });
  };

  const handleDeleteCustomTool = (tool: ToolkitCustomTool) => {
    requestConfirm({
      title: 'Hapus Tool Tambahan?',
      description: `"${tool.title}" akan dihapus dari Bank Tools halaman Toolkit.`,
      confirmLabel: 'Hapus',
      danger: true,
      onConfirm: () => {
        updateToolkitConfig({
          ...config,
          customTools: config.customTools.filter((t) => t.id !== tool.id),
        });
      },
    });
  };

  const handleResetDefaults = () => {
    requestConfirm({
      title: 'Reset Toolkit ke Pengaturan Bawaan?',
      description: 'Seluruh perubahan kategori, tools populer, dan tautan tambahan akan dikembalikan ke bawaan sistem.',
      confirmLabel: 'Reset Bawaan',
      danger: true,
      onConfirm: () => {
        resetToolkitConfig();
        setCategories(DEFAULT_TOOLKIT_CONFIG.categories);
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Wrench className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
              Manajemen Toolkit Program Gizi
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
              Atur 6 kategori utama Toolkit, daftar Tools Populer, serta tambahkan tautan tool tambahan (Excel, Google Sheet, Canva, Drive) yang tampil di halaman Toolkit.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/toolkit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100"
          >
            <span>Lihat Halaman Toolkit</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Bawaan</span>
          </button>
        </div>
      </section>

      {/* 1. Kelola 6 Kategori Utama Toolkit */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
              1. Kategori Utama Toolkit ({categories.filter((c) => c.active !== false).length}/{categories.length} aktif)
            </h3>
            <p className="text-xs text-slate-500">
              Ubah judul, deskripsi, warna, atau sembunyikan/tampilkan kategori pada halaman /toolkit.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveCategories}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Simpan Kategori</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {categories.map((cat) => {
            const isActive = cat.active !== false;
            return (
              <div
                key={cat.id}
                className={`rounded-xl border p-4 space-y-3 transition-colors ${
                  isActive ? 'border-slate-200 bg-slate-50/50' : 'border-dashed border-slate-300 bg-slate-50 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-teal-100/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-teal-900">
                    ID: {cat.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCategoryDraft(cat.id, { active: !isActive })}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isActive ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    <span>{isActive ? 'Aktif' : 'Disembunyikan'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Judul Kategori
                    </label>
                    <input
                      type="text"
                      value={cat.title}
                      onChange={(e) => updateCategoryDraft(cat.id, { title: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Warna Kartu
                    </label>
                    <select
                      value={cat.tone}
                      onChange={(e) =>
                        updateCategoryDraft(cat.id, { tone: e.target.value as ToolkitTone })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
                    >
                      {TONE_OPTIONS.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={2}
                    value={cat.description}
                    onChange={(e) => updateCategoryDraft(cat.id, { description: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Kelola Tools Populer */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="flex items-center gap-2 font-display text-sm sm:text-base font-bold text-slate-900">
            <Flame className="h-4 w-4 text-orange-500" aria-hidden="true" />
            <span>2. Tools Populer ({config.popularTools.length})</span>
          </h3>
          <p className="text-xs text-slate-500">
            Tambahkan atau kelola pintasan alat yang tampil di baris horizontal Tools Populer pada halaman Toolkit.
          </p>
        </div>

        <form onSubmit={handleAddPopular} className="grid grid-cols-1 gap-3 md:grid-cols-12 items-end rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600">Judul Pintasan</label>
            <input
              type="text"
              value={popTitle}
              onChange={(e) => setPopTitle(e.target.value)}
              placeholder="Contoh: Kalkulator Z-Score"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600">Target Tab</label>
            <select
              value={popTab}
              onChange={(e) => setPopTab(e.target.value as ToolkitTabKey)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
            >
              {(Object.keys(TAB_LABELS) as ToolkitTabKey[]).map((k) => (
                <option key={k} value={k}>
                  {TAB_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600">Warna</label>
            <select
              value={popTone}
              onChange={(e) => setPopTone(e.target.value as ToolkitTone)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
            >
              {TONE_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600">
              Link Eksternal (Opsional)
            </label>
            <input
              type="url"
              value={popUrl}
              onChange={(e) => setPopUrl(e.target.value)}
              placeholder="https://... (kosongkan jika tab internal)"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="md:col-span-2 flex items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={popBadge}
                onChange={(e) => setPopBadge(e.target.checked)}
                className="h-3.5 w-3.5 accent-rose-500"
              />
              <span>Populer</span>
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah</span>
            </button>
          </div>
        </form>

        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
          {config.popularTools.map((item) => {
            const isActive = item.active !== false;
            return (
              <div
                key={item.id}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs ${
                  isActive ? 'bg-white' : 'bg-slate-50 opacity-70'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 flex flex-wrap items-center gap-2">
                    <span>{item.title}</span>
                    {item.popular && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        Populer
                      </span>
                    )}
                    {item.externalUrl && (
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 border border-sky-200">
                        Link Eksternal
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Tab: {TAB_LABELS[item.tab] || item.tab}
                    {item.externalUrl ? ` · ${item.externalUrl}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePopularBadge(item.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border ${
                      item.popular
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {item.popular ? 'Hapus Label Populer' : 'Tandai Populer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePopularActive(item.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-teal-50"
                    title={isActive ? 'Sembunyikan' : 'Tampilkan'}
                    aria-label={isActive ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePopular(item)}
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Hapus"
                    aria-label="Hapus tools populer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Bank Tools Tambahan (Tautan Excel / Google Sheet / Canva / Drive) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
            3. Bank Tools Tambahan &amp; Tautan Kerja ({config.customTools.length})
          </h3>
          <p className="text-xs text-slate-500">
            Tambahkan tautan file kerja, spreadsheet Google Sheets, template Canva, atau folder Drive khusus agar langsung muncul di halaman Toolkit.
          </p>
        </div>

        <form onSubmit={handleAddCustomTool} className="grid grid-cols-1 gap-3 md:grid-cols-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600">Nama Tool / Template</label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Contoh: Spreadsheet Rekap SKDN Otomatis 2027"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Kategori</label>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ToolkitTabKey)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
              >
                {(Object.keys(TAB_LABELS) as ToolkitTabKey[]).map((k) => (
                  <option key={k} value={k}>
                    {TAB_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Warna</label>
              <select
                value={customTone}
                onChange={(e) => setCustomTone(e.target.value as ToolkitTone)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
              >
                {TONE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600">Deskripsi Singkat</label>
            <input
              type="text"
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              placeholder="Jelaskan fungsi tool atau format ini untuk TPG Puskesmas..."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
          <div className="md:col-span-2 flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-[11px] font-semibold text-slate-600">
                Tautan URL (Google Drive / Sheets / Canva / Website)
              </label>
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Tool</span>
            </button>
          </div>
        </form>

        {config.customTools.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-6 text-center text-xs text-slate-500">
            Belum ada tool tambahan khusus. Tambahkan melalui formulir di atas bila diperlukan.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
            {config.customTools.map((tool) => (
              <div
                key={tool.id}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs ${
                  tool.active ? 'bg-white' : 'bg-slate-50 opacity-70'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{tool.title}</p>
                  <p className="text-[11px] text-slate-600">{tool.description}</p>
                  <p className="mt-0.5 text-[11px] text-teal-700">
                    {TAB_LABELS[tool.categoryId]}
                    {tool.url ? ` · ${tool.url}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleCustomActive(tool.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-teal-50"
                    title={tool.active ? 'Nonaktifkan' : 'Aktifkan'}
                    aria-label={tool.active ? 'Nonaktifkan' : 'Aktifkan'}
                  >
                    {tool.active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCustomTool(tool)}
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Hapus"
                    aria-label="Hapus tool tambahan"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
