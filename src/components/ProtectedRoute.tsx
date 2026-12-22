import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from './Loading';
import { ADMIN_EMAIL } from '../firebase/config';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, authReady, logOut } = useAuth();

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Verifying administrator session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin2253" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-6 py-16">
        <div className="w-full max-w-md rounded-2xl border border-hairline bg-card p-8 text-center">
          <ShieldAlert className="mx-auto mb-4 h-10 w-10 text-accent-brand" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-ink">Access Restricted</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            You are signed in as <span className="font-medium text-ink">{user.email}</span>, which
            does not have verified administrator privileges. Sign in with the authorized admin
            account ({ADMIN_EMAIL}) with a verified email.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => logOut()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2.5 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#f0b917]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg border border-hairline px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface"
            >
              Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
