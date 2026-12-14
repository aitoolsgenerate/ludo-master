import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends React.Component<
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
      message: error?.message || 'Unexpected application error.',
    };
  }

  handleReset = () => {
    try {
      localStorage.removeItem('ludo_master_active_match_v3');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#0B132B] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-slate-800 p-6 text-center space-y-4 shadow-2xl">
            <h1 className="font-display font-extrabold text-xl text-white">
              Something went wrong
            </h1>
            <p className="text-sm text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="w-full min-h-[46px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm cursor-pointer"
            >
              Reload Ludo Master
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Register Service Worker safely with dynamic base URL so both root "/"
// and GitHub Pages subfolder "/ludo-master/" work cleanly without blocking render.
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL || './';
    if (import.meta.env.DEV) {
      navigator.serviceWorker
        .register(`${base}dev-sw.js?dev-sw`, { type: 'module', scope: base })
        .catch(() => {});
    } else {
      navigator.serviceWorker
        .register(`${base}service-worker.js`, { scope: base })
        .catch(() => {});
    }
  });
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  );
}
