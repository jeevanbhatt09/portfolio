import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import { ADMIN_EMAIL } from '../firebase/config';

export function AdminLogin() {
  useSEO({ title: 'Admin Sign In', noIndex: true });
  const { user, isAdmin, authReady, signInWithGoogle, logOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (authReady && user && isAdmin) {
      navigate('/admin2253', { replace: true });
    }
  }, [authReady, user, isAdmin, navigate]);

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (res.isAdmin) {
        showToast('Signed in successfully.', 'success');
        navigate('/admin2253', { replace: true });
      } else {
        await logOut();
        setErrorMsg(
          `Access denied for ${res.user.email}. Only ${ADMIN_EMAIL} can sign in with Google.`,
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setErrorMsg(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-16">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Website
        </Link>

        <div className="rounded-2xl border border-hairline bg-card p-8">
          <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-accent-brand">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Sign in with Google using <span className="font-medium text-ink">{ADMIN_EMAIL}</span> to
            edit website content and manage messages.
          </p>

          {errorMsg && (
            <div className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-500">
              {errorMsg}
            </div>
          )}

          {user && !isAdmin && !errorMsg && (
            <div className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-500">
              Signed in as {user.email}. Only {ADMIN_EMAIL} is authorized.
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#FFC928] px-5 py-3 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#f0b917] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1H12v2.9h5.36c-.23 1.24-.92 2.29-1.97 2.99v2.48h3.18c1.86-1.71 2.93-4.24 2.93-7.24 0-.38-.04-.75-.15-1.13z"
                />
                <path
                  fill="currentColor"
                  d="M12 21c2.65 0 4.88-.88 6.51-2.38l-3.18-2.48c-.88.59-2.01.94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.21v2.55C4.83 18.81 8.15 21 12 21z"
                />
                <path
                  fill="currentColor"
                  d="M6.49 13.03c-.2-.59-.31-1.22-.31-1.88s.11-1.29.31-1.88V6.72H3.21A8.99 8.99 0 0 0 2.25 11.15c0 1.44.35 2.81.96 4.03l3.28-2.15z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.22c1.44 0 2.74.5 3.76 1.47l2.82-2.82C16.87 2.28 14.65 1.3 12 1.3 8.15 1.3 4.83 3.49 3.21 6.72l3.28 2.55C7.27 6.95 9.44 5.22 12 5.22z"
                />
              </svg>
            )}
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
}
