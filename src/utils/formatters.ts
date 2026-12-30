import { MAX_LOGO_SIZE_BYTES, WHATSAPP_NUMBER_RAW } from '../constants/catalog';

/**
 * Generates an order code strictly matching #VEBEX-XXXXVBX
 * where XXXX are 4 random digits and suffix is always VBX.
 */
export function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#VEBEX-${num}VBX`;
}

/**
 * Strictly allows ONLY English letters (a-z, A-Z) and hyphen (-).
 * Spaces automatically become '-'. Numbers, Azerbaijani letters, and symbols are stripped.
 */
export function sanitizeSiteName(raw: string): string {
  return raw
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z-]/g, '')
    .replace(/-+/g, '-');
}

/**
 * Domain slug sanitizer for SpaceShip domain input.
 * Converts spaces to '-', keeps lowercase English letters, digits, and hyphens.
 */
export function sanitizeDomainSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-');
}

/**
 * Formats phone digits strictly into XX-XXX-XX-XX (9 digits).
 */
export function formatAzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 9);
  const parts: string[] = [];
  if (digits.length > 0) parts.push(digits.slice(0, 2));
  if (digits.length > 2) parts.push(digits.slice(2, 5));
  if (digits.length > 5) parts.push(digits.slice(5, 7));
  if (digits.length > 7) parts.push(digits.slice(7, 9));
  return parts.join('-');
}

export function isValidAzPhone(phone: string): boolean {
  return /^\d{2}-\d{3}-\d{2}-\d{2}$/.test(phone.trim());
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER_RAW}?text=${encodeURIComponent(message)}`;
}

export function validateLogoFile(file: File): string | null {
  if (file.type.startsWith('video/') || /\.(mp4|mov|avi|mkv|webm|flv|wmv|m4v)$/i.test(file.name)) {
    return 'Video əlavə etmək olmaz. Zəhmət olmasa yalnız şəkil faylı seçin (PNG, JPG, WebP, SVG).';
  }
  if (!file.type.startsWith('image/')) {
    return 'Yalnız şəkil faylları qəbul olunur (PNG, JPG, WebP, SVG, GIF).';
  }
  if (file.size > MAX_LOGO_SIZE_BYTES) {
    return 'Şəkil ölçüsü maksimum 20 MB ola bilər.';
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatHexInput(raw: string): string {
  let cleaned = raw.trim().replace(/[^0-9a-fA-F#]/g, '');
  if (!cleaned.startsWith('#')) {
    cleaned = `#${cleaned.replace(/#/g, '')}`;
  } else {
    cleaned = `#${cleaned.slice(1).replace(/#/g, '')}`;
  }
  return cleaned.slice(0, 7).toUpperCase();
}

export function isValidHex(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex);
}
