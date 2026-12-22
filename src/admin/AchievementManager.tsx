import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Loader2, Award, Crop } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { saveAchievement, deleteAchievement } from '../firebase/firestore';
import { uploadFileToStorage } from '../firebase/storage';
import { achievementSchema } from '../utils/validation';
import { SafeImage } from '../components/SafeImage';
import { ImageCropModal, fetchImageAsFile } from './ImageCropModal';
import type { AchievementItem } from '../types/portfolio';

const EMPTY_FORM = {
  id: null as string | null,
  title: '',
  issuer: '',
  date: '',
  description: '',
  imageUrl: '',
  credentialUrl: '',
};

export function AchievementManager() {
  const { achievements, refresh } = usePortfolio();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingCrop, setLoadingCrop] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditing(true);
  };

  const openEdit = (item: AchievementItem) => {
    setForm({
      id: item.id,
      title: item.title,
      issuer: item.issuer,
      date: item.date || '',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      credentialUrl: item.credentialUrl || '',
    });
    setEditing(true);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleRecropCert = async () => {
    if (!form.imageUrl) return;
    setLoadingCrop(true);
    try {
      const file = await fetchImageAsFile(form.imageUrl, 'certificate');
      setCropFile(file);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not open certificate for cropping.', 'error');
    } finally {
      setLoadingCrop(false);
    }
  };

  const handleCroppedUpload = async (croppedFile: File) => {
    setUploading(true);
    try {
      const { url } = await uploadFileToStorage('certificates', croppedFile, { accept: 'image' });
      setForm((p) => ({ ...p, imageUrl: url }));
      setCropFile(null);
      showToast('Certificate image uploaded.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = achievementSchema.safeParse({
      title: form.title,
      issuer: form.issuer,
      date: form.date,
      description: form.description,
      imageUrl: form.imageUrl,
      credentialUrl: form.credentialUrl,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check achievement fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveAchievement(form.id, parsed.data);
      await refresh();
      setEditing(false);
      showToast(form.id ? 'Achievement updated.' : 'Achievement added.', 'success');
    } catch {
      showToast('Failed to save achievement.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AchievementItem) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteAchievement(item.id);
      await refresh();
      showToast('Achievement deleted.', 'success');
    } catch {
      showToast('Failed to delete achievement.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Achievements &amp; Certificates</h2>
          <p className="mt-1 text-sm text-muted">Upload real certificates and milestones to display publicly.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
        >
          <Plus className="h-4 w-4" />
          Add Certificate
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#FFC928]/50 bg-card p-6">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="font-display text-lg font-bold text-ink">
              {form.id ? 'Edit Certificate' : 'New Certificate'}
            </h3>
            <button type="button" onClick={() => setEditing(false)} className="text-muted hover:text-ink">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Issuer</label>
              <input
                type="text"
                required
                value={form.issuer}
                onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Date</label>
              <input
                type="text"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                placeholder="e.g. June 2025"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Certificate Image</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="https://... or upload"
                  className="min-h-[42px] flex-1 rounded-lg border border-hairline bg-surface px-3 text-xs text-ink focus:border-[#FFC928] focus:outline-none"
                />
                <label className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:border-[#FFC928]">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Upload &amp; Crop
                  <input type="file" accept="image/*" onChange={handleImageSelect} disabled={uploading} className="hidden" />
                </label>
              </div>
              {form.imageUrl && (
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="aspect-[4/3] w-36 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface">
                    <SafeImage
                      src={form.imageUrl}
                      alt="Certificate preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleRecropCert}
                    disabled={loadingCrop || uploading}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:border-[#FFC928] disabled:opacity-50"
                  >
                    {loadingCrop ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crop className="h-3.5 w-3.5" />}
                    Adjust Crop (4:3)
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Credential Verification URL (optional)</label>
              <input
                type="url"
                value={form.credentialUrl}
                onChange={(e) => setForm((p) => ({ ...p, credentialUrl: e.target.value }))}
                placeholder="https://..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Certificate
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

      {achievements.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-card p-12 text-center">
          <Award className="mx-auto mb-3 h-8 w-8 text-muted/60" aria-hidden="true" />
          <p className="text-sm text-muted">No certificates uploaded yet. Click &ldquo;Add Certificate&rdquo; to publish one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {achievements.map((item) => (
            <div key={item.id} className="flex gap-4 rounded-xl border border-hairline bg-card p-4">
              {item.imageUrl && (
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-20 w-24 shrink-0 rounded-lg object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-accent-brand">{item.issuer}{item.date ? ` · ${item.date}` : ''}</p>
                <h3 className="mt-0.5 truncate font-display text-base font-bold text-ink">{item.title}</h3>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => openEdit(item)} className="inline-flex items-center gap-1 rounded border border-hairline px-2 py-1 text-xs text-ink hover:border-[#FFC928]">
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(item)} className="inline-flex items-center gap-1 rounded border border-hairline px-2 py-1 text-xs text-rose-500 hover:bg-rose-500/10">
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {cropFile && (
        <ImageCropModal
          file={cropFile}
          defaultAspect="4:3"
          title="Crop & Adjust Certificate Image"
          onCancel={() => setCropFile(null)}
          onConfirm={handleCroppedUpload}
        />
      )}
    </div>
  );
}
