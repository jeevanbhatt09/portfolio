import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { saveService, deleteService } from '../firebase/firestore';
import { serviceSchema } from '../utils/validation';
import { AVAILABLE_ICON_NAMES, IconByName } from '../components/IconByName';
import type { ServiceItem } from '../types/portfolio';

const EMPTY_FORM = {
  id: null as string | null,
  title: '',
  icon: 'Globe',
  description: '',
  deliverablesText: '',
  order: 1,
};

export function ServiceManager() {
  const { services, refresh } = usePortfolio();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setForm({ ...EMPTY_FORM, order: services.length + 1 });
    setEditing(true);
  };

  const openEdit = (item: ServiceItem) => {
    setForm({
      id: item.id,
      title: item.title,
      icon: item.icon || 'Globe',
      description: item.description,
      deliverablesText: (item.deliverables || []).join('\n'),
      order: Number(item.order ?? 1),
    });
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = serviceSchema.safeParse({
      title: form.title,
      icon: form.icon,
      description: form.description,
      deliverables: form.deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8),
      order: Number(form.order) || 1,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check service fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveService(form.id, parsed.data);
      await refresh();
      setEditing(false);
      showToast(form.id ? 'Service updated.' : 'Service added.', 'success');
    } catch {
      showToast('Failed to save service.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ServiceItem) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteService(item.id);
      await refresh();
      showToast('Service deleted.', 'success');
    } catch {
      showToast('Failed to delete service.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Services</h2>
          <p className="mt-1 text-sm text-muted">Edit the services offered on the homepage and services page.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
        >
          <Plus className="h-4 w-4" />
          Add Service
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#FFC928]/50 bg-card p-6">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="font-display text-lg font-bold text-ink">
              {form.id ? 'Edit Service' : 'New Service'}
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
              <label className="mb-1 block text-xs font-medium text-muted">Icon</label>
              <select
                value={form.icon}
                onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              >
                {AVAILABLE_ICON_NAMES.map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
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
            <label className="mb-1 block text-xs font-medium text-muted">Deliverables (one per line)</label>
            <textarea
              rows={3}
              value={form.deliverablesText}
              onChange={(e) => setForm((p) => ({ ...p, deliverablesText: e.target.value }))}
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
              Save Service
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {services.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-hairline bg-card p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-accent-brand">
                <IconByName name={item.icon} className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ink">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{item.description}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => openEdit(item)} className="rounded p-1.5 text-muted hover:bg-surface hover:text-ink" aria-label="Edit">
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => handleDelete(item)} className="rounded p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-500" aria-label="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
