import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // 开发期把 /api 与 /mcp 转发到本地后端，生产由 nginx 转发。
  // 这样 VITE_API_BASE_URL 在两种环境统一为空，请求路径保持一致。
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8010', changeOrigin: true },
      '/mcp': { target: 'http://localhost:8010', changeOrigin: true },
    },
  },
})
