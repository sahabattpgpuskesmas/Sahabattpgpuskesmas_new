import { EducationalMedia, NutritionDocument } from './types';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadNutritionDocument(doc: NutritionDocument) {
  if (doc.driveDownloadUrl) {
    const anchor = document.createElement('a');
    anchor.href = doc.driveDownloadUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  if (doc.fileDataUrl) {
    const anchor = document.createElement('a');
    anchor.href = doc.fileDataUrl;
    anchor.download = doc.fileName || `${doc.title}.${doc.fileFormat.toLowerCase()}`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  if (doc.fileFormat === 'XLS') {
    const csvRows = [
      ['SAHABAT TENAGA PELAKSANA GIZI - FORMAT LAPORAN'],
      ['Judul Dokumen', doc.title],
      ['Program', doc.programCategory],
      ['Jenis', doc.documentType],
      ['Tanggal Unggah', doc.uploadDate],
      [],
      ['No', 'Posyandu / Desa', 'Sasaran (S)', 'Ditimbang (D)', 'Naik BB (N)', 'Gizi Kurang', 'Stunting', 'Catatan Tindak Lanjut'],
      ['1', 'Posyandu Melati 01', '45', '42', '36', '2', '3', 'Pendampingan PMT Lokal'],
      ['2', 'Posyandu Anggrek 02', '52', '48', '41', '1', '2', 'Konseling PMBA Rutin'],
      ['3', 'Posyandu Kenanga 03', '38', '35', '30', '2', '1', 'Kunjungan Rumah Kader'],
    ];
    const csvContent = csvRows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, doc.fileName.endsWith('.csv') ? doc.fileName : `${doc.id}-template.csv`);
    return;
  }

  const lines = [
    '====================================================================',
    'SAHABAT TENAGA PELAKSANA GIZI',
    'Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia',
    '====================================================================',
    '',
    `Judul Dokumen   : ${doc.title}`,
    `Kategori Program: ${doc.programCategory}`,
    `Jenis Dokumen   : ${doc.documentType} (${doc.fileFormat})`,
    `Penyusun        : ${doc.authorName}`,
    `Tanggal Unggah  : ${doc.uploadDate}`,
    '',
    'RINGKASAN DOKUMEN:',
    doc.description,
    '',
    ...doc.previewSections.flatMap((section) => [
      section.heading.toUpperCase(),
      ...section.points.map((point) => `  - ${point}`),
      '',
    ]),
    '--------------------------------------------------------------------',
    'Diunduh melalui Portal Sahabat Tenaga Pelaksana Gizi.',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
  triggerBlobDownload(blob, doc.fileName || `${doc.id}-dokumen.txt`);
}

export function downloadEducationalMedia(media: EducationalMedia) {
  if (media.driveDownloadUrl) {
    const anchor = document.createElement('a');
    anchor.href = media.driveDownloadUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  if (media.fileDataUrl) {
    const anchor = document.createElement('a');
    anchor.href = media.fileDataUrl;
    anchor.download = `${media.title.toLowerCase().replace(/\s+/g, '-')}.${media.fileFormat.toLowerCase()}`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  if (media.imageUrl) {
    const anchor = document.createElement('a');
    anchor.href = media.imageUrl;
    anchor.download = `${media.title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  // Generate clean printable SVG poster/leaflet asset for immediate use
  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
  <rect width="900" height="1200" fill="#F2FBF9" />
  <rect x="40" y="40" width="820" height="1120" rx="32" fill="#FFFFFF" stroke="#0D9488" stroke-width="4" />
  <rect x="40" y="40" width="820" height="220" rx="32" fill="#0D9488" />
  <text x="90" y="120" font-family="sans-serif" font-size="24" font-weight="600" fill="#CCFBF1">SAHABAT TENAGA PELAKSANA GIZI · ${media.mediaCategory.toUpperCase()}</text>
  <text x="90" y="185" font-family="sans-serif" font-size="38" font-weight="700" fill="#FFFFFF">${media.title.slice(0, 42)}</text>
  <text x="90" y="230" font-family="sans-serif" font-size="22" fill="#E6FFFA">Topik: ${media.topic} · ${media.subtitle}</text>
  <text x="90" y="340" font-family="sans-serif" font-size="26" font-weight="700" fill="#0F3D4C">Pesan Kunci Edukasi Gizi:</text>
  ${media.keyHighlights
    .map(
      (item, idx) =>
        `<rect x="90" y="${380 + idx * 140}" width="720" height="105" rx="18" fill="#F0FDFA" stroke="#99F6E4" stroke-width="2" />
         <text x="125" y="${440 + idx * 140}" font-family="sans-serif" font-size="22" fill="#134E4A">${idx + 1}. ${item.slice(0, 62)}</text>`
    )
    .join('\n')}
  <text x="90" y="1095" font-family="sans-serif" font-size="20" fill="#475569">Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia</text>
</svg>`;

  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, `${media.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`);
}

export function formatCurrencyIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateID(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
