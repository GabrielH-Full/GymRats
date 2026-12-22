import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, '.')
  // Sem as chaves o site abriria em branco. Melhor o build falhar e o site atual continuar no ar.
  if (command === 'build' && (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_PUBLISHABLE_KEY)) {
    throw new Error('Faltam VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (.env.local ou variáveis do GitHub).')
  }
  return {
    // Caminho relativo: funciona no GitHub Pages com qualquer nome de repositório.
    base: './',
    plugins: [react(), tailwindcss()],
  }
})
