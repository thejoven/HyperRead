import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { copyFileSync, existsSync } from 'fs'

export default defineConfig({
  plugins: [
    react(),
    // Plugin to copy logo from logo directory to dist root
    {
      name: 'copy-logo',
      writeBundle() {
        const logoSource = path.resolve(__dirname, 'logo/logo.png')
        const distLogo = path.resolve(__dirname, 'dist/logo.png')

        if (existsSync(logoSource)) {
          try {
            copyFileSync(logoSource, distLogo)
            console.log('Logo copied from logo directory to dist root')
          } catch (error) {
            console.warn('Failed to copy logo:', error)
          }
        }
      }
    }
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: './',
  build: {
    target: 'chrome130',
    cssCodeSplit: true,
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
          // 让 Mermaid、EPUB 保留在各自的懒加载路径中，避免入口预加载大型库。
          'react-vendor': ['react', 'react-dom'],
          'markdown': ['react-markdown', 'remark-gfm', 'rehype-highlight', 'rehype-raw'],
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
