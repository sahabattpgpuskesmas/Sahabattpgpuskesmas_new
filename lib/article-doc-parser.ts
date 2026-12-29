import type { ArticleDocumentBlock, ArticleInlineRun, ArticleTextAlign } from './types';

const ALLOWED_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=\s]+$/i;

export const MAX_INLINE_ARTICLE_FILE_BYTES = 3.5 * 1024 * 1024; // 3.5 MB

export function formatFileSizeLabel(bytes: number): string {
  const kb = Math.max(1, Math.round(bytes / 1024));
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}

export function sanitizeHref(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed, 'https://sahabat-tpg.local');
    if (ALLOWED_LINK_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function sanitizeImageSrc(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) return trimmed;
  if (trimmed.startsWith('https://')) return trimmed;
  return undefined;
}

function parseTextAlign(el: Element): ArticleTextAlign | undefined {
  const styleAlign = (el as HTMLElement).style?.textAlign?.toLowerCase();
  const attrAlign = el.getAttribute('align')?.toLowerCase();
  const raw = styleAlign || attrAlign;
  if (raw === 'left' || raw === 'center' || raw === 'right' || raw === 'justify') {
    return raw;
  }
  return undefined;
}

function parseFontSize(el: Element): ArticleInlineRun['fontSize'] | undefined {
  const tag = el.tagName.toLowerCase();
  if (tag === 'font') {
    const size = el.getAttribute('size');
    if (size === '1' || size === '2') return 'sm';
    if (size === '3') return 'base';
    if (size === '4' || size === '5') return 'lg';
    if (size === '6' || size === '7') return 'xl';
  }
  const raw = (el as HTMLElement).style?.fontSize?.toLowerCase() || '';
  if (!raw) return undefined;
  if (raw === 'small' || raw === 'x-small' || raw.includes('12px') || raw.includes('13px') || raw.includes('14px')) {
    return 'sm';
  }
  if (raw === 'large' || raw.includes('18px') || raw.includes('20px')) return 'lg';
  if (raw === 'x-large' || raw === 'xx-large' || raw.includes('22px') || raw.includes('24px') || raw.includes('26px')) {
    return 'xl';
  }
  if (raw === 'medium' || raw.includes('15px') || raw.includes('16px')) return 'base';
  return undefined;
}

function collectRuns(
  node: Node,
  inherited: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strikethrough?: boolean;
    fontSize?: ArticleInlineRun['fontSize'];
    href?: string;
  } = {}
): ArticleInlineRun[] {
  const runs: ArticleInlineRun[] = [];

  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || '';
    if (text.length > 0) {
      runs.push({
        text,
        ...(inherited.bold ? { bold: true } : {}),
        ...(inherited.italic ? { italic: true } : {}),
        ...(inherited.underline ? { underline: true } : {}),
        ...(inherited.strikethrough ? { strikethrough: true } : {}),
        ...(inherited.fontSize ? { fontSize: inherited.fontSize } : {}),
        ...(inherited.href ? { href: inherited.href } : {}),
      });
    }
    return runs;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return runs;

  const el = node as Element;
  const tag = el.tagName.toLowerCase();

  if (tag === 'br') {
    runs.push({ text: '\n' });
    return runs;
  }

  const next = { ...inherited };
  if (tag === 'strong' || tag === 'b') next.bold = true;
  if (tag === 'em' || tag === 'i') next.italic = true;
  if (tag === 'u') next.underline = true;
  if (tag === 's' || tag === 'strike' || tag === 'del') next.strikethrough = true;

  const styleWeight = (el as HTMLElement).style?.fontWeight;
  if (styleWeight === 'bold' || Number(styleWeight) >= 600) next.bold = true;
  if ((el as HTMLElement).style?.fontStyle === 'italic') next.italic = true;
  const styleDeco = (el as HTMLElement).style?.textDecoration || '';
  if (styleDeco.includes('underline')) next.underline = true;
  if (styleDeco.includes('line-through')) next.strikethrough = true;

  const size = parseFontSize(el);
  if (size) next.fontSize = size;

  if (tag === 'a') {
    const safeUrl = sanitizeHref(el.getAttribute('href'));
    if (safeUrl) next.href = safeUrl;
  }

  el.childNodes.forEach((child) => {
    runs.push(...collectRuns(child, next));
  });

  return runs;
}

function hasVisibleText(runs: ArticleInlineRun[]): boolean {
  return runs.some((r) => r.text.trim().length > 0);
}

