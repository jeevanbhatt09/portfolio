import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Loader2, GripVertical, ArrowUp, ArrowDown } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { saveSkill, deleteSkill, batchUpdateOrders } from '../firebase/firestore';
import { skillSchema } from '../utils/validation';
import { AVAILABLE_ICON_NAMES, IconByName } from '../components/IconByName';
import type { SkillCategory, SkillItem } from '../types/portfolio';

const CATEGORIES: SkillCategory[] = ['Development', 'Design', 'Video and Content', 'Professional'];

const EMPTY_FORM = {
  id: null as string | null,
  name: '',
  category: 'Development' as SkillCategory,
  icon: 'Code2',
  description: '',
  proficiency: '',
  proficiencyLevel: 80,
  experienceYears: 2,
  order: 1,
};

export function SkillManager() {
  const { skills, refresh } = usePortfolio();
  const { showToast } = useToast();
  const [ordered, setOrdered] = useState<SkillItem[]>(skills);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{ index: number; position: 'before' | 'after' } | null>(null);
  const dragIndexRef = useRef<number | null>(null);
  const [reordering, setReordering] = useState(false);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setOrdered(skills);
  }, [skills]);

  const persistOrder = async (next: SkillItem[]) => {
    setOrdered(next);
    setReordering(true);
    try {
      await batchUpdateOrders(
        'skills',
        next.map((s) => s.id),
      );
      await refresh();
      showToast('Skill order saved.', 'success');
    } catch {
      setOrdered(skills);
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
    setForm({ ...EMPTY_FORM, order: skills.length + 1 });
    setEditing(true);
  };

  const openEdit = (s: SkillItem) => {
    setForm({
      id: s.id,
      name: s.name,
      category: s.category,
      icon: s.icon || 'Code2',
      description: s.description,
      proficiency: s.proficiency || '',
      proficiencyLevel: typeof s.proficiencyLevel === 'number' ? s.proficiencyLevel : 80,
      experienceYears: typeof s.experienceYears === 'number' ? s.experienceYears : 1,
      order: Number(s.order ?? 1),
    });
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = skillSchema.safeParse({
      name: form.name,
      category: form.category,
      icon: form.icon,
      description: form.description,
      proficiency: form.proficiency,
      proficiencyLevel: Number(form.proficiencyLevel),
      experienceYears: Number(form.experienceYears),
      order: Number(form.order) || 1,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check skill fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveSkill(form.id, parsed.data);
      await refresh();
      setEditing(false);
      showToast(form.id ? 'Skill updated.' : 'Skill added.', 'success');
    } catch {
      showToast('Failed to save skill.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s: SkillItem) => {
    if (!window.confirm(`Delete skill "${s.name}"?`)) return;
    try {
      await deleteSkill(s.id);
      await refresh();
      showToast('Skill deleted.', 'success');
    } catch {
      showToast('Failed to delete skill.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Skills</h2>
          <p className="mt-1 text-sm text-muted">Organize skills across categories with icons and descriptions.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#FFC928]/50 bg-card p-6">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="font-display text-lg font-bold text-ink">
              {form.id ? 'Edit Skill' : 'New Skill'}
            </h3>
            <button type="button" onClick={() => setEditing(false)} className="text-muted hover:text-ink">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Name</label>
              <input
                type="text"
                required
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as SkillCategory }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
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
              <label className="mb-1 block text-xs font-medium text-muted">Proficiency Label (Optional)</label>
              <input
                type="text"
                maxLength={40}
                value={form.proficiency}
                onChange={(e) => setForm((p) => ({ ...p, proficiency: e.target.value }))}
                placeholder="Strong, Intermediate..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-3">
              <label className="mb-1 block text-xs font-medium text-muted">Description</label>
              <input
                type="text"
                required
                maxLength={300}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Proficiency %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.proficiencyLevel}
                onChange={(e) => setForm((p) => ({ ...p, proficiencyLevel: Number(e.target.value) }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink tabular-nums focus:border-[#FFC928] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Years Exp.</label>
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={form.experienceYears}
                onChange={(e) => setForm((p) => ({ ...p, experienceYears: Number(e.target.value) }))}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface px-3 text-sm text-ink tabular-nums focus:border-[#FFC928] focus:outline-none"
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

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Skill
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

      <div className="flex items-center justify-between text-xs text-muted">
        <span>Drag skills by the handle (or use arrows) to update their display order.</span>
        {reordering && (
          <span className="inline-flex items-center gap-1.5 text-accent-brand">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Saving order...
          </span>
        )}
      </div>

      <div
        className="space-y-2"
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDropTarget(null);
          }
        }}
      >
        {ordered.map((s, idx) => {
          const isDragging = dragIndex === idx;
          const isBefore = dropTarget?.index === idx && dropTarget.position === 'before' && dragIndex !== idx;
          const isAfter = dropTarget?.index === idx && dropTarget.position === 'after' && dragIndex !== idx;

          return (
            <motion.div
              key={s.id}
              layout
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              {isBefore && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1.5 right-2 left-2 z-10 h-0.5 rounded-full bg-[#FFC928]"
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
                className={`flex items-center justify-between gap-3 rounded-xl border bg-card p-3 transition-all ${
                  isDragging
                    ? 'scale-[0.99] border-[#FFC928]/70 opacity-50 shadow-sm'
                    : isBefore || isAfter
                      ? 'border-[#FFC928]/60 bg-surface'
                      : 'border-hairline hover:border-hairline/80'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex shrink-0 cursor-grab items-center justify-center rounded p-1 text-muted hover:bg-surface hover:text-ink active:cursor-grabbing"
                    aria-label={`Drag to reorder ${s.name}`}
                    title="Drag to reorder"
                  >
                    <GripVertical className="h-4 w-4" />
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-accent-brand">
                    <IconByName name={s.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-ink">{s.name}</p>
                    <p className="truncate text-xs text-muted">
                      <span className="tabular-nums">#{idx + 1}</span>
                      <span className="mx-1.5 opacity-50" aria-hidden="true">·</span>
                      <span>{s.category}</span>
                      {s.proficiency ? ` · ${s.proficiency}` : ''}
                      {typeof s.proficiencyLevel === 'number' ? ` · ${s.proficiencyLevel}%` : ''}
                      {typeof s.experienceYears === 'number' ? ` · ${s.experienceYears}y` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0 || reordering}
                    onClick={() => moveItem(idx, idx - 1)}
                    aria-label={`Move ${s.name} up`}
                    className="rounded p-1.5 text-muted hover:bg-surface hover:text-ink disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === ordered.length - 1 || reordering}
                    onClick={() => moveItem(idx, idx + 1)}
                    aria-label={`Move ${s.name} down`}
                    className="rounded p-1.5 text-muted hover:bg-surface hover:text-ink disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    aria-label={`Edit ${s.name}`}
                    className="rounded p-1.5 text-muted hover:bg-surface hover:text-ink"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(s)}
                    aria-label={`Delete ${s.name}`}
                    className="rounded p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {isAfter && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1.5 right-2 left-2 z-10 h-0.5 rounded-full bg-[#FFC928]"
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
