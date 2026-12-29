'use client';

import React from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import type { ArticleDocumentBlock, ArticleInlineRun, NutritionArticle } from '@/lib/types';
import { sanitizeHref, sanitizeImageSrc } from '@/lib/article-doc-parser';
import { buildDrivePreviewUrl, buildDriveViewUrl } from '@/lib/google-drive';

const FONT_SIZE_CLASS = {
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
} as const;

const ALIGN_CLASS = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
  justify: 'text-justify',
} as const;

function InlineRuns({ runs }: { runs: ArticleInlineRun[] }) {
  return (
    <>
      {runs.map((run, idx) => {
        if (run.text === '\n') return <br key={idx} />;
        let content: React.ReactNode = run.text;
        if (run.bold) content = <strong>{content}</strong>;
        if (run.italic) content = <em>{content}</em>;
        if (run.underline) content = <span className="underline">{content}</span>;
        if (run.strikethrough) content = <span className="line-through">{content}</span>;
        if (run.fontSize) {
          content = <span className={FONT_SIZE_CLASS[run.fontSize]}>{content}</span>;
        }
        if (run.href) {
          const safeUrl = sanitizeHref(run.href);
          if (safeUrl) {
            return (
              <a
                key={idx}
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-700 underline hover:text-teal-900"
              >
                {content}
              </a>
            );
          }
        }
        return <React.Fragment key={idx}>{content}</React.Fragment>;
      })}
    </>
  );
}

function DocumentBlocks({ blocks }: { blocks: ArticleDocumentBlock[] }) {
  return (
    <div className="space-y-4 text-base leading-[1.8] text-slate-800">
      {blocks.map((block, idx) => {
        const alignClass =
          'align' in block && block.align ? ALIGN_CLASS[block.align] : '';

        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h2 key={idx} className={`pt-3 font-display text-2xl font-extrabold text-[#0E3B49] ${alignClass}`}>
                <InlineRuns runs={block.runs} />
              </h2>
            );
          }
          if (block.level === 2) {
            return (
              <h3 key={idx} className={`pt-2 font-display text-xl font-bold text-[#0E3B49] ${alignClass}`}>
                <InlineRuns runs={block.runs} />
              </h3>
            );
          }
          return (
            <h4 key={idx} className={`pt-1 font-display text-base sm:text-lg font-bold text-slate-900 ${alignClass}`}>
              <InlineRuns runs={block.runs} />
            </h4>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <p key={idx} className={`text-slate-700 whitespace-pre-line ${alignClass}`}>
              <InlineRuns runs={block.runs} />
            </p>
          );
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={idx}
              className={`rounded-r-xl border-l-4 border-teal-500 bg-teal-50/50 px-4 py-3 text-sm sm:text-base italic text-slate-700 ${alignClass}`}
            >
              <InlineRuns runs={block.runs} />
            </blockquote>
          );
        }

        if (block.type === 'list') {
          if (block.ordered) {
            return (
              <ol key={idx} className={`list-decimal space-y-1.5 pl-6 text-slate-700 ${alignClass}`}>
                {block.items.map((item, i) => (
                  <li key={i}>
                    <InlineRuns runs={item} />
                  </li>
                ))}
              </ol>
            );
          }
          return (
            <ul key={idx} className={`list-disc space-y-1.5 pl-6 text-slate-700 ${alignClass}`}>
              {block.items.map((item, i) => (
                <li key={i}>
                  <InlineRuns runs={item} />
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'table') {
          return (
            <div key={idx} className="overflow-x-auto rounded-xl border border-slate-200 my-4">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <tbody>
                  {block.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={
                        row.isHeader
                          ? 'bg-teal-50 font-semibold text-teal-950'
                          : rIdx % 2 === 1
                            ? 'bg-slate-50/50'
                            : 'bg-white'
                      }
                    >
                      {row.cells.map((cell, cIdx) =>
                        row.isHeader ? (
                          <th key={cIdx} className="border border-slate-200 px-3 py-2 align-top">
                            <InlineRuns runs={cell} />
                          </th>
                        ) : (
                          <td key={cIdx} className="border border-slate-200 px-3 py-2 align-top">
                            <InlineRuns runs={cell} />
                          </td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'image') {
          const safeSrc = sanitizeImageSrc(block.src);
          if (!safeSrc) return null;
          return (
            <figure key={idx} className="my-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeSrc}
                alt={block.alt || 'Gambar lampiran dokumen artikel'}
                className="mx-auto max-h-[540px] w-auto rounded-xl object-contain"
              />
              {block.alt && (
                <figcaption className="mt-2 text-center text-xs text-slate-500">
                  {block.alt}
                </figcaption>
              )}
            </figure>
          );
        }

        return null;
      })}
    </div>
  );
}

export function ArticleDocumentRenderer({ article }: { article: NutritionArticle }) {
  const hasBlocks = Array.isArray(article.attachmentBlocks) && article.attachmentBlocks.length > 0;
  const hasPdfDataUrl =
    article.attachmentFileType === 'PDF' &&
    typeof article.attachmentDataUrl === 'string' &&
    article.attachmentDataUrl.startsWith('data:application/pdf');
  const hasDrivePreview = Boolean(article.attachmentDriveFileId);
  const downloadHref = article.attachmentDownloadUrl || article.attachmentDataUrl;
  const viewHref =
    article.attachmentViewUrl ||
    (article.attachmentDriveFileId ? buildDriveViewUrl(article.attachmentDriveFileId) : undefined);

  const hasFileAttachment = Boolean(
    article.attachmentFileName || hasPdfDataUrl || hasDrivePreview || downloadHref
  );

  if (!hasFileAttachment && !hasBlocks) return null;

  return (
    <div className="space-y-5">
      {/* Toolbar Info Dokumen Asli (hanya tampil jika ada file/tautan terlampir) */}
      {hasFileAttachment && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/60 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs sm:text-sm font-bold text-[#0E3B49]">
                {article.attachmentFileName || 'Dokumen Artikel Terlampir'}
              </p>
              <p className="text-[11px] text-teal-800">
                Format: {article.attachmentFileType || 'Dokumen'}
                {article.attachmentFileSize ? ` · ${article.attachmentFileSize}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewHref && (
              <a
                href={viewHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buka Dokumen</span>
              </a>
            )}
            {downloadHref && (
              <a
                href={downloadHref}
                download={article.attachmentFileName || `${article.slug}.${(article.attachmentFileType || 'pdf').toLowerCase()}`}
                target={article.attachmentDownloadUrl ? '_blank' : undefined}
                rel={article.attachmentDownloadUrl ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unduh File Asli</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Inline PDF Viewer */}
      {hasPdfDataUrl && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
          <iframe
            src={article.attachmentDataUrl}
            title={article.attachmentFileName || article.title}
            className="h-[680px] w-full bg-white"
          />
        </div>
      )}

      {/* Google Drive Document Preview (when no inline PDF/DOCX blocks) */}
      {!hasPdfDataUrl && !hasBlocks && hasDrivePreview && article.attachmentDriveFileId && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
          <iframe
            src={buildDrivePreviewUrl(article.attachmentDriveFileId)}
            title={article.attachmentFileName || article.title}
            className="h-[680px] w-full bg-white"
            allow="autoplay"
          />
        </div>
      )}

      {/* Structured Word / Rich Text / Markdown / Text Blocks */}
      {hasBlocks && article.attachmentBlocks && (
        <div
          className={
            hasFileAttachment
              ? 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs'
              : 'max-w-3xl'
          }
        >
          <DocumentBlocks blocks={article.attachmentBlocks} />
        </div>
      )}
    </div>
  );
}
