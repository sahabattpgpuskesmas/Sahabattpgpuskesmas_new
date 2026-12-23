export const DEFAULT_GOOGLE_DRIVE_FOLDER_ID =
  process.env.NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_ID || '1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD';

export const DEFAULT_GOOGLE_DRIVE_FOLDER_URL =
  process.env.NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_URL ||
  `https://drive.google.com/drive/folders/${DEFAULT_GOOGLE_DRIVE_FOLDER_ID}?usp=sharing`;

/**
 * Extracts a Google Drive file ID from common share/view/download/uc URLs
 * or returns the raw ID if it already looks like a valid Drive ID.
 */
export function extractGoogleDriveFileId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  // Match /file/d/<ID>
  const fileMatch = value.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
  if (fileMatch?.[1]) return fileMatch[1];

  // Match /d/<ID>
  const shortMatch = value.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  if (shortMatch?.[1]) return shortMatch[1];

  // Match ?id=<ID> or &id=<ID>
  try {
    const url = new URL(value);
    if (url.hostname === 'drive.google.com' || url.hostname === 'docs.google.com') {
      const idParam = url.searchParams.get('id');
      if (idParam && /^[a-zA-Z0-9_-]{15,}$/.test(idParam)) {
        return idParam;
      }
    }
  } catch {
    // Not a full URL; check raw ID below
  }

  // Raw Drive file ID (letters, digits, underscore, dash)
  if (/^[a-zA-Z0-9_-]{20,60}$/.test(value)) {
    return value;
  }

  return null;
}

export function buildDriveImageUrl(fileId: string, width = 1200): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${width}`;
}

export function buildDrivePreviewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}

export function buildDriveViewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view?usp=sharing`;
}

export function buildDriveDownloadUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
}

/**
 * Normalizes any pasted Google Drive image URL into a reliable direct image URL.
 * Returns the original URL untouched if it is already a local or non-Drive URL.
 */
export function resolveDriveAssetImageUrl(input?: string): string | undefined {
  if (!input) return undefined;
  const trimmed = input.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('data:') || trimmed.startsWith('/')) {
    return trimmed;
  }

  if (trimmed.includes('drive.google.com')) {
    const fileId = extractGoogleDriveFileId(trimmed);
    if (fileId) return buildDriveImageUrl(fileId, 1200);
  }

  return trimmed;
}

/**
 * Normalizes any pasted Google Drive document/video link into view/preview/download URLs.
 */
export function normalizeDriveAssetLinks(input: string): {
  fileId: string | null;
  imageUrl: string;
  previewUrl: string;
  downloadUrl: string;
  viewUrl: string;
} {
  const fileId = extractGoogleDriveFileId(input);
  if (!fileId) {
    return {
      fileId: null,
      imageUrl: input.trim(),
      previewUrl: input.trim(),
      downloadUrl: input.trim(),
      viewUrl: input.trim(),
    };
  }
  return {
    fileId,
    imageUrl: buildDriveImageUrl(fileId, 1200),
    previewUrl: buildDrivePreviewUrl(fileId),
    downloadUrl: buildDriveDownloadUrl(fileId),
    viewUrl: buildDriveViewUrl(fileId),
  };
}
