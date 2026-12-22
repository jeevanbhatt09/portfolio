import React, { useState } from 'react';
import { FileText, Upload, ExternalLink, Loader2, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { uploadFileToStorage } from '../firebase/storage';
import { saveProfile } from '../firebase/firestore';
import { sanitizeUrl } from '../utils/validation';

export function ResumeManager() {
  const { profile, refresh } = usePortfolio();
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);

  const resumeHref = sanitizeUrl(profile.resumeUrl);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url, filename } = await uploadFileToStorage('resume', file, { accept: 'pdf' });
      await saveProfile({
        ...profile,
        resumeUrl: url,
        resumeFilename: filename,
      });
      await refresh();
      showToast('CV PDF uploaded and linked to Download CV buttons.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'PDF upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async () => {
    if (!window.confirm('Remove the currently linked CV PDF?')) return;
    try {
      await saveProfile({
        ...profile,
        resumeUrl: '',
        resumeFilename: '',
      });
      await refresh();
      showToast('CV link removed.', 'success');
    } catch {
      showToast('Failed to remove CV link.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">Resume / CV PDF</h2>
        <p className="mt-1 text-sm text-muted">
          Upload a PDF copy of your CV. Every &ldquo;Download My CV&rdquo; button across the website updates automatically.
        </p>
      </div>

      <div className="rounded-2xl border border-hairline bg-card p-7">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface text-accent-brand">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-ink">
                {resumeHref ? profile.resumeFilename || 'Uploaded CV (PDF)' : 'No CV PDF uploaded yet'}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {resumeHref
                  ? 'Live on the Homepage and About page Download CV buttons.'
                  : 'Upload a PDF file (max 15 MB) to enable direct downloads.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {resumeHref && (
              <>
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:border-[#FFC928]"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open PDF
                </a>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-hairline px-4 text-sm font-medium text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              </>
            )}

            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#FFC928] px-5 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              <span>{uploading ? 'Uploading...' : resumeHref ? 'Replace CV PDF' : 'Upload CV PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
