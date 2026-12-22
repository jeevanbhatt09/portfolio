import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';
import type {
  ProfileData,
  ProjectItem,
  SkillItem,
  ExperienceItem,
  EducationItem,
  ServiceItem,
  AchievementItem,
  ContactMessage,
  SiteSettings,
  ArticleItem,
} from '../types/portfolio';
import {
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_SKILLS,
  INITIAL_EXPERIENCE,
  INITIAL_EDUCATION,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_ARTICLES,
} from '../utils/defaultData';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let getAuthInfo: (() => FirestoreErrorInfo['authInfo']) | null = null;

export function registerAuthInfoProvider(provider: () => FirestoreErrorInfo['authInfo']) {
  getAuthInfo = provider;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: getAuthInfo ? getAuthInfo() : { providerInfo: [] },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// ---- Public Reads (bounded with limit) ----

export async function fetchProfile(): Promise<ProfileData | null> {
  const path = 'profile/main';
  try {
    const snap = await getDoc(doc(db, 'profile', 'main'));
    return snap.exists() ? (snap.data() as ProfileData) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchSettings(): Promise<SiteSettings | null> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    return snap.exists() ? (snap.data() as SiteSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchCollection<T extends { id: string }>(
  collectionName: string,
  orderField = 'order',
  maxItems = 100,
): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), orderBy(orderField, 'asc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);
  } catch {
    // Fallback without orderBy if older documents lack the order field
    try {
      const q = query(collection(db, collectionName), limit(maxItems));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, collectionName);
    }
  }
}

export async function fetchPublishedArticles(): Promise<ArticleItem[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllArticlesAdmin(): Promise<ArticleItem[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) }));
  } catch {
    try {
      const q = query(collection(db, path), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

export async function fetchAllPublicPortfolio() {
  const [profile, settings, projects, skills, experience, education, services, achievements, articles] =
    await Promise.all([
      fetchProfile().catch(() => null),
      fetchSettings().catch(() => null),
      fetchCollection<ProjectItem>('projects', 'order', 100).catch(() => []),
      fetchCollection<SkillItem>('skills', 'order', 100).catch(() => []),
      fetchCollection<ExperienceItem>('experience', 'order', 50).catch(() => []),
      fetchCollection<EducationItem>('education', 'order', 50).catch(() => []),
      fetchCollection<ServiceItem>('services', 'order', 50).catch(() => []),
      fetchCollection<AchievementItem>('achievements', 'createdAt', 100).catch(() => []),
      fetchPublishedArticles().catch(() => []),
    ]);

  return {
    profile,
    settings,
    projects,
    skills,
    experience,
    education,
    services,
    achievements,
    articles,
  };
}

// ---- Public Contact Submission ----

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const path = 'messages';
  try {
    const ref = await addDoc(collection(db, path), {
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      isRead: false,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---- Admin Mutations ----

export async function saveProfile(data: ProfileData): Promise<void> {
  const path = 'profile/main';
  try {
    await setDoc(doc(db, 'profile', 'main'), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSettings(data: SiteSettings): Promise<void> {
  const path = 'settings/site';
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProject(id: string | null, data: Omit<ProjectItem, 'id'>): Promise<string> {
  const path = 'projects';
  try {
    if (id) {
      await setDoc(doc(db, path, id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      return id;
    }
    const ref = await addDoc(collection(db, path), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, id ? `${path}/${id}` : path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSkill(id: string | null, data: Omit<SkillItem, 'id'>): Promise<string> {
  const path = 'skills';
  try {
    if (id) {
      await setDoc(doc(db, path, id), data);
      return id;
    }
    const ref = await addDoc(collection(db, path), data);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, id ? `${path}/${id}` : path);
  }
}

export async function deleteSkill(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
  }
}

export async function saveExperience(
  id: string | null,
  data: Omit<ExperienceItem, 'id'>,
): Promise<string> {
  const path = 'experience';
  try {
    if (id) {
      await setDoc(doc(db, path, id), data);
      return id;
    }
    const ref = await addDoc(collection(db, path), data);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, id ? `${path}/${id}` : path);
  }
}

export async function deleteExperience(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'experience', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `experience/${id}`);
  }
}

export async function saveEducation(
  id: string | null,
  data: Omit<EducationItem, 'id'>,
): Promise<string> {
  const path = 'education';
  try {
    if (id) {
      await setDoc(doc(db, path, id), data);
      return id;
    }
    const ref = await addDoc(collection(db, path), data);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, id ? `${path}/${id}` : path);
  }
}

export async function deleteEducation(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'education', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `education/${id}`);
  }
}

export async function saveService(
  id: string | null,
  data: Omit<ServiceItem, 'id'>,
): Promise<string> {
  const path = 'services';
  try {
    if (id) {
      await setDoc(doc(db, path, id), data);
      return id;
    }
    const ref = await addDoc(collection(db, path), data);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, id ? `${path}/${id}` : path);
  }
}

export async function deleteService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function saveAchievement(
  id: string | null,
  data: Omit<AchievementItem, 'id'>,
): Promise<string> {
  const path = 'achievements';
  try {
    if (id) {
      await setDoc(doc(db, path, id), data);
      return id;
    }
    const ref = await addDoc(collection(db, path), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, id ? `${path}/${id}` : path);
  }
}

export async function deleteAchievement(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'achievements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `achievements/${id}`);
  }
}

export async function fetchMessages(): Promise<ContactMessage[]> {
  const path = 'messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markMessageRead(id: string, isRead: boolean): Promise<void> {
  const path = `messages/${id}`;
  try {
    await updateDoc(doc(db, 'messages', id), { isRead });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMessage(id: string): Promise<void> {
  const path = `messages/${id}`;
  try {
    await deleteDoc(doc(db, 'messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveArticle(
  id: string | null,
  data: Omit<ArticleItem, 'id'>,
): Promise<string> {
  const path = 'articles';
  try {
    if (id) {
      await setDoc(doc(db, path, id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      return id;
    }
    const ref = await addDoc(collection(db, path), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, id ? `${path}/${id}` : path);
  }
}

export async function deleteArticle(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${id}`);
  }
}

export async function batchUpdateOrders(
  collectionName: 'projects' | 'skills',
  orderedIds: string[],
): Promise<void> {
  try {
    const batch = writeBatch(db);
    orderedIds.forEach((id, idx) => {
      batch.update(doc(db, collectionName, id), { order: idx + 1 });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/reorder`);
  }
}

/**
 * Explicit admin action to populate Firestore with initial editable portfolio records.
 * Never runs automatically on mount.
 */
export async function seedInitialContentToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'profile', 'main'), {
      ...INITIAL_PROFILE,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'settings', 'site'), {
      ...INITIAL_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    for (const p of INITIAL_PROJECTS) {
      const { id, ...rest } = p;
      batch.set(doc(db, 'projects', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const s of INITIAL_SKILLS) {
      const { id, ...rest } = s;
      batch.set(doc(db, 'skills', id), rest);
    }
    for (const exp of INITIAL_EXPERIENCE) {
      const { id, ...rest } = exp;
      batch.set(doc(db, 'experience', id), rest);
    }
    for (const edu of INITIAL_EDUCATION) {
      const { id, ...rest } = edu;
      batch.set(doc(db, 'education', id), rest);
    }
    for (const svc of INITIAL_SERVICES) {
      const { id, ...rest } = svc;
      batch.set(doc(db, 'services', id), rest);
    }
    for (const art of INITIAL_ARTICLES) {
      const { id, ...rest } = art;
      batch.set(doc(db, 'articles', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}
