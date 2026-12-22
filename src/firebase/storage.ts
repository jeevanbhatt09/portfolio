import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import app from './config';
import { saveMediaToFirestore } from './media';

const storage = getStorage(app);

export type StorageFolder = 'profile' | 'projects' | 'certificates' | 'resume';

const USE_CLOUD_STORAGE_FIRST = import.meta.env.VITE_USE_FIREBASE_STORAGE === 'true';

function safeFilename(original: string): string {
  const clean = original
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
  return `${Date.now()}-${clean || 'file'}`;
}

function isStorageUnavailableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = 'code' in err ? String((err as { code?: unknown }).code) : '';
  return (
    code === 'storage/unknown' ||
    code === 'storage/bucket-not-found' ||
    code === 'storage/project-not-found' ||
    code === 'storage/retry-limit-exceeded'
  );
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

  // For images: use Firestore /media storage by default since Firebase Storage bucket
  // is not activated on free-tier starter projects (avoids storage/unknown 404 errors).
  if (options?.accept === 'image' && folder !== 'resume') {
    if (!USE_CLOUD_STORAGE_FIRST) {
      return saveMediaToFirestore(folder, file);
    }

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
      if (isStorageUnavailableError(err)) {
        return saveMediaToFirestore(folder, file);
      }
      throw err;
    }
  }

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
    if (isStorageUnavailableError(err)) {
      throw new Error(
        'Firebase Storage is not activated on this project yet. Enable Storage in the Firebase Console to upload PDF files.',
      );
    }
    throw err;
  }
}

export async function deleteFileFromStorage(storagePath: string): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (error) {
    console.warn('Could not delete file from storage:', error);
  }
}
