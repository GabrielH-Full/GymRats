import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Caminho relativo: funciona no GitHub Pages com qualquer nome de repositório.
  base: './',
  plugins: [react(), tailwindcss()],
})
