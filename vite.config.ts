import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // 关键修复：防止安卓 WebView 中因访问 process.env 而闪退
    'process.env': process.env
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1000, // 增加分包警告阈值
    rollupOptions: {
        output: {
            manualChunks: {
                // 拆分 vendor 包，优化加载速度
                vendor: ['react', 'react-dom', 'recharts', 'lucide-react', '@google/genai'],
            }
        }
    }
  }
});