function extractBlocksFromHtml(html: string): ArticleDocumentBlock[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const blocks: ArticleDocumentBlock[] = [];

  const flushInlineBuffer = (nodes: Node[], align?: ArticleTextAlign) => {
    if (nodes.length === 0) return;
    const runs: ArticleInlineRun[] = [];
    nodes.forEach((n) => runs.push(...collectRuns(n)));
    if (hasVisibleText(runs)) {
      blocks.push({ type: 'paragraph', ...(align ? { align } : {}), runs });
    }
    nodes.length = 0;
  };

  const walk = (container: Element, inheritedAlign?: ArticleTextAlign) => {
    const inlineBuf: Node[] = [];
    Array.from(container.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        if ((child.textContent || '').trim().length > 0) inlineBuf.push(child);
        return;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) return;

      const el = child as Element;
      const tag = el.tagName.toLowerCase();
      const align = parseTextAlign(el) || inheritedAlign;

      if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
        flushInlineBuffer(inlineBuf, inheritedAlign);
        const level = Number(tag[1]) as 1 | 2 | 3 | 4;
        const runs = collectRuns(el);
        if (hasVisibleText(runs)) {
          blocks.push({ type: 'heading', level, ...(align ? { align } : {}), runs });
        }
        return;
      }

      if (tag === 'p') {
        flushInlineBuffer(inlineBuf, inheritedAlign);
        const imgs = Array.from(el.querySelectorAll('img'));
        const runs = collectRuns(el);
        if (hasVisibleText(runs)) {
          blocks.push({ type: 'paragraph', ...(align ? { align } : {}), runs });
        }
        imgs.forEach((img) => {
          const safeSrc = sanitizeImageSrc(img.getAttribute('src'));
          if (safeSrc) {
            blocks.push({
              type: 'image',
              src: safeSrc,
              alt: img.getAttribute('alt') || undefined,
            });
          }
        });
        return;
      }

      if (tag === 'blockquote') {
        flushInlineBuffer(inlineBuf, inheritedAlign);
        const runs = collectRuns(el);
        if (hasVisibleText(runs)) {
          blocks.push({ type: 'blockquote', ...(align ? { align } : {}), runs });
        }
        return;
      }

      if (tag === 'ul' || tag === 'ol') {
        flushInlineBuffer(inlineBuf, inheritedAlign);
        const items: ArticleInlineRun[][] = [];
        Array.from(el.children).forEach((li) => {
          if (li.tagName.toLowerCase() === 'li') {
            const runs = collectRuns(li);
            if (hasVisibleText(runs)) {
              items.push(runs);
            }
          }
        });
        if (items.length > 0) {
          blocks.push({ type: 'list', ordered: tag === 'ol', ...(align ? { align } : {}), items });
        }
        return;
      }

      if (tag === 'table') {
        flushInlineBuffer(inlineBuf, inheritedAlign);
        const rows: { isHeader?: boolean; cells: ArticleInlineRun[][] }[] = [];
        const trs = Array.from(el.querySelectorAll('tr'));
        trs.forEach((tr, rowIdx) => {
          const cellEls = Array.from(tr.children).filter(
            (c) => c.tagName.toLowerCase() === 'td' || c.tagName.toLowerCase() === 'th'
          );
          if (cellEls.length === 0) return;
          const isHeader =
            tr.parentElement?.tagName.toLowerCase() === 'thead' ||
            cellEls.every((c) => c.tagName.toLowerCase() === 'th') ||
            rowIdx === 0;
          const cells = cellEls.map((c) => collectRuns(c));
          rows.push({ isHeader, cells });
        });
        if (rows.length > 0) {
          blocks.push({ type: 'table', rows });
        }
        return;
      }

      if (tag === 'img') {
        flushInlineBuffer(inlineBuf, inheritedAlign);
        const safeSrc = sanitizeImageSrc(el.getAttribute('src'));
        if (safeSrc) {
          blocks.push({
            type: 'image',
            src: safeSrc,
            alt: el.getAttribute('alt') || undefined,
          });
        }
        return;
      }

      if (tag === 'div' || tag === 'section' || tag === 'article') {
        flushInlineBuffer(inlineBuf, inheritedAlign);
        const hasBlockChildren = Array.from(el.children).some((c) =>
          ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'table', 'section', 'article'].includes(
            c.tagName.toLowerCase()
          )
        );
        if (hasBlockChildren) {
          walk(el, align);
        } else {
          const runs = collectRuns(el);
          if (hasVisibleText(runs)) {
            blocks.push({ type: 'paragraph', ...(align ? { align } : {}), runs });
          }
        }
        return;
      }

      // Inline element directly inside body/container
      inlineBuf.push(el);
    });
    flushInlineBuffer(inlineBuf, inheritedAlign);
  };

  walk(doc.body);
  return blocks;
}

