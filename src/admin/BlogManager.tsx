import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Loader2, Eye, EyeOff, BookOpen, Crop } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { fetchAllArticlesAdmin, saveArticle, deleteArticle } from '../firebase/firestore';
import { uploadFileToStorage } from '../firebase/storage';
import { articleSchema, estimateReadTime, slugify } from '../utils/validation';
import { SafeImage } from '../components/SafeImage';
import { LoadingSpinner } from '../components/Loading';
import { ImageCropModal, fetchImageAsFile } from './ImageCropModal';
import type { ArticleItem } from '../types/portfolio';

const EMPTY_FORM = {
  id: null as string | null,
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: 'Engineering & Craft',
  tagsText: '',
  coverImageUrl: '',
  published: true,
  displayDate: '',
};

export function BlogManager() {
  const { refresh } = usePortfolio();
  const { showToast } = useToast();

  const [items, setItems] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingCrop, setLoadingCrop] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllArticlesAdmin();
      setItems(list);
    } catch (err) {
      console.error(err);
      showToast('Could not load articles from Firestore.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const openNew = () => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    setForm({ ...EMPTY_FORM, displayDate: today });
    setEditing(true);
  };

  const openEdit = (article: ArticleItem) => {
    setForm({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      tagsText: (article.tags || []).join(', '),
      coverImageUrl: article.coverImageUrl || '',
      published: Boolean(article.published),
      displayDate: article.displayDate || '',
    });
    setEditing(true);
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose a valid image file.', 'error');
      e.target.value = '';
      return;
    }
    setCropFile(file);
    e.target.value = '';
  };

  const handleRecropCover = async () => {
    if (!form.coverImageUrl) return;
    setLoadingCrop(true);
    try {
      const file = await fetchImageAsFile(form.coverImageUrl, slugify(form.title || 'cover-image'));
      setCropFile(file);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not open cover image for cropping.', 'error');
    } finally {
      setLoadingCrop(false);
    }
  };

  const handleCoverCroppedUpload = async (croppedFile: File) => {
    setUploading(true);
    try {
      const { url } = await uploadFileToStorage('projects', croppedFile, { accept: 'image' });
      setForm((p) => ({ ...p, coverImageUrl: url }));
      setCropFile(null);
      showToast('Cover image uploaded.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      excerpt: form.excerpt,
      content: form.content,
      category: form.category,
      tags: form.tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10),
      coverImageUrl: form.coverImageUrl,
      published: form.published,
      displayDate: form.displayDate,
      readTimeMinutes: estimateReadTime(form.content),
    };

    const parsed = articleSchema.safeParse(payload);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check article fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveArticle(form.id, parsed.data);
      await Promise.all([loadArticles(), refresh()]);
      setEditing(false);
      showToast(form.id ? 'Article updated.' : 'Article saved.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to save article.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (article: ArticleItem) => {
    try {
      await saveArticle(article.id, {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        category: article.category,
        tags: article.tags || [],
        coverImageUrl: article.coverImageUrl || '',
        published: !article.published,
        displayDate: article.displayDate || '',
        readTimeMinutes: article.readTimeMinutes || estimateReadTime(article.content),
      });
      await Promise.all([loadArticles(), refresh()]);
      showToast(article.published ? 'Moved to drafts.' : 'Published to Blog.', 'success');
    } catch {
      showToast('Failed to update article status.', 'error');
    }
  };

  const handleDelete = async (article: ArticleItem) => {
    if (!window.confirm(`Delete "${article.title}"?`)) return;
    try {
      await deleteArticle(article.id);
      await Promise.all([loadArticles(), refresh()]);
      showToast('Article deleted.', 'success');
    } catch {
      showToast('Failed to delete article.', 'error');
    }
  };

  const readPreview = estimateReadTime(form.content);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Blog &amp; Articles</h2>
          <p className="mt-1 text-sm text-muted">
            Write, draft, publish, and manage articles shown on /blog. Supports ## headings, - lists, and &gt; quotes.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
        >
          <Plus className="h-4 w-4" />
          New Article
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#FFC928]/50 bg-card p-6">
          <div className="flex items-center justify-between border-b border-hairline pb-4">
            <h3 className="font-display text-lg font-bold text-ink">
              {form.id ? 'Edit Article' : 'Create Article'}
            </h3>
            <button type="button" onClick={() => setEditing(false)} className="text-muted hover:text-ink">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Title</label>
              <input
                type="text"
                required
                maxLength={160}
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
                maxLength={140}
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
                placeholder="Engineering, Android, Design..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Display Date</label>
              <input
                type="text"
                maxLength={40}
                value={form.displayDate}
                onChange={(e) => setForm((p) => ({ ...p, displayDate: e.target.value }))}
                placeholder="Dec 22, 2026"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Cover Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.coverImageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, coverImageUrl: e.target.value }))}
                  placeholder="https://... or upload"
                  className="min-h-[42px] flex-1 rounded-lg border border-hairline bg-surface px-3 text-xs text-ink focus:border-[#FFC928] focus:outline-none"
                />
                <label className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:border-[#FFC928]">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Upload &amp; Crop
                  <input type="file" accept="image/*" onChange={handleCoverSelect} disabled={uploading} className="hidden" />
                </label>
              </div>
              {form.coverImageUrl && (
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="aspect-[16/9] w-40 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface">
                    <SafeImage
                      src={form.coverImageUrl}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleRecropCover}
                    disabled={loadingCrop || uploading}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:border-[#FFC928] disabled:opacity-50"
                  >
                    {loadingCrop ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crop className="h-3.5 w-3.5" />}
                    Adjust Crop (16:9)
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Tags (comma-separated)</label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                placeholder="React, Android, Architecture"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Excerpt (short summary)</label>
            <textarea
              rows={2}
              required
              maxLength={500}
              value={form.excerpt}
              onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-muted">Article Body</label>
              <span className="text-xs text-muted tabular-nums">~{readPreview} min read</span>
            </div>
            <textarea
              rows={11}
              required
              maxLength={30000}
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
              placeholder={'Write paragraphs separated by blank lines.\n\n## Section Heading\n- Bullet item\n\n> Pull quote'}
              className="w-full rounded-lg border border-hairline bg-surface p-3.5 font-mono text-xs leading-relaxed text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
              className="h-4 w-4 rounded accent-[#FFC928]"
            />
            Publish immediately (visible on /blog)
          </label>

          <div className="flex flex-wrap gap-3 border-t border-hairline pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {form.id ? 'Update Article' : 'Save Article'}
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

      {loading ? (
        <LoadingSpinner label="Loading articles..." />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-card p-12 text-center">
          <BookOpen className="mx-auto mb-3 h-8 w-8 text-muted/60" aria-hidden="true" />
          <p className="text-sm text-muted">
            No articles saved in Firestore yet. Click &ldquo;New Article&rdquo; or use &ldquo;Save Starter Content&rdquo; in Overview.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((article) => (
            <div
              key={article.id}
              className="flex flex-col gap-4 rounded-2xl border border-hairline bg-card p-4 sm:flex-row sm:items-center"
            >
              {article.coverImageUrl && (
                <SafeImage
                  src={article.coverImageUrl}
                  alt={article.title}
                  className="h-20 w-full shrink-0 rounded-lg object-cover sm:w-28"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted">
                  <span className={article.published ? 'text-emerald-500' : 'text-amber-500'}>
                    {article.published ? 'Published' : 'Draft'}
                  </span>
                  <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                  <span className="text-accent-brand">{article.category}</span>
                  {article.displayDate && (
                    <>
                      <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                      <span>{article.displayDate}</span>
                    </>
                  )}
                </p>
                <h3 className="mt-1 truncate font-display text-base font-bold text-ink">
                  {article.title}
                </h3>
                <p className="mt-1 line-clamp-1 text-xs text-muted">{article.excerpt}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleTogglePublish(article)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-hairline px-2.5 text-xs font-medium text-ink hover:border-[#FFC928]"
                >
                  {article.published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {article.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(article)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-hairline px-2.5 text-xs font-medium text-ink hover:border-[#FFC928]"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(article)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-hairline px-2.5 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {cropFile && (
        <ImageCropModal
          file={cropFile}
          defaultAspect="16:9"
          title="Crop & Adjust Cover Image"
          onCancel={() => setCropFile(null)}
          onConfirm={handleCoverCroppedUpload}
        />
      )}
    </div>
  );
}
