import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  // Use repository subpath base on GitHub Pages (e.g. "/ludo-master/")
  // and relative "./" locally so assets resolve cleanly in every environment.
  const rawBase = process.env.GITHUB_PAGES_BASE?.trim() || './';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const isRelativeBase = base === './';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        filename: 'service-worker.js',
        manifestFilename: 'manifest.json',
        injectRegister: false,
        includeManifestIcons: false,
        includeAssets: [],
        manifest: {
          id: isRelativeBase ? './' : base,
          name: 'Ludo Master',
          short_name: 'Ludo Master',
          description:
            'Play classic 2 to 6 player Ludo and Snakes & Ladders completely offline on mobile and desktop.',
          theme_color: '#0B132B',
          background_color: '#0B132B',
          display: 'standalone',
          orientation: 'any',
          start_url: isRelativeBase ? './' : base,
          scope: isRelativeBase ? './' : base,
          categories: ['games', 'board'],
          icons: [
            {
              src: 'icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'maskable-icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json}'],
          globIgnores: ['**/404.html', '**/asset-manifest.json', '**/manifest.json'],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/\/offline\.html$/],
          runtimeCaching: [
            {
              urlPattern: ({url}) => url.origin === self.location.origin,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'ludo-master-offline-v1',
                networkTimeoutSeconds: 3,
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ preserving subpath compatibility.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Generates dist/asset-manifest.json listing all build files so the in-app
      // Download Game manager can download & verify 100% of required offline assets.
      {
        name: 'generate-offline-asset-manifest',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;

          const entries: Array<{url: string; size: number}> = [];
          const allowedExts = new Set([
            '.html',
            '.js',
            '.css',
            '.png',
            '.ico',
            '.svg',
            '.json',
            '.woff',
            '.woff2',
          ]);
          const excludedFiles = new Set([
            'service-worker.js',
            'asset-manifest.json',
            '404.html',
          ]);

          const walk = (dir: string) => {
            for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
              const fullPath = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                walk(fullPath);
              } else if (entry.isFile()) {
                const rel = path.relative(distDir, fullPath).replace(/\\/g, '/');
                const ext = path.extname(entry.name).toLowerCase();
                if (
                  allowedExts.has(ext) &&
                  !excludedFiles.has(rel) &&
                  !rel.startsWith('workbox-')
                ) {
                  const stat = fs.statSync(fullPath);
                  entries.push({
                    url: `${base}${rel}`,
                    size: stat.size,
                  });
                }
              }
            }
          };

          walk(distDir);
          entries.sort((a, b) => a.url.localeCompare(b.url));

          fs.writeFileSync(
            path.join(distDir, 'asset-manifest.json'),
            JSON.stringify(
              {
                version: new Date().toISOString(),
                totalFiles: entries.length,
                totalBytes: entries.reduce((sum, item) => sum + item.size, 0),
                files: entries,
              },
              null,
              2
            )
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