export function parseRichHtmlToBlocks(html: string): ArticleDocumentBlock[] {
  if (typeof window === 'undefined' || !html || !html.trim()) return [];
  return extractBlocksFromHtml(html);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function runsToSafeHtml(runs: ArticleInlineRun[]): string {
  return runs
    .map((run) => {
      if (run.text === '\n') return '<br />';
      let chunk = escapeHtml(run.text);
      if (run.fontSize === 'sm') chunk = `<span style="font-size:13px">${chunk}</span>`;
      if (run.fontSize === 'lg') chunk = `<span style="font-size:18px">${chunk}</span>`;
      if (run.fontSize === 'xl') chunk = `<span style="font-size:22px">${chunk}</span>`;
      if (run.strikethrough) chunk = `<s>${chunk}</s>`;
      if (run.underline) chunk = `<u>${chunk}</u>`;
      if (run.italic) chunk = `<em>${chunk}</em>`;
      if (run.bold) chunk = `<strong>${chunk}</strong>`;
      if (run.href) {
        const safeUrl = sanitizeHref(run.href);
        if (safeUrl) {
          chunk = `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${chunk}</a>`;
        }
      }
      return chunk;
    })
    .join('');
}

export function blocksToSafeEditorHtml(blocks: ArticleDocumentBlock[]): string {
  return blocks
    .map((block) => {
      const alignStyle =
        'align' in block && block.align ? ` style="text-align:${block.align}"` : '';
      if (block.type === 'heading') {
        const tag = `h${block.level}`;
        return `<${tag}${alignStyle}>${runsToSafeHtml(block.runs)}</${tag}>`;
      }
      if (block.type === 'paragraph') {
        return `<p${alignStyle}>${runsToSafeHtml(block.runs)}</p>`;
      }
      if (block.type === 'blockquote') {
        return `<blockquote${alignStyle}>${runsToSafeHtml(block.runs)}</blockquote>`;
      }
      if (block.type === 'list') {
        const tag = block.ordered ? 'ol' : 'ul';
        const items = block.items.map((item) => `<li>${runsToSafeHtml(item)}</li>`).join('');
        return `<${tag}${alignStyle}>${items}</${tag}>`;
      }
      if (block.type === 'image') {
        const safeSrc = sanitizeImageSrc(block.src);
        if (!safeSrc) return '';
        return `<p><img src="${escapeHtml(safeSrc)}" alt="${escapeHtml(block.alt || '')}" /></p>`;
      }
      return '';
    })
    .filter(Boolean)
    .join('');
}

export function plainParagraphsToEditorHtml(paragraphs: string[]): string {
  return paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');
}

export function blocksToPlainParagraphs(blocks: ArticleDocumentBlock[]): string[] {
  const paragraphs: string[] = [];
  blocks.forEach((block) => {
    if (block.type === 'heading' || block.type === 'paragraph' || block.type === 'blockquote') {
      const text = block.runs.map((r) => r.text).join('').trim();
      if (text) paragraphs.push(text);
    } else if (block.type === 'list') {
      block.items.forEach((item, idx) => {
        const text = item.map((r) => r.text).join('').trim();
        if (text) paragraphs.push(`${block.ordered ? `${idx + 1}.` : '-'} ${text}`);
      });
    } else if (block.type === 'table') {
      block.rows.forEach((row) => {
        const line = row.cells.map((cell) => cell.map((r) => r.text).join('').trim()).join(' | ');
        if (line.trim()) paragraphs.push(line);
      });
    }
  });
  return paragraphs;
}

function parsePlainOrMarkdownText(raw: string): ArticleDocumentBlock[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: ArticleDocumentBlock[] = [];
  let listBuffer: { ordered: boolean; items: ArticleInlineRun[][] } | null = null;
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    const text = paragraphBuffer.join(' ').trim();
    if (text) {
      blocks.push({ type: 'paragraph', runs: [{ text }] });
    }
    paragraphBuffer = [];
  };

  const flushList = () => {
    if (listBuffer && listBuffer.items.length > 0) {
      blocks.push({ type: 'list', ordered: listBuffer.ordered, items: listBuffer.items });
    }
    listBuffer = null;
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      return;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      blocks.push({ type: 'heading', level, runs: [{ text: headingMatch[2].trim() }] });
      return;
    }

    const quoteMatch = line.match(/^>\s+(.*)$/);
    if (quoteMatch) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'blockquote', runs: [{ text: quoteMatch[1].trim() }] });
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      flushParagraph();
      if (!listBuffer || listBuffer.ordered) {
        flushList();
        listBuffer = { ordered: false, items: [] };
      }
      listBuffer.items.push([{ text: bulletMatch[1].trim() }]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.*)$/);
    if (orderedMatch) {
      flushParagraph();
      if (!listBuffer || !listBuffer.ordered) {
        flushList();
        listBuffer = { ordered: true, items: [] };
      }
      listBuffer.items.push([{ text: orderedMatch[1].trim() }]);
      return;
    }

    flushList();
    paragraphBuffer.push(line);
  });

  flushParagraph();
  flushList();
  return blocks;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Gagal membaca file.'));
    };
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

