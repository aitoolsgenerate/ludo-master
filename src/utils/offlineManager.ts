export const OFFLINE_CACHE_NAME = 'ludo-master-offline-v1';
const IDB_NAME = 'ludo-master-offline-db';
const IDB_VERSION = 1;
const STORE_ASSETS = 'assets';
const STORE_META = 'meta';

export type OfflineDownloadStatus = 'idle' | 'downloading' | 'ready' | 'error';

export interface OfflineState {
  status: OfflineDownloadStatus;
  progress: number; // 0..100
  downloadedFiles: number;
  totalFiles: number;
  downloadedBytes: number;
  totalBytes: number;
  lastSyncedAt: number | null;
  swRegistered: boolean;
  errorMessage: string | null;
}

interface AssetEntry {
  url: string;
  size: number;
}

interface AssetManifest {
  version: string;
  totalFiles: number;
  totalBytes: number;
  files: AssetEntry[];
}

interface StoredAssetRecord {
  url: string;
  size: number;
  contentType: string;
  blob: Blob;
  downloadedAt: number;
}

interface OfflineMetaRecord {
  key: string;
  totalFiles: number;
  totalBytes: number;
  downloadedAt: number;
  urls: string[];
}

function openOfflineDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_ASSETS)) {
        db.createObjectStore(STORE_ASSETS, { keyPath: 'url' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function putAssetInIDB(record: StoredAssetRecord): Promise<void> {
  try {
    const db = await openOfflineDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ASSETS, 'readwrite');
      tx.objectStore(STORE_ASSETS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // IndexedDB fallback tolerance in private browsing modes
  }
}

async function putMetaInIDB(record: OfflineMetaRecord): Promise<void> {
  try {
    const db = await openOfflineDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

async function getMetaFromIDB(): Promise<OfflineMetaRecord | null> {
  try {
    const db = await openOfflineDB();
    const result = await new Promise<OfflineMetaRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('offline_package');
      req.onsuccess = () => resolve((req.result as OfflineMetaRecord | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

function getAppBase(): string {
  return import.meta.env.BASE_URL || './';
}

function toAbsoluteUrl(relativeOrUrl: string): string {
  return new URL(relativeOrUrl, window.location.href).href;
}

async function discoverAssetList(): Promise<AssetEntry[]> {
  const base = getAppBase();

  // 1. Try production build's generated asset-manifest.json first
  try {
    const res = await fetch(`${base}asset-manifest.json`, { cache: 'no-store' });
    if (res.ok) {
      const manifest = (await res.json()) as AssetManifest;
      if (Array.isArray(manifest.files) && manifest.files.length > 0) {
        return manifest.files;
      }
    }
  } catch {
    // Fall back to DOM + core assets discovery (dev mode or offline)
  }

  // 2. Fallback discovery from loaded document scripts, stylesheets, and PWA assets
  const urls = new Set<string>([
    base,
    `${base}index.html`,
    `${base}offline.html`,
    `${base}manifest.json`,
    `${base}icon-192.png`,
    `${base}icon-512.png`,
    `${base}maskable-icon-512.png`,
    `${base}apple-touch-icon.png`,
    `${base}favicon.png`,
    `${base}favicon.ico`,
    `${base}icon.svg`,
  ]);

  document.querySelectorAll<HTMLScriptElement>('script[src]').forEach((el) => {
    try {
      const u = new URL(el.src, window.location.href);
      if (u.origin === window.location.origin) {
        urls.add(u.href);
      }
    } catch {
      // ignore
    }
  });

  document.querySelectorAll<HTMLLinkElement>('link[href]').forEach((el) => {
    try {
      const u = new URL(el.href, window.location.href);
      if (u.origin === window.location.origin) {
        urls.add(u.href);
      }
    } catch {
      // ignore
    }
  });

  return Array.from(urls).map((url) => ({ url, size: 0 }));
}

export async function isServiceWorkerActive(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration(getAppBase());
    if (reg && (reg.active || reg.installing || reg.waiting)) {
      return true;
    }
    const anyReg = await navigator.serviceWorker.getRegistration();
    return Boolean(anyReg && (anyReg.active || anyReg.installing || anyReg.waiting));
  } catch {
    return false;
  }
}

export async function verifyOfflineReadiness(): Promise<OfflineState> {
  const swRegistered = await isServiceWorkerActive();
  const meta = await getMetaFromIDB();

  if (typeof caches === 'undefined') {
    return {
      status: 'idle',
      progress: 0,
      downloadedFiles: 0,
      totalFiles: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      lastSyncedAt: null,
      swRegistered,
      errorMessage: null,
    };
  }

  try {
    const assets = await discoverAssetList();
    const cache = await caches.open(OFFLINE_CACHE_NAME);

    // Check both our dedicated offline cache AND any Workbox precache entries
    const allCacheKeys = await caches.keys();
    const allCaches = await Promise.all(allCacheKeys.map((k) => caches.open(k)));

    let cachedCount = 0;
    let cachedBytes = 0;
    const totalBytes = assets.reduce((s, a) => s + a.size, 0);

    for (const asset of assets) {
      const absUrl = toAbsoluteUrl(asset.url);
      let matched = await cache.match(absUrl, { ignoreSearch: true });
      if (!matched) {
        for (const c of allCaches) {
          matched = await c.match(absUrl, { ignoreSearch: true });
          if (matched) break;
        }
      }
      if (matched) {
        cachedCount++;
        cachedBytes += asset.size;
      }
    }

    const allVerified = assets.length > 0 && cachedCount === assets.length && Boolean(meta);

    return {
      status: allVerified ? 'ready' : 'idle',
      progress: allVerified ? 100 : Math.round((cachedCount / Math.max(1, assets.length)) * 100),
      downloadedFiles: cachedCount,
      totalFiles: assets.length,
      downloadedBytes: cachedBytes,
      totalBytes,
      lastSyncedAt: meta?.downloadedAt ?? null,
      swRegistered,
      errorMessage: null,
    };
  } catch {
    return {
      status: 'idle',
      progress: 0,
      downloadedFiles: 0,
      totalFiles: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      lastSyncedAt: meta?.downloadedAt ?? null,
      swRegistered,
      errorMessage: null,
    };
  }
}

export async function downloadGameForOffline(
  onProgress: (state: OfflineState) => void
): Promise<OfflineState> {
  const swRegistered = await isServiceWorkerActive();

  if (typeof caches === 'undefined') {
    const errState: OfflineState = {
      status: 'error',
      progress: 0,
      downloadedFiles: 0,
      totalFiles: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      lastSyncedAt: null,
      swRegistered,
      errorMessage: 'Offline storage (Cache API) requires HTTPS or localhost.',
    };
    onProgress(errState);
    return errState;
  }

  let assets: AssetEntry[] = [];
  try {
    assets = await discoverAssetList();
  } catch {
    const errState: OfflineState = {
      status: 'error',
      progress: 0,
      downloadedFiles: 0,
      totalFiles: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      lastSyncedAt: null,
      swRegistered,
      errorMessage: 'Could not read the game file list. Connect to the internet and try again.',
    };
    onProgress(errState);
    return errState;
  }

  const totalFiles = assets.length;
  const totalBytes = assets.reduce((s, a) => s + a.size, 0);
  let downloadedFiles = 0;
  let downloadedBytes = 0;
  const cachedUrls: string[] = [];

  onProgress({
    status: 'downloading',
    progress: 0,
    downloadedFiles: 0,
    totalFiles,
    downloadedBytes: 0,
    totalBytes,
    lastSyncedAt: null,
    swRegistered,
    errorMessage: null,
  });

  try {
    const cache = await caches.open(OFFLINE_CACHE_NAME);

    for (const asset of assets) {
      const absUrl = toAbsoluteUrl(asset.url);
      const response = await fetch(absUrl, { cache: 'reload' });
      if (!response.ok) {
        throw new Error(`Failed to fetch ${asset.url} (${response.status})`);
      }

      const cacheClone = response.clone();
      const blob = await response.blob();
      await cache.put(absUrl, cacheClone);

      const byteSize = asset.size > 0 ? asset.size : blob.size;
      await putAssetInIDB({
        url: absUrl,
        size: byteSize,
        contentType: response.headers.get('content-type') ?? 'application/octet-stream',
        blob,
        downloadedAt: Date.now(),
      });

      cachedUrls.push(absUrl);
      downloadedFiles += 1;
      downloadedBytes += byteSize;

      const progress = Math.min(
        100,
        Math.round((downloadedFiles / Math.max(1, totalFiles)) * 100)
      );

      onProgress({
        status: 'downloading',
        progress,
        downloadedFiles,
        totalFiles,
        downloadedBytes,
        totalBytes: Math.max(totalBytes, downloadedBytes),
        lastSyncedAt: null,
        swRegistered,
        errorMessage: null,
      });
    }

    // Double-check every asset exists in Cache API before marking Offline Ready
    for (const absUrl of cachedUrls) {
      const verified = await cache.match(absUrl);
      if (!verified) {
        throw new Error('Verification check failed for cached asset.');
      }
    }

    const syncedAt = Date.now();
    await putMetaInIDB({
      key: 'offline_package',
      totalFiles,
      totalBytes: Math.max(totalBytes, downloadedBytes),
      downloadedAt: syncedAt,
      urls: cachedUrls,
    });

    const readyState: OfflineState = {
      status: 'ready',
      progress: 100,
      downloadedFiles,
      totalFiles,
      downloadedBytes,
      totalBytes: Math.max(totalBytes, downloadedBytes),
      lastSyncedAt: syncedAt,
      swRegistered: await isServiceWorkerActive(),
      errorMessage: null,
    };
    onProgress(readyState);
    return readyState;
  } catch (err) {
    const errState: OfflineState = {
      status: 'error',
      progress: Math.round((downloadedFiles / Math.max(1, totalFiles)) * 100),
      downloadedFiles,
      totalFiles,
      downloadedBytes,
      totalBytes,
      lastSyncedAt: null,
      swRegistered,
      errorMessage:
        err instanceof Error
          ? err.message
          : 'Download interrupted. Reconnect to the internet and try again.',
    };
    onProgress(errState);
    return errState;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
