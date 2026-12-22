import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './config';
import { MEDIA_SCHEME, isMediaRef } from '../utils/urlHelpers';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/webp', 'image/png'] as const;
type AllowedMime = (typeof ALLOWED_IMAGE_TYPES)[number];

const MAX_DATA_URL_LENGTH = 850_000; // safely below 900,000 rule limit & 1 MB Firestore doc cap
const memoryCache = new Map<string, string>();
const inflightRequests = new Map<string, Promise<string | null>>();

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = url;
  });
}

function canvasToDataUrl(canvas: HTMLCanvasElement, mime: AllowedMime, quality: number): string {
  return canvas.toDataURL(mime, quality);
}

/**
 * Compresses any uploaded raster image to a crisp WebP/JPEG data URL guaranteed
 * to stay under Firestore's document size limit.
 */
async function compressImageToDataUrl(file: File): Promise<{
  dataUrl: string;
  contentType: AllowedMime;
}> {
  const img = await loadImageElement(file);
  const preferredMime: AllowedMime =
    file.type === 'image/png' ? 'image/webp' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';

  // Fast path: small already-compatible file can be stored directly
  if (
    ALLOWED_IMAGE_TYPES.includes(file.type as AllowedMime) &&
    file.size <= 550_000
  ) {
    const direct = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to encode image.'));
      reader.readAsDataURL(file);
    });
    if (direct.length <= MAX_DATA_URL_LENGTH) {
      return { dataUrl: direct, contentType: file.type as AllowedMime };
    }
  }

  // Adaptive resize & quality loop for larger images
  const edgeSteps = [1400, 1120, 880, 680];
  const qualitySteps = [0.84, 0.72, 0.6];

  for (const maxEdge of edgeSteps) {
    const ratio = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * ratio));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable for image compression.');

    if (preferredMime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);

    for (const q of qualitySteps) {
      let dataUrl = canvasToDataUrl(canvas, preferredMime, q);
      let usedMime: AllowedMime = preferredMime;
      // Safari fallback when canvas ignores image/webp and outputs image/png
      if (dataUrl.startsWith('data:image/png') && preferredMime === 'image/webp') {
        dataUrl = canvasToDataUrl(canvas, 'image/jpeg', q);
        usedMime = 'image/jpeg';
      }
      if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
        return { dataUrl, contentType: usedMime };
      }
    }
  }

  throw new Error('Image is too complex to optimize below 850 KB. Try cropping it smaller.');
}

/**
 * Stores an optimized image in Firestore's /media collection and returns an
 * fsmedia://<id> reference usable in <SafeImage> and ImageCropModal.
 */
export async function saveMediaToFirestore(
  folder: 'profile' | 'projects' | 'certificates' | 'blog',
  file: File,
): Promise<{ url: string; filename: string; path: string }> {
  const { dataUrl, contentType } = await compressImageToDataUrl(file);
  const safeName = (file.name || 'image').slice(0, 160);

  const docRef = await addDoc(collection(db, 'media'), {
    dataUrl,
    contentType,
    folder,
    filename: safeName,
    size: dataUrl.length,
    createdAt: serverTimestamp(),
  });

  const mediaUrl = `${MEDIA_SCHEME}${docRef.id}`;
  memoryCache.set(mediaUrl, dataUrl);

  return {
    url: mediaUrl,
    filename: safeName,
    path: `media/${docRef.id}`,
  };
}

const SESSION_PREFIX = 'jb_media_';

function readSessionCache(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(`${SESSION_PREFIX}${key}`);
  } catch {
    return null;
  }
}

function writeSessionCache(key: string, dataUrl: string): void {
  if (typeof window === 'undefined' || dataUrl.length > 500_000) return;
  try {
    window.sessionStorage.setItem(`${SESSION_PREFIX}${key}`, dataUrl);
  } catch {
    // Ignore sessionStorage quota limits
  }
}

/**
 * Resolves an fsmedia://<id> reference to a displayable data URL with in-memory
 * + sessionStorage caching and concurrent request deduplication.
 */
export async function resolveMediaUrl(src: string): Promise<string | null> {
  const trimmed = src.trim();
  if (!isMediaRef(trimmed)) return trimmed || null;

  const cached = memoryCache.get(trimmed);
  if (cached) return cached;

  const mediaId = trimmed.slice(MEDIA_SCHEME.length);
  const sessionCached = readSessionCache(mediaId);
  if (sessionCached && /^data:image\/(jpeg|webp|png);base64,/.test(sessionCached)) {
    memoryCache.set(trimmed, sessionCached);
    return sessionCached;
  }

  const inflight = inflightRequests.get(trimmed);
  if (inflight) return inflight;

  const request = (async () => {
    try {
      const snap = await getDoc(doc(db, 'media', mediaId));
      if (!snap.exists()) return null;
      const dataUrl = snap.data()?.dataUrl;
      if (typeof dataUrl === 'string' && /^data:image\/(jpeg|webp|png);base64,/.test(dataUrl)) {
        memoryCache.set(trimmed, dataUrl);
        writeSessionCache(mediaId, dataUrl);
        return dataUrl;
      }
      return null;
    } catch (err) {
      console.error('Could not load uploaded image from Firestore:', err);
      return null;
    } finally {
      inflightRequests.delete(trimmed);
    }
  })();

  inflightRequests.set(trimmed, request);
  return request;
}

/**
 * Converts a base64 image data URL into a File object for re-cropping.
 */
export function dataUrlToFile(dataUrl: string, fallbackName = 'image'): File {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Invalid image format.');
  }
  const mime = match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
  return new File([bytes], `${fallbackName}.${ext}`, { type: mime });
}
