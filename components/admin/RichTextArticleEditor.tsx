'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-react';
import { sanitizeHref } from '@/lib/article-doc-parser';

interface RichTextArticleEditorProps {
  /** Monotonic version bumped only when parent programmatically resets/loads content */
  contentVersion: number;
  /** Safe HTML generated from blocksToSafeEditorHtml / plainParagraphsToEditorHtml */
  initialHtml: string;
  placeholder?: string;
  onChange: (html: string, plainText: string) => void;
}

export function RichTextArticleEditor({
  contentVersion,
  initialHtml,
  placeholder = 'Tulis dan rapikan isi artikel di sini (tebal, miring, ukuran huruf, rata kiri/tengah/kanan/justify)...',
  onChange,
}: RichTextArticleEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [isEmpty, setIsEmpty] = useState(!initialHtml.trim());
  const [wordCount, setWordCount] = useState(0);

  const syncMetricsAndEmit = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    const plain = (el.innerText || '').trim();
    setIsEmpty(plain.length === 0 && !html.includes('<img'));
    setWordCount(plain ? plain.split(/\s+/).filter(Boolean).length : 0);
    onChange(html, plain);
  };

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    el.innerHTML = initialHtml;
    const plain = (el.innerText || '').trim();
    setIsEmpty(plain.length === 0 && !initialHtml.includes('<img'));
    setWordCount(plain ? plain.split(/\s+/).filter(Boolean).length : 0);
  }, [contentVersion, initialHtml]);

  const exec = (command: string, value?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand('styleWithCSS', false, 'false');
      document.execCommand(command, false, value);
    } catch {
      // Ignore unsupported execCommand options gracefully
    }
    syncMetricsAndEmit();
  };

  const handleHeadingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const tag = e.target.value;
    if (!tag) return;
    exec('formatBlock', tag);
    e.target.value = '';
  };

  const handleSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value;
    if (!size) return;
    // execCommand fontSize accepts 1..7 (2=small, 3=normal, 4=large, 6=xl)
    exec('fontSize', size);
    e.target.value = '';
  };

  const openLinkBar = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    setLinkUrl('');
    setLinkOpen((prev) => !prev);
  };

  const applyLink = () => {
    const safeUrl = sanitizeHref(linkUrl);
    if (!safeUrl) {
      setLinkOpen(false);
      return;
    }
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
    try {
      document.execCommand('createLink', false, safeUrl);
    } catch {
      // Ignore if browser rejects createLink
    }
    setLinkOpen(false);
    setLinkUrl('');
    savedRangeRef.current = null;
    syncMetricsAndEmit();
  };

  const btnClass =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-700 hover:border-slate-200 hover:bg-white hover:text-teal-800 transition-colors';

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/15">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-2">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('undo')}
          className={btnClass}
          title="Urungkan (Undo)"
          aria-label="Urungkan"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('redo')}
          className={btnClass}
          title="Ulangi (Redo)"
          aria-label="Ulangi"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />

        <select
          defaultValue=""
          onChange={handleHeadingChange}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none"
          aria-label="Gaya paragraf atau judul"
          title="Gaya Paragraf / Heading"
        >
          <option value="" disabled>
            Gaya Teks
          </option>
          <option value="P">Paragraf Normal</option>
          <option value="H1">Judul Besar (H1)</option>
          <option value="H2">Subjudul (H2)</option>
          <option value="H3">Subjudul Kecil (H3)</option>
        </select>

        <select
          defaultValue=""
          onChange={handleSizeChange}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none"
          aria-label="Ukuran huruf"
          title="Ukuran Huruf"
        >
          <option value="" disabled>
            Ukuran
          </option>
          <option value="2">Kecil</option>
          <option value="3">Normal</option>
          <option value="4">Besar</option>
          <option value="6">Sangat Besar</option>
        </select>

        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('bold')}
          className={btnClass}
          title="Tebal (Bold)"
          aria-label="Tebal"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('italic')}
          className={btnClass}
          title="Miring (Italic)"
          aria-label="Miring"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('underline')}
          className={btnClass}
          title="Garis Bawah (Underline)"
          aria-label="Garis bawah"
        >
          <Underline className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('strikeThrough')}
          className={btnClass}
          title="Coret (Strikethrough)"
          aria-label="Coret"
        >
          <Strikethrough className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('justifyLeft')}
          className={btnClass}
          title="Rata Kiri"
          aria-label="Rata kiri"
        >
          <AlignLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('justifyCenter')}
          className={btnClass}
          title="Rata Tengah"
          aria-label="Rata tengah"
        >
          <AlignCenter className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('justifyRight')}
          className={btnClass}
          title="Rata Kanan"
          aria-label="Rata kanan"
        >
          <AlignRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('justifyFull')}
          className={btnClass}
          title="Rata Kiri Kanan (Justify)"
          aria-label="Rata kiri kanan"
        >
          <AlignJustify className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('insertUnorderedList')}
          className={btnClass}
          title="Daftar Poin"
          aria-label="Daftar poin"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('insertOrderedList')}
          className={btnClass}
          title="Daftar Nomor"
          aria-label="Daftar nomor"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('formatBlock', 'BLOCKQUOTE')}
          className={btnClass}
          title="Kutipan"
          aria-label="Kutipan"
        >
          <Quote className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={openLinkBar}
          className={`${btnClass} ${linkOpen ? 'bg-teal-100 text-teal-800 border-teal-200' : ''}`}
          title="Sisipkan Tautan"
          aria-label="Sisipkan tautan"
        >
          <Link2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('removeFormat')}
          className={btnClass}
          title="Hapus Format Teks"
          aria-label="Hapus format teks"
        >
          <RemoveFormatting className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Inline Link Input (no window.prompt) */}
      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-teal-100 bg-teal-50/60 px-3 py-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="Tempel URL tautan (contoh: https://...)"
            className="flex-1 min-w-[200px] rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={applyLink}
            className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
          >
            Terapkan
          </button>
          <button
            type="button"
            onClick={() => setLinkOpen(false)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Batal
          </button>
        </div>
      )}

      {/* Editable Content Area */}
      <div className="relative">
        {isEmpty && (
          <div className="pointer-events-none absolute left-4 top-3.5 right-4 text-sm text-slate-400">
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncMetricsAndEmit}
          onBlur={syncMetricsAndEmit}
          className="prose prose-sm sm:prose-base max-w-none min-h-[220px] max-h-[520px] overflow-y-auto px-4 py-3.5 text-slate-800 focus:outline-none [&_h1]:text-2xl [&_h1]:font-extrabold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_blockquote]:border-l-4 [&_blockquote]:border-teal-500 [&_blockquote]:bg-teal-50/50 [&_blockquote]:px-3 [&_blockquote]:py-1 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-teal-700 [&_a]:underline"
        />
      </div>

      {/* Footer Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-3.5 py-1.5 text-[11px] text-slate-500">
        <span>Pilih teks lalu gunakan tombol di atas untuk mengatur tebal, miring, ukuran, atau perataan.</span>
        <span className="font-mono font-semibold tabular-nums text-slate-600">
          {wordCount} kata
        </span>
      </div>
    </div>
  );
}
