import type { ReactNode } from 'react'
import { duracao, quando, situacaoDaVotacao } from '../lib/formato'
import { motivoSemPontos } from '../lib/treino'
import { useNomes } from '../state/DemoContext'
import type { Treino } from '../types'
import { CartaoLink } from './Cartao'
import { IconeAtividade } from './IconeAtividade'

interface Props {
  treino: Treino
  mostrarPessoa?: boolean
  /** Sem esta ação, o toque abre o Feed já no treino. */
  onAbrir?: () => void
}

export function LinhaTreino({ treino, mostrarPessoa, onAbrir }: Props) {
  const { pessoaDe, atividadeDe } = useNomes()
  const atividade = atividadeDe(treino.atividadeId)
  const votando = treino.contestacao && situacaoDaVotacao(treino.contestacao) === 'aberta'
  const nota = votando ? 'Em votação' : motivoSemPontos(treino)

  const conteudo: ReactNode = (
    <>
      <IconeAtividade id={treino.atividadeId} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-texto font-medium">
          {mostrarPessoa ? pessoaDe(treino.pessoaId).nome : atividade.nome}
        </span>
        <span className="block text-apoio">
          {mostrarPessoa && `${atividade.nome}, `}
          {duracao(treino.duracaoMin)}
        </span>
        <span className="block text-apoio">{quando(treino.fim)}</span>
        {nota && <span className="block text-apoio font-medium">{nota}</span>}
        {!treino.noFeed && <span className="block text-apoio">Fora do Feed</span>}
      </span>
      <span className="shrink-0 text-texto font-semibold">
        {treino.conta && treino.pontos > 0 ? `+${treino.pontos}` : '0'}
      </span>
    </>
  )

  return onAbrir ? (
    <button
      type="button"
      onClick={onAbrir}
      className="flex w-full items-center gap-16 rounded-cards bg-cloud-card p-16 text-left transition active:scale-95"
    >
      {conteudo}
    </button>
  ) : (
    <CartaoLink to="/feed" state={{ treinoId: treino.id }} className="flex items-center gap-16 p-16!">
      {conteudo}
    </CartaoLink>
  )
}
