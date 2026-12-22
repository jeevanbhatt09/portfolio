/**
 * Zero-dependency URL & media-reference helpers kept separate from Zod schemas
 * so public pages never bundle Zod when only sanitizing URLs or WhatsApp links.
 */
export const MEDIA_SCHEME = 'fsmedia://';
const VALID_MEDIA_REF_REGEX = /^fsmedia:\/\/[a-zA-Z0-9_-]{1,128}$/;

export function isMediaRef(raw: string | undefined | null): boolean {
  if (!raw) return false;
  return VALID_MEDIA_REF_REGEX.test(raw.trim());
}

/**
 * Safely validate dynamic URLs before placing in href/src to block javascript:/data: schemes.
 */
export function sanitizeUrl(raw: string | undefined | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  if (VALID_MEDIA_REF_REGEX.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

export function buildWhatsAppUrl(phone: string | undefined | null, text?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return '';
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${digits}${query}`;
}
