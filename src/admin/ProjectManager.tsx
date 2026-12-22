import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Upload, Loader2, Star, GripVertical, ArrowUp, ArrowDown, Crop } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { saveProject, deleteProject, batchUpdateOrders } from '../firebase/firestore';
import { uploadFileToStorage } from '../firebase/storage';
import { projectSchema, slugify } from '../utils/validation';
import { SafeImage } from '../components/SafeImage';
import { ImageCropModal, fetchImageAsFile } from './ImageCropModal';
import type { ProjectItem } from '../types/portfolio';

const EMPTY_FORM = {
  id: null as string | null,
  title: '',
  slug: '',
  shortDescription: '',
  overview: '',
  objectives: '',
  contribution: '',
  challenges: '',
  category: 'Web Development',
  thumbnailUrl: '',
  galleryUrlsText: '',
  techStackText: '',
  featuresText: '',
  liveUrl: '',
  githubUrl: '',
  featured: false,
  displayDate: '',
  order: 1,
};

export function ProjectManager() {
  const { projects, refresh } = usePortfolio();
  const { showToast } = useToast();

  const [ordered, setOrdered] = useState<ProjectItem[]>(projects);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{ index: number; position: 'before' | 'after' } | null>(null);
  const dragIndexRef = useRef<number | null>(null);
  const [reordering, setReordering] = useState(false);

  const [editing, setEditing] = useState<boolean>(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [thumbCropFile, setThumbCropFile] = useState<File | null>(null);
  const [loadingThumbCrop, setLoadingThumbCrop] = useState(false);
  const [galleryQueue, setGalleryQueue] = useState<File[]>([]);
  const [galleryTotal, setGalleryTotal] = useState<number>(0);

  useEffect(() => {
    setOrdered(projects);
  }, [projects]);

  const persistOrder = async (next: ProjectItem[]) => {
    setOrdered(next);
    setReordering(true);
    try {
      await batchUpdateOrders(
        'projects',
        next.map((p) => p.id),
      );
      await refresh();
      showToast('Project order saved.', 'success');
    } catch {
      setOrdered(projects);
      showToast('Could not save order. Initialize starter content first if Firestore is empty.', 'error');
    } finally {
      setReordering(false);
    }
  };

  const moveItem = async (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || toIdx < 0 || toIdx >= ordered.length) return;
    const next = [...ordered];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    await persistOrder(next);
  };

  const openNew = () => {
    setForm({ ...EMPTY_FORM, order: projects.length + 1 });
    setEditing(true);
  };

  const openEdit = (p: ProjectItem) => {
    setForm({
      id: p.id,
      title: p.title,
      slug: p.slug,
      shortDescription: p.shortDescription,
      overview: p.overview || '',
      objectives: p.objectives || '',
      contribution: p.contribution || '',
      challenges: p.challenges || '',
      category: p.category,
      thumbnailUrl: p.thumbnailUrl || '',
      galleryUrlsText: (p.galleryUrls || []).join('\n'),
      techStackText: (p.techStack || []).join(', '),
      featuresText: (p.features || []).join('\n'),
      liveUrl: p.liveUrl || '',
      githubUrl: p.githubUrl || '',
      featured: Boolean(p.featured),
      displayDate: p.displayDate || '',
      order: Number(p.order ?? 1),
    });
    setEditing(true);
  };

  const handleThumbSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.', 'error');
      e.target.value = '';
      return;
    }
    setThumbCropFile(file);
    e.target.value = '';
  };

  const handleRecropThumb = async () => {
    if (!form.thumbnailUrl) return;
    setLoadingThumbCrop(true);
    try {
      const file = await fetchImageAsFile(form.thumbnailUrl, slugify(form.title || 'project-thumb'));
      setThumbCropFile(file);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not open thumbnail for cropping.', 'error');
    } finally {
      setLoadingThumbCrop(false);
    }
  };

  const handleThumbCroppedUpload = async (croppedFile: File) => {
    setUploadingThumb(true);
    try {
      const { url } = await uploadFileToStorage('projects', croppedFile, { accept: 'image' });
      setForm((p) => ({ ...p, thumbnailUrl: url }));
      setThumbCropFile(null);
      showToast('Thumbnail uploaded.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Thumbnail upload failed.', 'error');
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleGallerySelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, 6);
    e.target.value = '';
    if (files.length === 0) {
      showToast('Please select valid image files.', 'error');
      return;
    }
    setGalleryTotal(files.length);
    setGalleryQueue(files);
  };

  const handleGalleryCroppedUpload = async (croppedFile: File) => {
    setUploadingGallery(true);
    try {
      const { url } = await uploadFileToStorage('projects', croppedFile, { accept: 'image' });
      setForm((p) => ({
        ...p,
        galleryUrlsText: [p.galleryUrlsText.trim(), url].filter(Boolean).join('\n'),
      }));
      setGalleryQueue((prev) => prev.slice(1));
      showToast('Gallery screenshot uploaded.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gallery upload failed.', 'error');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      shortDescription: form.shortDescription,
      overview: form.overview,
      objectives: form.objectives,
      contribution: form.contribution,
      challenges: form.challenges,
      category: form.category,
      thumbnailUrl: form.thumbnailUrl,
      galleryUrls: form.galleryUrlsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
      techStack: form.techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20),
      features: form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 15),
      liveUrl: form.liveUrl,
      githubUrl: form.githubUrl,
      featured: form.featured,
      displayDate: form.displayDate,
      order: Number(form.order) || 1,
    };

    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check project fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveProject(form.id, parsed.data);
      await refresh();
      setEditing(false);
      showToast(form.id ? 'Project updated.' : 'Project created.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: ProjectItem) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try {
      await deleteProject(p.id);
      await refresh();
      showToast('Project deleted.', 'success');
    } catch {
      showToast('Failed to delete project.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Projects</h2>
          <p className="mt-1 text-sm text-muted">
            Create, edit, upload thumbnails/screenshots, and feature portfolio case studies.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {/* Editor Panel */}
      {editing && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-[#FFC928]/50 bg-card p-6"
        >
          <div className="flex items-center justify-between border-b border-hairline pb-4">
            <h3 className="font-display text-lg font-bold text-ink">
              {form.id ? 'Edit Project' : 'Create Project'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-muted hover:text-ink"
              aria-label="Close editor"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Title</label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((p) => ({
                    ...p,
                    title,
                    slug: p.id ? p.slug : slugify(title),
                  }));
                }}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Slug (URL path)</label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Category</label>
              <input
                type="text"
                required
                maxLength={60}
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="Web & EdTech, Android App, Design..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Display Date / Status</label>
                <input
                  type="text"
                  maxLength={40}
                  value={form.displayDate}
                  onChange={(e) => setForm((p) => ({ ...p, displayDate: e.target.value }))}
                  placeholder="Ongoing"
                  className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Order</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
                  className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink tabular-nums focus:border-[#FFC928] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Short Description</label>
            <textarea
              rows={2}
              required
              maxLength={400}
              value={form.shortDescription}
              onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Overview</label>
              <textarea
                rows={3}
                maxLength={3000}
                value={form.overview}
                onChange={(e) => setForm((p) => ({ ...p, overview: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Objectives</label>
              <textarea
                rows={3}
                maxLength={2000}
                value={form.objectives}
                onChange={(e) => setForm((p) => ({ ...p, objectives: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">My Contribution</label>
              <textarea
                rows={3}
                maxLength={2000}
                value={form.contribution}
                onChange={(e) => setForm((p) => ({ ...p, contribution: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Challenges</label>
              <textarea
                rows={3}
                maxLength={2000}
                value={form.challenges}
                onChange={(e) => setForm((p) => ({ ...p, challenges: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Thumbnail URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.thumbnailUrl}
                  onChange={(e) => setForm((p) => ({ ...p, thumbnailUrl: e.target.value }))}
                  placeholder="https://... or upload"
                  className="min-h-[42px] flex-1 rounded-lg border border-hairline bg-surface px-3 text-xs text-ink focus:border-[#FFC928] focus:outline-none"
                />
                <label className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:border-[#FFC928]">
                  {uploadingThumb ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Upload &amp; Crop
                  <input type="file" accept="image/*" onChange={handleThumbSelect} disabled={uploadingThumb} className="hidden" />
                </label>
              </div>
              {form.thumbnailUrl && (
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="aspect-[16/10] w-36 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface">
                    <SafeImage
                      src={form.thumbnailUrl}
                      alt="Thumbnail preview"
                      fallbackTitle={form.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleRecropThumb}
                    disabled={loadingThumbCrop || uploadingThumb}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:border-[#FFC928] disabled:opacity-50"
                  >
                    {loadingThumbCrop ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crop className="h-3.5 w-3.5" />}
                    Adjust Crop (16:10)
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={form.techStackText}
                onChange={(e) => setForm((p) => ({ ...p, techStackText: e.target.value }))}
                placeholder="React, TypeScript, Firebase"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Live Website URL</label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))}
                placeholder="https://..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">GitHub URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-muted">Gallery Screenshot URLs (one per line)</label>
                <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-accent-brand hover:underline">
                  {uploadingGallery ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                  Upload &amp; crop screenshots
                  <input type="file" accept="image/*" multiple onChange={handleGallerySelect} disabled={uploadingGallery} className="hidden" />
                </label>
              </div>
              <textarea
                rows={3}
                value={form.galleryUrlsText}
                onChange={(e) => setForm((p) => ({ ...p, galleryUrlsText: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-xs text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Key Features (one per line)</label>
              <textarea
                rows={3}
                value={form.featuresText}
                onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-xs text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
              className="h-4 w-4 rounded accent-[#FFC928]"
            />
            Feature this project on the homepage
          </label>

          <div className="flex flex-wrap gap-3 border-t border-hairline pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {form.id ? 'Update Project' : 'Create Project'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-[42px] rounded-lg border border-hairline px-5 py-2 text-sm font-medium text-ink hover:bg-surface"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Drag-and-Drop Reorderable List */}
      <div className="flex items-center justify-between text-xs text-muted">
        <span>Drag rows by the handle (or use arrows) to change the order shown on your portfolio.</span>
        {reordering && (
          <span className="inline-flex items-center gap-1.5 text-accent-brand">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Saving order...
          </span>
        )}
      </div>

      <div
        className="space-y-3"
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDropTarget(null);
          }
        }}
      >
        {ordered.map((p, idx) => {
          const isDragging = dragIndex === idx;
          const isBefore = dropTarget?.index === idx && dropTarget.position === 'before' && dragIndex !== idx;
          const isAfter = dropTarget?.index === idx && dropTarget.position === 'after' && dragIndex !== idx;

          return (
            <motion.div
              key={p.id}
              layout
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              {isBefore && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 right-2 left-2 z-10 h-0.5 rounded-full bg-[#FFC928]"
                />
              )}
              <div
                draggable={!reordering}
                onDragStart={(e) => {
                  dragIndexRef.current = idx;
                  setDragIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  const rect = e.currentTarget.getBoundingClientRect();
                  const position: 'before' | 'after' =
                    e.clientY - rect.top < rect.height / 2 ? 'before' : 'after';
                  if (dropTarget?.index !== idx || dropTarget?.position !== position) {
                    setDropTarget({ index: idx, position });
                  }
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  const dataFrom = e.dataTransfer.getData('text/plain');
                  const from =
                    dragIndexRef.current !== null
                      ? dragIndexRef.current
                      : dataFrom !== ''
                        ? Number(dataFrom)
                        : null;
                  const position = dropTarget?.position ?? 'before';
                  dragIndexRef.current = null;
                  setDragIndex(null);
                  setDropTarget(null);
                  if (from === null || Number.isNaN(from) || from === idx) return;
                  let targetIdx = position === 'after' ? idx + 1 : idx;
                  if (from < targetIdx) targetIdx -= 1;
                  targetIdx = Math.max(0, Math.min(ordered.length - 1, targetIdx));
                  if (from !== targetIdx) await moveItem(from, targetIdx);
                }}
                onDragEnd={() => {
                  dragIndexRef.current = null;
                  setDragIndex(null);
                  setDropTarget(null);
                }}
                className={`flex items-center gap-3 rounded-2xl border bg-card p-3.5 transition-all sm:gap-4 sm:p-4 ${
                  isDragging
                    ? 'scale-[0.99] border-[#FFC928]/70 opacity-50 shadow-sm'
                    : isBefore || isAfter
                      ? 'border-[#FFC928]/60 bg-surface'
                      : 'border-hairline hover:border-hairline/80'
                }`}
              >
                <div
                  className="flex shrink-0 cursor-grab items-center justify-center rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink active:cursor-grabbing"
                  aria-label={`Drag to reorder ${p.title}`}
                  title="Drag to reorder"
                >
                  <GripVertical className="h-5 w-5" />
                </div>

                <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-surface sm:block">
                  <SafeImage
                    src={p.thumbnailUrl}
                    alt={p.title}
                    fallbackTitle={p.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className="font-mono text-muted/80 tabular-nums">#{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate text-accent-brand">{p.category}</span>
                    {p.featured && (
                      <Star className="h-3.5 w-3.5 shrink-0 fill-[#FFC928] text-[#FFC928]" aria-label="Featured" />
                    )}
                  </div>
                  <h3 className="mt-0.5 truncate font-display text-base font-bold text-ink">
                    {p.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted">{p.shortDescription}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <div className="flex flex-col gap-0.5 sm:flex-row">
                    <button
                      type="button"
                      disabled={idx === 0 || reordering}
                      onClick={() => moveItem(idx, idx - 1)}
                      aria-label={`Move ${p.title} up`}
                      className="rounded-md border border-hairline p-1.5 text-muted hover:border-[#FFC928] hover:text-ink disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === ordered.length - 1 || reordering}
                      onClick={() => moveItem(idx, idx + 1)}
                      aria-label={`Move ${p.title} down`}
                      className="rounded-md border border-hairline p-1.5 text-muted hover:border-[#FFC928] hover:text-ink disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded-md border border-hairline px-2.5 py-1.5 text-xs font-medium text-ink hover:border-[#FFC928]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center gap-1 rounded-md border border-hairline px-2.5 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              </div>
              {isAfter && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 right-2 left-2 z-10 h-0.5 rounded-full bg-[#FFC928]"
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {thumbCropFile && (
        <ImageCropModal
          file={thumbCropFile}
          defaultAspect="16:10"
          title="Crop & Adjust Project Thumbnail"
          onCancel={() => setThumbCropFile(null)}
          onConfirm={handleThumbCroppedUpload}
        />
      )}

      {galleryQueue.length > 0 && (
        <ImageCropModal
          key={`${galleryQueue[0].name}-${galleryQueue.length}`}
          file={galleryQueue[0]}
          defaultAspect="16:10"
          title={
            galleryTotal > 1
              ? `Crop Screenshot (${galleryTotal - galleryQueue.length + 1} of ${galleryTotal})`
              : 'Crop & Adjust Screenshot'
          }
          onCancel={() => setGalleryQueue((prev) => prev.slice(1))}
          onConfirm={handleGalleryCroppedUpload}
        />
      )}
    </div>
  );
}
