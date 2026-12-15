import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'mermaid-elk-layout',
      apply: 'build',
      enforce: 'pre',
      async load(id) {
        if (!id.endsWith('/elkjs/lib/elk.bundled.js')) return

        // ELK ships as one self-contained UMD file. Keep its CommonJS exports
        // local to the module, including when loaded from an offline file:// app.
        const source = await readFile(id, 'utf8')
        const module = `const module = { exports: {} }, exports = module.exports;\n${source}\nexport default module.exports;`
        const ref = this.emitFile({
          type: 'asset',
          fileName: 'assets/elk.js.gz',
          source: gzipSync(module, { level: 9 }),
        })
        return `
          import { setLayoutAsset, ELK } from '/src/lib/mermaid-layout.ts'
          setLayoutAsset(import.meta.ROLLUP_FILE_URL_${ref})
          export { ELK as default }
        `
      },
    },
  ],
  publicDir: 'logo',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: './',
  build: {
    target: 'chrome130',
    cssCodeSplit: true,
    // Renderer dependencies are bundled by Vite and need no second copy in app.asar.
    license: { fileName: 'THIRD-PARTY-NOTICES.md' },
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      external: ['electron'],
      output: {
        manualChunks: {
          // Keep viewer dependencies in their lazy chunks, including Markdown.
          'react-vendor': ['react', 'react-dom'],
        },
        compact: true,
        // Electron loads the renderer through file://. Stable asset names keep
        // lazy chunks available if dist is rebuilt while a window is still open.
        chunkFileNames: 'assets/chunk-[name].js',
        entryFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'lucide-react',
      'clsx',
      'tailwind-merge',
    ],
    exclude: [
      'mermaid',
    ],
  },
  server: {
    port: 3000,
    host: true
  }
})
