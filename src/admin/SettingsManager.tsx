import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { saveSettings } from '../firebase/firestore';
import { settingsSchema } from '../utils/validation';

export function SettingsManager() {
  const { settings, refresh } = usePortfolio();
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = settingsSchema.safeParse(form);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check settings fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveSettings(parsed.data);
      await refresh();
      showToast('Website settings saved.', 'success');
    } catch {
      showToast('Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Website Settings</h2>
          <p className="mt-1 text-sm text-muted">
            Edit SEO titles, descriptions, homepage copy, and social media links.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Settings
        </button>
      </div>

      <div className="space-y-6 rounded-2xl border border-hairline bg-card p-6">
        <div>
          <h3 className="font-display text-base font-bold text-ink">SEO &amp; Domain</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Default SEO Title</label>
              <input
                type="text"
                maxLength={120}
                value={form.siteTitle}
                onChange={(e) => setForm((p) => ({ ...p, siteTitle: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Domain</label>
              <input
                type="text"
                maxLength={120}
                value={form.domain}
                onChange={(e) => setForm((p) => ({ ...p, domain: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted">Meta Description</label>
              <textarea
                rows={2}
                maxLength={300}
                value={form.seoDescription}
                onChange={(e) => setForm((p) => ({ ...p, seoDescription: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-hairline pt-6">
          <h3 className="font-display text-base font-bold text-ink">Homepage Content</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Hero Headline</label>
              <input
                type="text"
                maxLength={120}
                value={form.heroHeadline}
                onChange={(e) => setForm((p) => ({ ...p, heroHeadline: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Hero Subheadline</label>
              <input
                type="text"
                maxLength={240}
                value={form.heroSubheadline}
                onChange={(e) => setForm((p) => ({ ...p, heroSubheadline: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Contact CTA Heading</label>
              <input
                type="text"
                maxLength={140}
                value={form.contactCtaHeading}
                onChange={(e) => setForm((p) => ({ ...p, contactCtaHeading: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Public Email</label>
              <input
                type="email"
                maxLength={160}
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted">Contact CTA Text</label>
              <textarea
                rows={2}
                maxLength={400}
                value={form.contactCtaText}
                onChange={(e) => setForm((p) => ({ ...p, contactCtaText: e.target.value }))}
                className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-hairline pt-6">
          <h3 className="font-display text-base font-bold text-ink">Social Media &amp; WhatsApp</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">
                WhatsApp Number (with country code)
              </label>
              <input
                type="tel"
                maxLength={40}
                value={form.whatsappNumber || ''}
                onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                placeholder="+97798XXXXXXXX"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            {[
              { key: 'githubUrl', label: 'GitHub URL', placeholder: 'https://github.com/username' },
              { key: 'linkedinUrl', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/username' },
              { key: 'instagramUrl', label: 'Instagram URL', placeholder: 'https://instagram.com/username' },
              { key: 'youtubeUrl', label: 'YouTube URL', placeholder: 'https://youtube.com/@channel' },
              { key: 'facebookUrl', label: 'Facebook URL', placeholder: 'https://facebook.com/username' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-medium text-muted">{label}</label>
                <input
                  type="url"
                  maxLength={400}
                  value={(form[key as keyof typeof form] as string) || ''}
                  onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
