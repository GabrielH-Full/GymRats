import type { Session } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'

export interface AvisoAtual {
  id: number
  tipo: 'sucesso' | 'erro'
  texto: string
}

function useSessaoState() {
  /** undefined enquanto o navegador ainda procura uma sessão salva. */
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined)
  const [aviso, setAviso] = useState<AvisoAtual | null>(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_evento, nova) => setSessao(nova))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(null), 3000)
    return () => clearTimeout(timer)
  }, [aviso])

  const avisar = useCallback((texto: string, tipo: AvisoAtual['tipo'] = 'sucesso') => {
    setAviso((atual) => ({ id: (atual?.id ?? 0) + 1, tipo, texto }))
  }, [])

  const entrar = useCallback(async (usuario: string, password: string) => {
    const email = `${usuario.trim().toLowerCase()}@gymrats.local`
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  // Só este aparelho sai da conta; os outros continuam conectados.
  const sair = useCallback(() => supabase.auth.signOut({ scope: 'local' }), [])

  return useMemo(() => ({ sessao, aviso, avisar, entrar, sair }), [sessao, aviso, avisar, entrar, sair])
}

const SessaoContext = createContext<ReturnType<typeof useSessaoState> | null>(null)

export function SessaoProvider({ children }: { children: ReactNode }) {
  return <SessaoContext value={useSessaoState()}>{children}</SessaoContext>
}

export function useSessao() {
  const sessao = useContext(SessaoContext)
  if (!sessao) throw new Error('useSessao precisa do SessaoProvider')
  return sessao
}
