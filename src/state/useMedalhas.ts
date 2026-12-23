import { useCallback, useEffect, useRef, useState } from 'react'
import { lerMedalhas } from './banco'
import { useDemo } from './DemoContext'

/** Medalhas conquistadas. Relê quando os treinos ou os pontos mudam, inclusive pelo tempo real. */
export function useMedalhas(pessoaId: string) {
  const { treinos, rankings } = useDemo()
  const [conquistadas, setConquistadas] = useState<Set<string> | null>(null)
  const [falhou, setFalhou] = useState(false)
  const leitura = useRef(0)

  const ler = useCallback(async () => {
    const minha = ++leitura.current
    try {
      const lidas = await lerMedalhas(pessoaId)
      if (minha !== leitura.current) return
      setConquistadas(lidas)
      setFalhou(false)
    } catch {
      if (minha === leitura.current) setFalhou(true)
    }
  }, [pessoaId])

  const primeira = useRef(true)
  useEffect(() => {
    // Treinos e pontos chegam quase juntos: uma leitura só basta para os dois.
    const timer = setTimeout(ler, primeira.current ? 0 : 300)
    primeira.current = false
    return () => clearTimeout(timer)
  }, [ler, treinos, rankings])

  // Uma resposta que chegue depois de sair da tela não vale mais.
  useEffect(() => () => void leitura.current++, [])

  const tentarDeNovo = useCallback(() => {
    setFalhou(false)
    void ler()
  }, [ler])

  return { conquistadas, falhou, tentarDeNovo }
}
