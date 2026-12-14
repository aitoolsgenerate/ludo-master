import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register Service Worker with relative scope so root AND GitHub Pages
// repository subfolder deployments (/repo-name/) register cleanly.
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    registerSW({ immediate: true });
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./service-worker.js', { scope: './' })
        .catch(() => {
          // Ignore registration errors on unsupported origins
        });
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
