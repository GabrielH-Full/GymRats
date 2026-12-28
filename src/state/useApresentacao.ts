import { useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useDemo } from './DemoContext'
import { useSessao } from './SessaoContext'

const chave = (euId: string) => `gymrats:apresentado:${euId}`

/**
 * A apresentação aparece uma vez por conta. A marca vai na conta, para valer em
 * outros aparelhos, e neste aparelho, para valer na hora e sem internet.
 */
export function useApresentacao() {
  const { eu, treinos, pendente, rankings } = useDemo()
  const { sessao } = useSessao()

  // Quem já treinou antes de a apresentação existir não precisa dela.
  const jaUsou =
    pendente !== null ||
    treinos.some((t) => t.pessoaId === eu.id) ||
    rankings.ano.some((r) => r.pessoaId === eu.id && r.pontos > 0)
  const precisa = !jaUsou && !sessao?.user.user_metadata.apresentado && !localStorage.getItem(chave(eu.id))

  const concluir = useCallback(() => {
    localStorage.setItem(chave(eu.id), '1')
    // Se falhar, o pior caso é a apresentação aparecer de novo em outro aparelho.
    supabase.auth.updateUser({ data: { apresentado: true } }).catch(() => {})
  }, [eu.id])

  return { precisa, concluir }
}
