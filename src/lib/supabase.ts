import { createClient } from '@supabase/supabase-js'

// Ainda não é importado por nenhuma tela: o protótipo segue sem rede até a
// etapa 2, quando o DemoContext passa a ler daqui.
const url = import.meta.env.VITE_SUPABASE_URL
const chave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !chave) throw new Error('Preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no .env.local')
if (!chave.startsWith('sb_publishable_')) throw new Error('No site só entra a chave sb_publishable_...')

export const supabase = createClient(url, chave)