export interface ParsedArticleDocument {
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'DOC' | 'TXT' | 'MD';
  fileSize: string;
  dataUrl?: string;
  blocks: ArticleDocumentBlock[];
  plainParagraphs: string[];
  summaryNote: string;
  warning?: string;
}

export async function parseArticleDocumentFile(file: File): Promise<ParsedArticleDocument> {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const fileSize = formatFileSizeLabel(file.size);
  const canInlineStore = file.size <= MAX_INLINE_ARTICLE_FILE_BYTES;

  if (ext === 'pdf' || file.type === 'application/pdf') {
    const dataUrl = canInlineStore ? await readAsDataUrl(file) : undefined;
    return {
      fileName: file.name,
      fileType: 'PDF',
      fileSize,
      dataUrl,
      blocks: [],
      plainParagraphs: [],
      summaryNote: canInlineStore
        ? `PDF "${file.name}" (${fileSize}) siap ditampilkan penuh sesuai dokumen asli.`
        : `PDF "${file.name}" (${fileSize}) melebihi batas 3,5 MB untuk pratinjau lokal. Disarankan unggah ke Google Drive lalu tempel linknya.`,
      warning: canInlineStore
        ? undefined
        : 'Ukuran file PDF melebihi 3,5 MB. Untuk tampilan permanen & cepat di seluruh perangkat, tempel link Google Drive PDF Anda.',
    };
  }

  if (ext === 'docx') {
    const arrayBuffer = await file.arrayBuffer();
    const mammothMod = await import('mammoth');
    const mammoth = mammothMod.default || mammothMod;
    const result = await mammoth.convertToHtml({ arrayBuffer });
    const blocks = extractBlocksFromHtml(result.value || '');
    const plainParagraphs = blocksToPlainParagraphs(blocks);
    const dataUrl = canInlineStore ? await readAsDataUrl(file) : undefined;

    const tableCount = blocks.filter((b) => b.type === 'table').length;
    const headingCount = blocks.filter((b) => b.type === 'heading').length;

    return {
      fileName: file.name,
      fileType: 'DOCX',
      fileSize,
      dataUrl,
      blocks,
      plainParagraphs,
      summaryNote: `Word DOCX terbaca: ${blocks.length} bagian (${headingCount} judul, ${tableCount} tabel). Tampilan mengikuti dokumen asli.`,
      warning: canInlineStore
        ? undefined
        : 'Isi dokumen berhasil dibaca untuk ditampilkan di halaman artikel. Untuk unduhan file asli > 3,5 MB, tambahkan link Google Drive.',
    };
  }

  if (ext === 'txt' || ext === 'md') {
    const text = await file.text();
    const blocks = parsePlainOrMarkdownText(text);
    const plainParagraphs = blocksToPlainParagraphs(blocks);
    const dataUrl = canInlineStore ? await readAsDataUrl(file) : undefined;

    return {
      fileName: file.name,
      fileType: ext === 'md' ? 'MD' : 'TXT',
      fileSize,
      dataUrl,
      blocks,
      plainParagraphs,
      summaryNote: `Dokumen ${ext.toUpperCase()} terbaca: ${blocks.length} blok konten siap ditampilkan.`,
    };
  }

  if (ext === 'doc') {
    const dataUrl = canInlineStore ? await readAsDataUrl(file) : undefined;
    return {
      fileName: file.name,
      fileType: 'DOC',
      fileSize,
      dataUrl,
      blocks: [],
      plainParagraphs: [],
      summaryNote: `File DOC lama (${file.name}). Untuk pratinjau isi otomatis di dalam halaman, simpan sebagai .docx atau .pdf, atau tempel link Google Drive.`,
      warning:
        'Format .doc lama tidak dapat dikonversi langsung di browser. Simpan ulang sebagai .docx/.pdf atau tempel tautan Google Drive agar tampil penuh di halaman artikel.',
    };
  }

  throw new Error('Format file belum didukung. Gunakan PDF, DOCX, DOC, TXT, atau MD.');
}
