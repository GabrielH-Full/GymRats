import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const chave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !chave) throw new Error('Preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no .env.local')
if (!chave.startsWith('sb_publishable_')) throw new Error('No site só entra a chave sb_publishable_...')

export const supabase = createClient(url, chave)

interface ErroSupabase {
  code?: string
  message: string
}

/** Devolve os dados ou lança o erro, para as ações usarem try/catch. */
export function conferir<T>({ data, error }: { data: T; error: ErroSupabase | null }): T {
  if (error) throw error
  return data
}

/** Texto do erro para mostrar no Aviso. */
export function mensagemDeErro(erro: unknown) {
  const { code, message = '' } = (erro ?? {}) as Partial<ErroSupabase>
  // P0001 é o raise exception das funções do banco, já em português.
  if (code === 'P0001') return message
  if (code === 'invalid_credentials') return 'Usuário ou senha errados.'
  if (!navigator.onLine || /fetch|network|load failed/i.test(message)) return 'Sem conexão. Tente de novo.'
  return 'Não deu certo. Tente de novo.'
}
