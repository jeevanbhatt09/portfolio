import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import app from './config';

const storage = getStorage(app);

export type StorageFolder = 'profile' | 'projects' | 'certificates' | 'resume';

// Cloudinary unsigned upload preset. The preset name is public by design;
// security restrictions should be configured in the Cloudinary dashboard.
const CLOUDINARY_CLOUD_NAME = 'mwxlcydo';
const CLOUDINARY_UPLOAD_PRESET = 'images';

function safeFilename(original: string): string {
  const clean = original
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
  return `${Date.now()}-${clean || 'file'}`;
}

async function uploadImageToCloudinary(
  folder: StorageFolder,
  file: File,
): Promise<{ url: string; filename: string; path: string }> {
  const body = new FormData();
  body.append('file', file);
  body.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  body.append('folder', `portfolio/${folder}`);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
  const response = await fetch(endpoint, { method: 'POST', body });
  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.secure_url) {
    const message =
      typeof result?.error?.message === 'string'
        ? result.error.message
        : 'Cloudinary could not upload this image. Check the cloud name and unsigned upload preset.';
    throw new Error(message);
  }

  // Ask Cloudinary to automatically select modern formats and optimize quality
  // when delivering the image to each visitor's browser.
  const optimizedUrl = String(result.secure_url).replace('/upload/', '/upload/f_auto,q_auto/');
  return {
    url: optimizedUrl,
    filename: file.name || safeFilename('image'),
    path: typeof result.public_id === 'string' ? `cloudinary:${result.public_id}` : '',
  };
}

export async function uploadFileToStorage(
  folder: StorageFolder,
  file: File,
  options?: { maxBytes?: number; accept?: 'image' | 'pdf' },
): Promise<{ url: string; filename: string; path: string }> {
  const maxBytes = options?.maxBytes ?? (options?.accept === 'pdf' ? 15 * 1024 * 1024 : 8 * 1024 * 1024);

  if (options?.accept === 'image' && !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
  }
  if (options?.accept === 'pdf' && file.type !== 'application/pdf') {
    throw new Error('Please upload a PDF file for your resume.');
  }
  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`File exceeds the ${limitMb} MB size limit.`);
  }

  // All portfolio images use Cloudinary's CDN. Existing fsmedia:// images
  // remain readable through SafeImage and are not migrated or deleted.
  if (options?.accept === 'image' && folder !== 'resume') {
    return uploadImageToCloudinary(folder, file);
  }

  // Resume PDFs continue to use Firebase Storage, independently of image hosting.
  try {
    const filename = safeFilename(file.name);
    const fullPath = `${folder}/${filename}`;
    const fileRef = ref(storage, fullPath);
    await uploadBytes(fileRef, file, {
      contentType: file.type,
      cacheControl: 'public,max-age=3600',
    });
    const url = await getDownloadURL(fileRef);
    return { url, filename: file.name, path: fullPath };
  } catch (err) {
    const code = err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
    if (
      code === 'storage/unknown' ||
      code === 'storage/bucket-not-found' ||
      code === 'storage/project-not-found' ||
      code === 'storage/retry-limit-exceeded'
    ) {
      throw new Error(
        'Firebase Storage is not activated on this project yet. Image uploads use Cloudinary; PDF uploads still require Firebase Storage.',
      );
    }
    throw err;
  }
}

export async function deleteFileFromStorage(storagePath: string): Promise<void> {
  if (!storagePath || storagePath.startsWith('cloudinary:')) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (error) {
    console.warn('Could not delete file from storage:', error);
  }
}
