import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { formatBytes, OfflineState } from '../utils/offlineManager';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-md shadow-amber-500/20 ${
          compact ? 'min-h-[40px] px-3 text-xs sm:text-sm' : 'min-h-[44px] px-3.5 text-sm'
        }`}
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-amber-400/50 text-amber-300 font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'min-h-[40px] px-3 text-xs sm:text-sm' : 'min-h-[44px] px-3.5 text-sm'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Add to Home</span>
          <span className="sm:hidden">Install</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-5 shadow-2xl">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src={`${import.meta.env.BASE_URL}icon-192.png`}
                    alt="Ludo Master Icon"
                    className="w-9 h-9 rounded-xl border border-amber-400/40"
                  />
                  <h3 className="font-display font-bold text-base text-white">
                    Install Ludo Master
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-slate-300 space-y-2.5 text-left">
                <li className="flex items-start gap-2">
                  <span className="font-mono-num font-bold text-amber-400">1.</span>
                  <span>
                    Tap the <Share className="inline w-4 h-4 text-sky-400 mx-0.5" />{' '}
                    <strong className="text-white">Share</strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono-num font-bold text-amber-400">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono-num font-bold text-amber-400">3.</span>
                  <span>Launch Ludo Master full-screen from your Home Screen anytime.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

interface OfflineDownloadCardProps {
  offlineState: OfflineState;
  onDownload: () => void;
}

export const OfflineDownloadCard: React.FC<OfflineDownloadCardProps> = ({
  offlineState,
  onDownload,
}) => {
  const isOnline = useOnlineStatus();
  const {
    status,
    progress,
    downloadedFiles,
    totalFiles,
    downloadedBytes,
    totalBytes,
    errorMessage,
  } = offlineState;

  const isDownloading = status === 'downloading';
  const isReady = status === 'ready';

  return (
    <div className="w-full rounded-2xl bg-slate-900/85 border border-slate-800 p-3.5 text-left space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {isReady ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : isDownloading ? (
            <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
          ) : status === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <Download className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
            {isReady
              ? 'Offline Ready'
              : isDownloading
                ? `Downloading Game (${progress}%)`
                : 'Offline Play'}
          </span>
        </div>

        {totalFiles > 0 && (
          <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
            {downloadedFiles}/{totalFiles} files
            {downloadedBytes > 0 ? ` · ${formatBytes(downloadedBytes)}` : ''}
          </span>
        )}
      </div>

      {/* Progress Bar */}
      {(isDownloading || (progress > 0 && !isReady)) && (
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {status === 'error' && errorMessage && (
        <p className="text-xs text-rose-300 leading-snug">{errorMessage}</p>
      )}

      {isReady ? (
        <div className="flex items-center justify-between gap-2 text-xs text-emerald-300/90">
          <span className="truncate">
            Saved locally{totalBytes > 0 ? ` (${formatBytes(totalBytes)})` : ''} — works without internet
          </span>
          {isOnline && (
            <button
              type="button"
              onClick={onDownload}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Update</span>
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={onDownload}
          disabled={isDownloading || !isOnline}
          className={`w-full min-h-[42px] px-4 py-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
            isDownloading
              ? 'bg-slate-800 text-amber-300 cursor-wait'
              : !isOnline
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-300 cursor-pointer active:scale-[0.99]'
          }`}
        >
          {isDownloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                Downloading {downloadedFiles}/{totalFiles} ({progress}%)
              </span>
            </>
          ) : !isOnline ? (
            <>
              <WifiOff className="w-4 h-4" />
              <span>Connect once to Download Game</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download Game for Offline</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export const OfflineIndicator: React.FC<{ isReady: boolean }> = ({ isReady }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-3 left-3 z-40 flex items-center gap-2 rounded-xl bg-slate-900/95 border border-amber-400/60 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>
        {isReady ? 'Offline Mode · Ready' : 'Offline Mode · Cached View'}
      </span>
    </div>
  );
};
