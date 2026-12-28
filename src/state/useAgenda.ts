import { useCallback, useEffect, useRef, useState } from 'react'
import { semanasDoMes } from '../lib/agenda'
import { lerDiasTreinados } from './banco'
import { useDemo } from './DemoContext'

/** Dias em que a pessoa treinou no mês, com as pontas das semanas. Relê quando os treinos mudam. */
export function useAgenda(mes: string) {
  const { eu, limites, treinos } = useDemo()
  const [lido, setLido] = useState<{ mes: string; dias: Set<string> } | null>(null)
  const [falhou, setFalhou] = useState(false)
  const leitura = useRef(0)
  const pessoaId = eu.id
  const { minutosBloco } = limites

  const ler = useCallback(async () => {
    const minha = ++leitura.current
    setFalhou(false)
    const semanas = semanasDoMes(mes)
    try {
      const dias = await lerDiasTreinados(
        pessoaId,
        minutosBloco,
        semanas[0].diasDaMeta[0],
        semanas[semanas.length - 1].diasDaMeta[6],
      )
      if (minha === leitura.current) setLido({ mes, dias })
    } catch {
      if (minha === leitura.current) setFalhou(true)
    }
  }, [mes, pessoaId, minutosBloco])

  useEffect(() => {
    void ler()
    // Uma resposta que chegue depois de trocar de mês ou de tela não vale mais.
    return () => void leitura.current++
  }, [ler, treinos])

  // Os dias de outro mês não servem; os do mesmo mês ficam na tela enquanto relê.
  return { treinados: lido?.mes === mes ? lido.dias : null, falhou, tentarDeNovo: ler }
}
