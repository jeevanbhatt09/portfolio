import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { saveExperience, deleteExperience } from '../firebase/firestore';
import { experienceSchema } from '../utils/validation';
import type { ExperienceItem } from '../types/portfolio';

const EMPTY_FORM = {
  id: null as string | null,
  role: '',
  organization: '',
  period: '',
  location: '',
  description: '',
  highlightsText: '',
  order: 1,
};

export function ExperienceManager() {
  const { experience, refresh } = usePortfolio();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setForm({ ...EMPTY_FORM, order: experience.length + 1 });
    setEditing(true);
  };

  const openEdit = (item: ExperienceItem) => {
    setForm({
      id: item.id,
      role: item.role,
      organization: item.organization,
      period: item.period || '',
      location: item.location || '',
      description: item.description,
      highlightsText: (item.highlights || []).join('\n'),
      order: Number(item.order ?? 1),
    });
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = experienceSchema.safeParse({
      role: form.role,
      organization: form.organization,
      period: form.period,
      location: form.location,
      description: form.description,
      highlights: form.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10),
      order: Number(form.order) || 1,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check experience fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveExperience(form.id, parsed.data);
      await refresh();
      setEditing(false);
      showToast(form.id ? 'Experience updated.' : 'Experience added.', 'success');
    } catch {
      showToast('Failed to save experience.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ExperienceItem) => {
    if (!window.confirm(`Delete "${item.role}"?`)) return;
    try {
      await deleteExperience(item.id);
      await refresh();
      showToast('Experience deleted.', 'success');
    } catch {
      showToast('Failed to delete experience.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Experience</h2>
          <p className="mt-1 text-sm text-muted">Manage roles, dates, organizations, and highlights.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#FFC928]/50 bg-card p-6">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="font-display text-lg font-bold text-ink">
              {form.id ? 'Edit Experience' : 'New Experience'}
            </h3>
            <button type="button" onClick={() => setEditing(false)} className="text-muted hover:text-ink">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Role / Title</label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Organization</label>
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Period / Dates</label>
              <input
                type="text"
                value={form.period}
                onChange={(e) => setForm((p) => ({ ...p, period: e.target.value }))}
                placeholder="e.g. 2024 – Present"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-muted">Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Order</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
                  className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink tabular-nums focus:border-[#FFC928] focus:outline-none"
                />
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface p-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Highlights (one per line)</label>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(e) => setForm((p) => ({ ...p, highlightsText: e.target.value }))}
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
              Save Entry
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

      <div className="space-y-3">
        {experience.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-hairline bg-card p-5">
            <div>
              <p className="text-xs text-muted">
                <span className="text-accent-brand">{item.organization}</span>
                {item.period ? ` · ${item.period}` : ''}
              </p>
              <h3 className="mt-1 font-display text-base font-bold text-ink">{item.role}</h3>
              <p className="mt-1.5 text-sm text-muted">{item.description}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => openEdit(item)} className="rounded p-2 text-muted hover:bg-surface hover:text-ink" aria-label="Edit">
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => handleDelete(item)} className="rounded p-2 text-muted hover:bg-rose-500/10 hover:text-rose-500" aria-label="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
