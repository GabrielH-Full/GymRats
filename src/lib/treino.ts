import { situacaoDaVotacao } from './formato'
import type { Treino } from '../types'

/** Por que os pontos do treino não entraram na soma, ou nada se entraram. */
export function motivoSemPontos(treino: Treino) {
  if (treino.contestacao && situacaoDaVotacao(treino.contestacao) === 'anulado') return 'Anulado em votação'
  if (treino.pontos === 0) return 'Curto demais, valeu 0'
  if (!treino.conta) return 'Não contou: só o melhor do dia soma'
  return null
}
