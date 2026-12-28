'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Award,
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  MessageSquare,
  Plus,
  Reply,
  Search,
  Send,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { DiscussionCategory, DiscussionTopic } from '@/lib/types';
import { formatDateID } from '@/lib/download-helper';
import { OFFICIAL_PROFILE } from '@/lib/brand';
import { resolveDriveAssetImageUrl } from '@/lib/google-drive';

const DISCUSSION_CATEGORIES: DiscussionCategory[] = [
  'Program PMT',
  'Pelaporan EPPGBM',
  'Konseling Gizi',
  'Media Edukasi',
  'Inovasi Daerah',
  'Stunting & 1000 HPK',
];

type CommunityTab = 'forum' | 'praktik' | 'event' | 'jaringan';

function KomunitasContent() {
  const {
    state,
    currentUser,
    openAuthModal,
    addDiscussion,
    toggleLikeDiscussion,
    toggleSaveDiscussion,
    addComment,
    toggleEventRegistration,
  } = useAppStore();

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<CommunityTab>('forum');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | DiscussionCategory>('ALL');
  const [selectedProvince, setSelectedProvince] = useState<string>('ALL');

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newCategory, setNewCategory] = useState<DiscussionCategory>('Program PMT');
  const [newIsBestPractice, setNewIsBestPractice] = useState(false);
  const [newImpact, setNewImpact] = useState('');

  const [activeTopicId, setActiveTopicId] = useState<string | null>(
    () => searchParams.get('topic') || null
  );
  const [commentText, setCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [previewFlyer, setPreviewFlyer] = useState<{ src: string; title: string } | null>(null);

  const actorId = currentUser?.id || 'guest-browser';

  const activeDiscussions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.discussions.filter((d) => {
      if (d.status !== 'active') return false;
      if (activeTab === 'praktik' && !d.isBestPractice) return false;
      if (selectedCategory !== 'ALL' && d.category !== selectedCategory) return false;
      if (
        q &&
        !(
          d.title.toLowerCase().includes(q) ||
          d.body.toLowerCase().includes(q) ||
          d.authorPuskesmas.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [state.discussions, activeTab, selectedCategory, searchQuery]);

  const activeTopic: DiscussionTopic | null = useMemo(
    () => state.discussions.find((d) => d.id === activeTopicId) || null,
    [state.discussions, activeTopicId]
  );

  const topicComments = useMemo(
    () => state.comments.filter((c) => c.topicId === activeTopicId),
    [state.comments, activeTopicId]
  );

  const provinces = useMemo(
    () => Array.from(new Set(state.regionalNetworks.map((r) => r.province))).sort(),
    [state.regionalNetworks]
  );

  const filteredNetworks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.regionalNetworks.filter((net) => {
      if (selectedProvince !== 'ALL' && net.province !== selectedProvince) return false;
      if (
        q &&
        !(
          net.puskesmasName.toLowerCase().includes(q) ||
          net.regency.toLowerCase().includes(q) ||
          net.province.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [state.regionalNetworks, selectedProvince, searchQuery]);

  const totalCommunityMembers = useMemo(
    () => state.regionalNetworks.reduce((sum, n) => sum + n.memberCount, 0) + state.users.length,
    [state.regionalNetworks, state.users.length]
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    const ok = addDiscussion({
      title: newTitle,
      body: newBody,
      category: newCategory,
      isBestPractice: newIsBestPractice,
      impactMetric: newImpact,
    });
    if (ok) {
      setNewTitle('');
      setNewBody('');
      setNewImpact('');
      setCreateModalOpen(false);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTopicId || !commentText.trim()) return;
    const ok = addComment(activeTopicId, commentText);
    if (ok) setCommentText('');
  };

  const handleAddReply = (parentId: string) => {
    if (!activeTopicId || !replyText.trim()) return;
    const ok = addComment(activeTopicId, replyText, parentId);
    if (ok) {
      setReplyText('');
      setReplyingToId(null);
    }
  };

  const openNewTopicDialog = (bestPractice = false) => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    setNewIsBestPractice(bestPractice);
    setCreateModalOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Komunitas Sahabat TPG</span>
      </nav>

      {/* Banner */}
      <section className="rounded-3xl border border-teal-200/70 bg-gradient-to-r from-[#E4F7F4] via-[#EEF9F9] to-[#F3EEFE] p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E3B49]">
              Komunitas Sahabat TPG
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
              Ruang berbagi, diskusi teknis, praktik baik inovasi daerah, webinar pelatihan, dan jejaring kolaborasi Tenaga Pelaksana Gizi Puskesmas se-Indonesia.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openNewTopicDialog(false)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Buat Topik Diskusi</span>
            </button>
            {!currentUser && (
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-teal-800 ring-1 ring-teal-200 hover:bg-teal-50 transition-colors"
              >
                <Users className="h-4 w-4" />
                <span>Gabung Komunitas</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Community Sub-tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {[
            { id: 'forum', label: 'Forum Diskusi' },
            { id: 'praktik', label: 'Berbagi Praktik Baik' },
            { id: 'event', label: 'Event & Pelatihan' },
            { id: 'jaringan', label: 'Jaringan Daerah' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as CommunityTab)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Small WhatsApp Community Group Banner (Visible only after registering & logging in) */}
      {currentUser && (
        <section className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#0E3B49]">
                Gabung Grup WhatsApp Komunitas Sahabat TPG
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Selamat bergabung, <strong>{currentUser.name}</strong>! Silakan masuk ke Grup WA resmi Komunitas Sahabat TPG melalui tautan berikut.
              </p>
            </div>
          </div>
          <a
            href={OFFICIAL_PROFILE.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Gabung Grup WA</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-4">
          {/* FORUM DISKUSI & BERBAGI PRAKTIK BAIK */}
          {(activeTab === 'forum' || activeTab === 'praktik') && (
            <>
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari topik diskusi atau nama Puskesmas..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as 'ALL' | DiscussionCategory)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:outline-none"
                >
                  <option value="ALL">Semua Kategori</option>
                  {DISCUSSION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {activeTab === 'praktik' && (
                  <button
                    type="button"
                    onClick={() => openNewTopicDialog(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                  >
                    <Award className="h-3.5 w-3.5" />
                    Bagikan Praktik Baik
                  </button>
                )}
              </div>

              {activeDiscussions.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                  <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                    Belum ada diskusi yang sesuai
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Mulai diskusi baru untuk bertukar pengalaman dengan Tenaga Gizi Puskesmas lainnya.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {activeDiscussions.map((topic) => {
                    const commentCount = state.comments.filter((c) => c.topicId === topic.id).length;
                    const liked = topic.likedByIds.includes(actorId);
                    const saved = topic.savedByIds.includes(actorId);

                    return (
                      <article
                        key={topic.id}
                        className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-teal-300 transition-colors"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-bold text-teal-700">{topic.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{topic.authorPuskesmas}</span>
                          <span aria-hidden="true">·</span>
                          <span>{topic.province}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDateID(topic.createdAt)}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTopicId(topic.id)}
                          className="mt-2 block text-left font-display text-base sm:text-lg font-bold leading-snug text-slate-900 hover:text-teal-700 transition-colors"
                        >
                          {topic.title}
                        </button>

                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                          {topic.body}
                        </p>

                        {topic.isBestPractice && topic.impactMetric && (
                          <div className="mt-3 rounded-xl bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                            Capaian Praktik Baik: {topic.impactMetric}
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                          <span className="text-xs font-medium text-slate-600">
                            oleh <strong className="text-slate-800">{topic.authorName}</strong>
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleLikeDiscussion(topic.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                                liked
                                  ? 'bg-rose-50 text-rose-600'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
                              <span>{topic.likes}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveTopicId(topic.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-teal-50 hover:text-teal-800 tabular-nums transition-colors"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              <span>{commentCount} Komentar</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleSaveDiscussion(topic.id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                saved
                                  ? 'bg-teal-50 text-teal-800'
                                  : 'text-slate-500 hover:bg-slate-100'
                              }`}
                              aria-label="Simpan diskusi"
                            >
                              <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-teal-600 text-teal-600' : ''}`} />
                              <span>{saved ? 'Tersimpan' : 'Simpan'}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* EVENT & PELATIHAN */}
          {activeTab === 'event' && (
            <div className="space-y-4">
              {state.events.map((evt) => {
                const isRegistered = currentUser
                  ? evt.registeredUserIds.includes(currentUser.id)
                  : false;
                const seatsTaken = evt.registeredUserIds.length + 42;
                const flyerSrc = evt.flyerDriveFileId
                  ? resolveDriveAssetImageUrl(evt.flyerDriveFileId) || evt.flyerUrl
                  : evt.flyerUrl;

                return (
                  <article
                    key={evt.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                  >
                    <div className={flyerSrc ? 'grid grid-cols-1 md:grid-cols-12' : ''}>
                      {flyerSrc && (
                        <button
                          type="button"
                          onClick={() => setPreviewFlyer({ src: flyerSrc, title: evt.title })}
                          className="group relative flex items-center justify-center bg-slate-50 p-3 md:col-span-5 md:border-r md:border-slate-100 focus:outline-none"
                          aria-label={`Perbesar flyer ${evt.title}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={flyerSrc}
                            alt={`Flyer ${evt.title}`}
                            className="max-h-[420px] w-full rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute bottom-5 right-5 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white opacity-90 group-hover:opacity-100">
                            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                            Perbesar
                          </span>
                        </button>
                      )}

                      <div className={`flex flex-col justify-between p-6 ${flyerSrc ? 'md:col-span-7' : ''}`}>
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                              {evt.type} · {evt.platform}
                            </span>
                            <span className="text-xs font-medium text-slate-500 tabular-nums">
                              {seatsTaken} / {evt.quota} peserta terdaftar
                            </span>
                          </div>

                          <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
                            {evt.title}
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                            {evt.description}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                              <Calendar className="h-4 w-4 text-teal-600" aria-hidden="true" />
                              {formatDateID(evt.date)} · {evt.time}
                            </span>
                            <span>Narasumber: {evt.speaker}</span>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                          <span className="text-xs font-medium text-emerald-700">
                            Gratis bagi Anggota Komunitas Sahabat TPG · E-Sertifikat
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleEventRegistration(evt.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                              isRegistered
                                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:ring-rose-200'
                                : 'bg-teal-600 text-white hover:bg-teal-700'
                            }`}
                          >
                            {isRegistered ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Terdaftar (Klik untuk batal)</span>
                              </>
                            ) : (
                              <span>Daftar Kegiatan</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* JARINGAN DAERAH */}
          {activeTab === 'jaringan' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama Puskesmas atau Kabupaten/Kota..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <select
                  value={selectedProvince}
                  onChange={(e) => setSelectedProvince(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:outline-none"
                >
                  <option value="ALL">Semua Provinsi</option>
                  {provinces.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredNetworks.map((net) => (
                  <article
                    key={net.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-teal-700">{net.province}</p>
                        <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                          {net.puskesmasName}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {net.regency}
                        </p>
                      </div>
                      <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 tabular-nums">
                        {net.memberCount} TPG
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-600">
                      Koordinator: <strong className="text-slate-800">{net.coordinator}</strong>
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Program unggulan: {net.activePrograms.join(' · ')}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Community Profile & Upcoming Events */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-teal-200/80 bg-white p-6 shadow-xs">
            <h2 className="font-display text-base font-bold text-slate-900">Profil Komunitas</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-teal-50/70 p-3.5">
                <p className="text-xs text-slate-600">Total Anggota</p>
                <p className="mt-1 font-display text-xl font-extrabold text-teal-800 tabular-nums">
                  {totalCommunityMembers.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="rounded-xl bg-violet-50/70 p-3.5">
                <p className="text-xs text-slate-600">Topik Diskusi</p>
                <p className="mt-1 font-display text-xl font-extrabold text-violet-800 tabular-nums">
                  {state.discussions.length}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Terbuka bagi seluruh Tenaga Pelaksana Gizi, Nutrisionis, Dietisien, dan pengelola program gizi Puskesmas di Indonesia.
            </p>
            {!currentUser ? (
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="mt-4 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                Gabung Komunitas Gratis
              </button>
            ) : (
              <div className="mt-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                Anda tergabung sebagai {currentUser.name} ({currentUser.puskesmas})
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">Agenda Mendatang</h2>
              <button
                type="button"
                onClick={() => setActiveTab('event')}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Lihat Semua
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              {state.events.slice(0, 2).map((evt) => {
                const flyerSrc = evt.flyerDriveFileId
                  ? resolveDriveAssetImageUrl(evt.flyerDriveFileId) || evt.flyerUrl
                  : evt.flyerUrl;
                return (
                  <div key={evt.id} className="rounded-xl bg-slate-50 p-3.5">
                    {flyerSrc && (
                      <button
                        type="button"
                        onClick={() => setPreviewFlyer({ src: flyerSrc, title: evt.title })}
                        className="mb-2.5 block w-full overflow-hidden rounded-lg border border-slate-200 bg-white focus:outline-none"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={flyerSrc}
                          alt={`Flyer ${evt.title}`}
                          className="max-h-44 w-full object-cover hover:opacity-95 transition-opacity"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                    )}
                    <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      {evt.type}
                    </p>
                    <p className="mt-1 text-sm font-bold leading-snug text-slate-900">{evt.title}</p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {formatDateID(evt.date)} · {evt.time}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleEventRegistration(evt.id)}
                      className="mt-3 w-full rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                    >
                      {currentUser && evt.registeredUserIds.includes(currentUser.id)
                        ? 'Sudah Terdaftar'
                        : 'Daftar Sekarang'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Create New Discussion / Best Practice Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setCreateModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {newIsBestPractice ? 'Bagikan Praktik Baik & Inovasi' : 'Buat Topik Diskusi Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Judul Topik</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Tulis judul diskusi atau inovasi program gizi Anda..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Kategori</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as DiscussionCategory)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  >
                    {DISCUSSION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newIsBestPractice}
                      onChange={(e) => setNewIsBestPractice(e.target.checked)}
                      className="h-4 w-4 accent-teal-600"
                    />
                    <span>Tandai sebagai Berbagi Praktik Baik</span>
                  </label>
                </div>
              </div>

              {newIsBestPractice && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Ringkasan Capaian / Dampak (Opsional)
                  </label>
                  <input
                    type="text"
                    value={newImpact}
                    onChange={(e) => setNewImpact(e.target.value)}
                    placeholder="Misal: Kepatuhan PMT naik 30% dalam 3 bulan"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">Isi Diskusi / Cerita</label>
                <textarea
                  rows={5}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Jelaskan pengalaman, pertanyaan teknis, atau langkah inovasi yang ingin Anda diskusikan..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Publikasikan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Thread Detail + Nested Comments Modal */}
      {activeTopic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveTopicId(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <p className="text-xs font-bold text-teal-700">
                  {activeTopic.category} · {activeTopic.authorPuskesmas}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                  {activeTopic.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopicId(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Tutup diskusi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm leading-relaxed text-slate-700">{activeTopic.body}</p>
                <p className="mt-3 text-xs text-slate-500">
                  Ditulis oleh <strong className="text-slate-800">{activeTopic.authorName}</strong> ·{' '}
                  {formatDateID(activeTopic.createdAt)}
                </p>
              </div>

              {/* Comments & Nested Replies */}
              <div className="space-y-4">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Komentar & Diskusi ({topicComments.length})
                </h3>

                {topicComments.filter((c) => !c.parentId).length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada komentar. Jadilah yang pertama menanggapi topik ini!
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {topicComments
                      .filter((c) => !c.parentId)
                      .map((comment) => {
                        const replies = topicComments.filter((r) => r.parentId === comment.id);
                        return (
                          <div key={comment.id} className="rounded-xl border border-slate-200 p-4">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-900">{comment.authorName}</span>
                              <span className="text-slate-400">{comment.authorPuskesmas}</span>
                            </div>
                            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                              {comment.body}
                            </p>
                            <div className="mt-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setReplyingToId(replyingToId === comment.id ? null : comment.id)
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                              >
                                <Reply className="h-3.5 w-3.5" />
                                Balas
                              </button>
                            </div>

                            {/* Reply Input */}
                            {replyingToId === comment.id && (
                              <div className="mt-3 flex gap-2">
                                <input
                                  type="text"
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Tulis balasan komentar..."
                                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddReply(comment.id)}
                                  className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                                >
                                  Kirim
                                </button>
                              </div>
                            )}

                            {/* Nested Replies */}
                            {replies.length > 0 && (
                              <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 pl-4">
                                {replies.map((rep) => (
                                  <div key={rep.id} className="rounded-lg bg-teal-50/50 p-3">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-teal-900">
                                        {rep.authorName}
                                      </span>
                                      <span className="text-slate-500">{rep.authorPuskesmas}</span>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                                      {rep.body}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>

            {/* New Comment Input */}
            <form
              onSubmit={handleAddComment}
              className="flex items-center gap-2 border-t border-slate-100 bg-white px-6 py-4"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  currentUser
                    ? 'Tulis tanggapan atau masukan Anda...'
                    : 'Masuk sebagai anggota untuk mengirim komentar...'
                }
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Kirim</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Event Flyer Lightbox Modal */}
      {previewFlyer && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Flyer ${previewFlyer.title}`}
          onClick={() => setPreviewFlyer(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-3xl overflow-hidden rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewFlyer(null)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-100"
              aria-label="Tutup pratinjau flyer"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewFlyer.src}
              alt={`Flyer ${previewFlyer.title}`}
              className="max-h-[82vh] w-auto rounded-xl object-contain mx-auto"
              referrerPolicy="no-referrer"
            />
            <p className="mt-2 px-2 pb-1 text-center text-xs sm:text-sm font-semibold text-slate-800">
              {previewFlyer.title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function KomunitasPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-slate-500">Memuat komunitas Sahabat TPG...</div>}>
      <KomunitasContent />
    </Suspense>
  );
}
