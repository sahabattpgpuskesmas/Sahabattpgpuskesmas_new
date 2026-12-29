'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  ExternalLink,
  Filter,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { ProductCardArtwork } from '@/components/VisualArtwork';
import { NutritionProduct, ProductCategory } from '@/lib/types';
import { formatCurrencyIDR } from '@/lib/download-helper';
import { OFFICIAL_PROFILE } from '@/lib/brand';

function normalizeWaNumber(raw?: string): string {
  const digits = (raw || OFFICIAL_PROFILE.whatsappNumber).replace(/\D/g, '');
  if (!digits) return OFFICIAL_PROFILE.whatsappNumber;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Buku Edukasi',
  'Flashcard',
  'Poster Cetak',
  'Leaflet Cetak',
  'Alat Peraga',
  'Paket Edukasi',
  'E-Katalog',
];

type PriceRange = 'ALL' | 'under50' | '50to100' | 'over100';
type PurchaseSource = 'ALL' | 'shopee' | 'tokopedia' | 'ekatalog';

function ProdukPageContent() {
  const { state, isAdmin } = useAppStore();
  const searchParams = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const catParam = searchParams.get('cat') as ProductCategory | null;
  const idParam = searchParams.get('id');

  const productCategories = useMemo(() => {
    const active = state.productCategories.filter((c) => c.active).map((c) => c.name);
    return active.length > 0 ? active : PRODUCT_CATEGORIES;
  }, [state.productCategories]);

  const [query, setQuery] = useState(qParam);
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ProductCategory>(
    catParam ? catParam : 'ALL'
  );
  const [selectedSource, setSelectedSource] = useState<PurchaseSource>('ALL');
  const [priceRange, setPriceRange] = useState<PriceRange>('ALL');
  const [detailProduct, setDetailProduct] = useState<NutritionProduct | null>(null);
  const [dismissedIdParam, setDismissedIdParam] = useState<string | null>(null);
  const [siteOrigin, setSiteOrigin] = useState('');
  const [orderName, setOrderName] = useState('');
  const [orderQty, setOrderQty] = useState('1');
  const [orderAddress, setOrderAddress] = useState('');
  const [orderPhone, setOrderPhone] = useState('');

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled && typeof window !== 'undefined') {
        setSiteOrigin(window.location.origin);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const linkedProduct =
    idParam && dismissedIdParam !== idParam
      ? state.products.find((p) => p.id === idParam) || null
      : null;
  const activeDetailProduct = detailProduct || linkedProduct;

  const openProductDetail = (product: NutritionProduct) => {
    setDetailProduct(product);
    setOrderName('');
    setOrderQty('1');
    setOrderAddress('');
    setOrderPhone('');
  };

  const closeProductDetail = () => {
    setDetailProduct(null);
    if (idParam) {
      setDismissedIdParam(idParam);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.filter((prd) => {
      if (selectedCategory !== 'ALL') {
        if (selectedCategory === 'E-Katalog') {
          if (!prd.ekatalogUrl) return false;
        } else if (prd.category !== selectedCategory) {
          return false;
        }
      }
      if (selectedSource === 'shopee' && !prd.shopeeUrl) return false;
      if (selectedSource === 'tokopedia' && !prd.tokopediaUrl) return false;
      if (selectedSource === 'ekatalog' && !prd.ekatalogUrl) return false;

      if (priceRange === 'under50' && prd.price >= 50000) return false;
      if (priceRange === '50to100' && (prd.price < 50000 || prd.price > 100000)) return false;
      if (priceRange === 'over100' && prd.price <= 100000) return false;

      if (
        q &&
        !(
          prd.title.toLowerCase().includes(q) ||
          prd.description.toLowerCase().includes(q) ||
          prd.category.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [state.products, query, selectedCategory, selectedSource, priceRange]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('ALL');
    setSelectedSource('ALL');
    setPriceRange('ALL');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Produk & Media Cetak</span>
      </nav>

      {/* Banner */}
      <section className="rounded-3xl border border-amber-200/70 bg-gradient-to-r from-[#FFF8E6] via-[#FFFDF5] to-[#E6F7F3] p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E3B49]">
              Produk & Media Cetak
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
              Katalog alat peraga, flipchart, flashcard, buku saku, dan media cetak edukasi gizi berkualitas yang dapat dibeli melalui Shopee, marketplace, maupun pengadaan E-Katalog Puskesmas.
            </p>
          </div>
          <div className="hidden lg:flex h-20 w-20 items-center justify-center rounded-2xl bg-white/90 text-amber-600 shadow-xs ring-1 ring-amber-200/70">
            <ShoppingCart className="h-10 w-10" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari produk (misal: flipchart, flashcard MPASI, buku saku...)"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          {isAdmin && (
            <Link
              href="/admin?tab=products"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <Store className="h-4 w-4" />
              Kelola Tautan & Produk
            </Link>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === 'ALL'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50'
            }`}
          >
            Semua Produk
          </button>
          {productCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Sidebar Filters */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <Filter className="h-4 w-4 text-teal-600" aria-hidden="true" />
              <span>Filter Produk</span>
            </div>
            {(selectedCategory !== 'ALL' || selectedSource !== 'ALL' || priceRange !== 'ALL' || query) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* Sumber Pembelian */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Sumber Pembelian
            </h2>
            <div className="mt-2.5 space-y-1.5 text-sm">
              {[
                { id: 'ALL', label: 'Semua Kanal' },
                { id: 'shopee', label: 'Shopee' },
                { id: 'tokopedia', label: 'Tokopedia' },
                { id: 'ekatalog', label: 'E-Katalog LKPP' },
              ].map((src) => (
                <label key={src.id} className="flex cursor-pointer items-center gap-2.5 text-slate-700">
                  <input
                    type="radio"
                    name="purchase-source"
                    checked={selectedSource === src.id}
                    onChange={() => setSelectedSource(src.id as PurchaseSource)}
                    className="h-4 w-4 accent-teal-600"
                  />
                  <span>{src.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Rentang Harga */}
          <div className="border-t border-slate-100 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Rentang Harga
            </h2>
            <div className="mt-2.5 space-y-1.5 text-sm">
              {[
                { id: 'ALL', label: 'Semua Harga' },
                { id: 'under50', label: '< Rp 50.000' },
                { id: '50to100', label: 'Rp 50.000 – Rp 100.000' },
                { id: 'over100', label: '> Rp 100.000' },
              ].map((rng) => (
                <label key={rng.id} className="flex cursor-pointer items-center gap-2.5 text-slate-700">
                  <input
                    type="radio"
                    name="price-range"
                    checked={priceRange === rng.id}
                    onChange={() => setPriceRange(rng.id as PriceRange)}
                    className="h-4 w-4 accent-teal-600"
                  />
                  <span>{rng.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
            <p className="text-sm font-semibold text-slate-800 tabular-nums">
              Menampilkan {filteredProducts.length} produk edukasi gizi
            </p>
            <span className="text-xs text-slate-500">Tautan pembelian dikelola Administrator</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                Produk tidak ditemukan
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Coba ubah kategori, kanal pembelian, atau rentang harga yang dipilih.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-teal-300 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => openProductDetail(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 text-left focus:outline-none"
                  >
                    <ProductCardArtwork
                      title={product.title}
                      category={product.category}
                      imageUrl={product.imageUrl}
                      palette={product.paletteTheme}
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-semibold text-amber-700">{product.category}</p>
                      <button
                        type="button"
                        onClick={() => openProductDetail(product)}
                        className="mt-1 text-left font-display text-base font-bold leading-snug text-slate-900 hover:text-teal-700 transition-colors"
                      >
                        {product.title}
                      </button>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-extrabold text-rose-600 tabular-nums">
                          {formatCurrencyIDR(product.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => openProductDetail(product)}
                          className="text-xs font-semibold text-teal-700 hover:underline"
                        >
                          Detail &amp; Pesan
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {product.shopeeUrl ? (
                          <a
                            href={product.shopeeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-50 px-3 py-2 text-xs font-bold text-orange-700 ring-1 ring-orange-200 hover:bg-orange-600 hover:text-white transition-colors"
                          >
                            <span>Shopee</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center justify-center rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-400">
                            Shopee N/A
                          </span>
                        )}

                        {product.ekatalogUrl ? (
                          <a
                            href={product.ekatalogUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-600 hover:text-white transition-colors"
                          >
                            <span>E-Katalog</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center justify-center rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-400">
                            E-Katalog N/A
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product Detail Modal */}
      {activeDetailProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={closeProductDetail}
        >
          <div
            className="grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-2xl bg-white shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative min-h-[260px] bg-slate-50 md:col-span-5">
              <ProductCardArtwork
                title={activeDetailProduct.title}
                category={activeDetailProduct.category}
                imageUrl={activeDetailProduct.imageUrl}
                palette={activeDetailProduct.paletteTheme}
              />
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-amber-700">{activeDetailProduct.category}</p>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                      {activeDetailProduct.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={closeProductDetail}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                    aria-label="Tutup detail produk"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 font-display text-2xl font-extrabold text-rose-600 tabular-nums">
                  {formatCurrencyIDR(activeDetailProduct.price)}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {activeDetailProduct.description}
                </p>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Spesifikasi & Keunggulan
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {activeDetailProduct.specs.map((spec, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Kontak Person / Narahubung & Order Langsung via WhatsApp */}
                {(() => {
                  const cpName = activeDetailProduct.contactName?.trim() || 'Narahubung Sahabat TPG Puskesmas';
                  const rawWa =
                    activeDetailProduct.contactWhatsapp?.trim() ||
                    state.settings.contactWhatsapp ||
                    OFFICIAL_PROFILE.whatsappNumber;
                  const waDigits = normalizeWaNumber(rawWa);
                  const productLink = `${siteOrigin}/produk?id=${encodeURIComponent(activeDetailProduct.id)}`;
                  const formattedLines = [
                    `Nama Pemesan : ${orderName.trim() || '-'}`,
                    `jumlah : ${orderQty.trim() || '1'}`,
                    `Alamat : ${orderAddress.trim() || '-'}`,
                    `link produk : ${productLink}`,
                    `nomor narahubung : ${orderPhone.trim() || '-'}`,
                  ].join('\n');
                  const waMessage = `Halo ${cpName}, saya ingin memesan produk *${activeDetailProduct.title}*.\n\n${formattedLines}`;
                  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMessage)}`;

                  return (
                    <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                            Narahubung &amp; Pesan Langsung (WA)
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                            <span>
                              {cpName} · <span className="tabular-nums">{waDigits}</span>
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700">
                            Nama Pemesan
                          </label>
                          <input
                            type="text"
                            value={orderName}
                            onChange={(e) => setOrderName(e.target.value)}
                            placeholder="Nama lengkap pemesan"
                            className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700">
                            Jumlah Yang Dipesan
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={orderQty}
                            onChange={(e) => setOrderQty(e.target.value)}
                            placeholder="1"
                            className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs tabular-nums focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700">
                            Alamat Pengiriman
                          </label>
                          <input
                            type="text"
                            value={orderAddress}
                            onChange={(e) => setOrderAddress(e.target.value)}
                            placeholder="Alamat lengkap / Puskesmas"
                            className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700">
                            Nomor Narahubung
                          </label>
                          <input
                            type="tel"
                            value={orderPhone}
                            onChange={(e) => setOrderPhone(e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs tabular-nums focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="rounded-lg bg-white/85 px-3 py-2.5 text-[11px] text-slate-700 border border-emerald-100">
                        <p className="font-semibold text-emerald-900 mb-1">Format Pesan WA (otomatis):</p>
                        <pre className="whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-slate-700">
                          {formattedLines}
                        </pre>
                      </div>

                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Order Sekarang via WhatsApp</span>
                      </a>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                {activeDetailProduct.shopeeUrl && (
                  <a
                    href={activeDetailProduct.shopeeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-700"
                  >
                    <span>Beli via Shopee</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {activeDetailProduct.ekatalogUrl && (
                  <a
                    href={activeDetailProduct.ekatalogUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <span>Pesan via E-Katalog</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {activeDetailProduct.tokopediaUrl && (
                  <a
                    href={activeDetailProduct.tokopediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors"
                  >
                    <span>Tokopedia</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProdukPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-slate-500">Memuat katalog produk...</div>}>
      <ProdukPageContent />
    </Suspense>
  );
}
