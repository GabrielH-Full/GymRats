import { Trophy } from 'lucide-react'
import { contar, ehSegunda } from '../lib/formato'
import { useDemo, useNomes } from '../state/DemoContext'
import { Cartao } from './Cartao'

const lista = new Intl.ListFormat('pt-BR')

/** Aparece só na segunda-feira. Empate mostra todo mundo. */
export function CampeaoSemana() {
  const { campeoes } = useDemo()
  const { pessoaDe } = useNomes()
  if (!ehSegunda() || campeoes.length === 0) return null
  const nomes = lista.format(campeoes.map((c) => pessoaDe(c.pessoaId).nome))
  return (
    <Cartao className="flex items-center gap-16">
      <Trophy aria-hidden size={40} className="shrink-0 fill-signal-gold" />
      <p className="min-w-0 text-texto wrap-break-word">
        <span className="block font-semibold">
          {nomes} {campeoes.length > 1 ? 'venceram' : 'venceu'} a semana passada
        </span>
        Com {contar(campeoes[0].pontos, 'ponto', 'pontos')}
        {campeoes.length > 1 && ' cada'}. A semana recomeçou do zero.
      </p>
    </Cartao>
  )
}
