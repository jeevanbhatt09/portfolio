import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas px-6 py-16 text-ink">
          <div className="w-full max-w-md rounded-2xl border border-hairline bg-card p-8 text-center">
            <AlertTriangle className="mx-auto mb-4 h-10 w-10 text-accent-brand" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold tracking-tight">Something went wrong</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              A display error occurred. Please reload the page to restore the session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2.5 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#f0b917]"
            >
              <RotateCcw className="h-4 w-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
