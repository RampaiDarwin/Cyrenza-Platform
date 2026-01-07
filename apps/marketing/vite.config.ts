import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@store': path.resolve(__dirname, './src/store'),
      '@stores': path.resolve(__dirname, './src/stores'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@types': path.resolve(__dirname, './src/types'),
      '@services': path.resolve(__dirname, './src/services'),
      '@config': path.resolve(__dirname, './src/config'),
      '@data': path.resolve(__dirname, './src/data'),
      '@lib': path.resolve(__dirname, './src/lib'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@contexts': path.resolve(__dirname, './src/contexts'),
      '@assets': path.resolve(__dirname, './src/assets'),
    },
  },
  server: {
    port: 3002,
    host: true,
    middlewareMode: false
  },
  build: {
    // Generate source maps for better debugging
    sourcemap: mode !== 'production',
    // Suppress chunk size warnings for large dependencies
    chunkSizeWarningLimit: 1000, // 1MB limit instead of default 500KB
    // Improve build output structure
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html')
      },
      output: {
        // Better chunk organization
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'router-vendor': ['react-router-dom'],
          'ui-vendor': ['framer-motion', 'lucide-react'],
          'store-vendor': ['zustand']
        },
        // Improve caching strategy
        entryFileNames: 'assets/[name].[hash].js',
        chunkFileNames: 'assets/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash][extname]'
      }
    },
    // Enable minification in production
    minify: mode === 'production' ? 'terser' : false
  },
  // Enable source maps in development
  css: {
    devSourcemap: mode === 'development'
  },
  // Improve development experience - remove console in production
  esbuild: {
    sourcemap: mode === 'development',
    drop: mode === 'production' ? ['console', 'debugger'] : [],
  },
  // Better error overlay
  define: {
    __DEV__: JSON.stringify(mode === 'development')
  },
  // Improve HMR performance
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'zustand',
      'framer-motion',
      'lucide-react',
      'pdfjs-dist'
    ],
    exclude: [
      'react-dnd',
      'react-dnd-html5-backend',
      'recharts'
    ]
  },
  assetsInclude: ['**/*.worker.js', '**/*.worker.min.js']
}))
