import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Relative base so the build works on GitHub Pages project sites.
export default defineConfig({
  plugins: [vue()],
  base: './',
})
