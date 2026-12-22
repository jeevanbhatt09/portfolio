import React, { useEffect, useState } from 'react';
import { Crop, Loader2, Save, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { saveProfile } from '../firebase/firestore';
import { uploadFileToStorage } from '../firebase/storage';
import { profileSchema } from '../utils/validation';
import { SafeImage } from '../components/SafeImage';
import { ImageCropModal, fetchImageAsFile } from './ImageCropModal';

export function ProfileManager() {
  const { profile, refresh } = usePortfolio();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    ...profile,
    languagesText: (profile.languages || []).join(', '),
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingCrop, setLoadingCrop] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);

  useEffect(() => {
    setForm({
      ...profile,
      languagesText: (profile.languages || []).join(', '),
    });
  }, [profile]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleRecropExisting = async () => {
    if (!form.photoUrl) return;
    setLoadingCrop(true);
    try {
      const file = await fetchImageAsFile(form.photoUrl, 'profile-photo');
      setCropFile(file);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not open image for cropping.', 'error');
    } finally {
      setLoadingCrop(false);
    }
  };

  const handleCroppedPhotoUpload = async (croppedFile: File) => {
    setUploading(true);
    try {
      const { url } = await uploadFileToStorage('profile', croppedFile, { accept: 'image' });
      setForm((prev) => ({ ...prev, photoUrl: url }));
      setCropFile(null);
      showToast('Profile photo uploaded. Click Save Profile to publish.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Photo upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { languagesText, ...rest } = form;
    const languages = languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    const parsed = profileSchema.safeParse({ ...rest, languages });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Please check profile fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveProfile(parsed.data);
      await refresh();
      showToast('Profile saved successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to save profile. Verify admin authentication and rules.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Profile</h2>
          <p className="mt-1 text-sm text-muted">
            Update your name, tagline, biography, contact info, and portrait photo.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Photo Upload Card */}
        <div className="rounded-2xl border border-hairline bg-card p-6 lg:col-span-4">
          <h3 className="font-display text-sm font-semibold text-ink">Profile Image (4:5 Hero Frame)</h3>
          <div className="mt-4 overflow-hidden rounded-xl border border-hairline bg-surface">
            <SafeImage
              src={form.photoUrl}
              alt="Profile preview"
              fallbackTitle={form.name}
              className="aspect-[4/5] w-full object-cover object-top"
            />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-[#FFC928]">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                disabled={uploading}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={handleRecropExisting}
              disabled={!form.photoUrl || uploading || loadingCrop}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-[#FFC928] disabled:opacity-45"
            >
              {loadingCrop ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crop className="h-3.5 w-3.5" />}
              <span>Adjust Crop</span>
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted">
            Includes portrait guide, aspect ratio presets, zoom, rotate &amp; lighting.
          </p>
          <input
            type="text"
            value={form.photoUrl}
            onChange={(e) => setForm((p) => ({ ...p, photoUrl: e.target.value }))}
            placeholder="Or paste image URL"
            className="mt-3 min-h-[40px] w-full rounded-lg border border-hairline bg-surface px-3 text-xs text-ink focus:border-[#FFC928] focus:outline-none"
          />
        </div>

        {/* Text Fields */}
        <div className="space-y-4 rounded-2xl border border-hairline bg-card p-6 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Full Name</label>
              <input
                type="text"
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Hero Greeting</label>
              <input
                type="text"
                maxLength={60}
                value={form.greeting}
                onChange={(e) => setForm((p) => ({ ...p, greeting: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Tagline</label>
            <input
              type="text"
              required
              maxLength={180}
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Hero Summary Quote</label>
            <textarea
              rows={2}
              required
              maxLength={600}
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Biography (About Page)</label>
            <textarea
              rows={5}
              required
              maxLength={4000}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Email</label>
              <input
                type="email"
                maxLength={160}
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Phone</label>
              <input
                type="text"
                maxLength={40}
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Location</label>
              <input
                type="text"
                maxLength={120}
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Availability Note</label>
              <input
                type="text"
                maxLength={80}
                value={form.availability}
                onChange={(e) => setForm((p) => ({ ...p, availability: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Professional Interests</label>
              <textarea
                rows={3}
                maxLength={1500}
                value={form.professionalInterests}
                onChange={(e) => setForm((p) => ({ ...p, professionalInterests: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Technical Background</label>
              <textarea
                rows={3}
                maxLength={1500}
                value={form.technicalBackground}
                onChange={(e) => setForm((p) => ({ ...p, technicalBackground: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Creative Interests</label>
              <textarea
                rows={3}
                maxLength={1500}
                value={form.creativeInterests}
                onChange={(e) => setForm((p) => ({ ...p, creativeInterests: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Current Focus</label>
              <textarea
                rows={3}
                maxLength={1500}
                value={form.currentFocus}
                onChange={(e) => setForm((p) => ({ ...p, currentFocus: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Personal Journey</label>
            <textarea
              rows={3}
              maxLength={2000}
              value={form.personalJourney}
              onChange={(e) => setForm((p) => ({ ...p, personalJourney: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Languages (comma-separated)
            </label>
            <input
              type="text"
              value={form.languagesText}
              onChange={(e) => setForm((p) => ({ ...p, languagesText: e.target.value }))}
              placeholder="English, Nepali"
              className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {cropFile && (
        <ImageCropModal
          file={cropFile}
          defaultAspect="4:5"
          title="Crop & Adjust Profile Photo"
          onCancel={() => setCropFile(null)}
          onConfirm={handleCroppedPhotoUpload}
        />
      )}
    </form>
  );
}
