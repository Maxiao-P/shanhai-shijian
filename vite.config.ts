import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    mode === 'desktop' && {
      name: 'desktop-shell',
      transformIndexHtml(html: string) {
        return html.replace('与极空间 NAS 家庭多端同步', '与本机备份')
          .replace('<html lang="zh-CN">', '<html lang="zh-CN" data-opening>')
          .replace('</head>', '<style>html[data-opening]{background:#f7efde}html[data-opening] #root{visibility:hidden}</style></head>')
          .replace('<link rel="manifest" href="/manifest.webmanifest" />', '');
      },
    },
    {
      name: 'offline-reading',
      generateBundle(_, bundle) {
        const assets = Object.keys(bundle)
          .filter((f) => /\.(js|css)$/.test(f))
          .map((f) => '/' + f);
        this.emitFile({ type: 'asset', fileName: 'offline-assets.json', source: JSON.stringify(assets) });
      },
    },
  ],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: mode === 'desktop' ? 'desktop-dist' : 'dist',
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('node_modules/')) {
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (normalized.includes('/motion/') || normalized.includes('/framer-motion/')) {
              return 'vendor-motion';
            }
            if (normalized.includes('/gsap/') || normalized.includes('/lenis/')) {
              return 'vendor-gsap';
            }
            if (normalized.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
          }
          if (normalized.includes('/src/data/recipes/')) {
            if (
              normalized.endsWith('/guangdong.ts') ||
              normalized.endsWith('/beijing.ts') ||
              normalized.endsWith('/dongbei.ts') ||
              normalized.endsWith('/hunan.ts') ||
              normalized.endsWith('/hubei.ts') ||
              normalized.endsWith('/sichuan.ts')
            ) {
              return 'data-recipes-core';
            }
            if (
              normalized.endsWith('/shandong.ts') ||
              normalized.endsWith('/jiangsu.ts') ||
              normalized.endsWith('/zhejiang.ts') ||
              normalized.endsWith('/fujian.ts') ||
              normalized.endsWith('/anhui.ts') ||
              normalized.endsWith('/northwest.ts') ||
              normalized.endsWith('/homeExtra.ts')
            ) {
              return 'data-recipes-regions';
            }
            if (
              normalized.endsWith('/pastry.ts') ||
              normalized.endsWith('/fitness.ts') ||
              normalized.endsWith('/herbal.ts')
            ) {
              return 'data-recipes-volumes';
            }
          }
        },
      },
    },
  },
}));
