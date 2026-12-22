import { useCallback, useRef, useState } from 'react'
import { mensagemDeErro } from '../lib/supabase'
import { useSessao } from './SessaoContext'

/** Roda uma ação por vez e mostra o erro no Aviso. Devolve true se deu certo. */
export function useAcao() {
  const { avisar } = useSessao()
  const [ocupado, setOcupado] = useState(false)
  const rodando = useRef(false)

  const rodar = useCallback(
    async (acao: () => Promise<unknown>) => {
      if (rodando.current) return false
      rodando.current = true
      setOcupado(true)
      try {
        await acao()
        return true
      } catch (erro) {
        avisar(mensagemDeErro(erro), 'erro')
        return false
      } finally {
        rodando.current = false
        setOcupado(false)
      }
    },
    [avisar],
  )
  return { ocupado, rodar }
}
