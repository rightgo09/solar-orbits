import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ★ リポジトリ名に合わせて変更してください（例: '/solar-orbits/'）
export default defineConfig({
  plugins: [react()],
  base: '/solar-orbits/',
})
