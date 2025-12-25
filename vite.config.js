const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');
const path = require('path');

// __dirname is available globally in CommonJS

module.exports = defineConfig({
  plugins: [react()],

  // Electron settings
  base: './',
  root: '.',

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: 'terser',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html')
      },
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    }
  },

  server: {
    port: 5173,
    strictPort: true
  },

  publicDir: 'public',

  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src/renderer')
    }
  }
});