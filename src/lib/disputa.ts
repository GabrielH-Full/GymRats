import type { PosicaoRanking } from '../types'
import { contar } from './formato'

const nomes = new Intl.ListFormat('pt-BR')

type Linha = Omit<PosicaoRanking, 'mudanca'>

/**
 * Quantas posições cada pessoa ganhou (positivo) ou perdeu (negativo) desde a
 * virada do dia. No primeiro dia do período ninguém tinha ponto, então não há
 * posição anterior para comparar.
 */
export function comMudanca(lista: Linha[], pontosHoje: Record<string, number>): PosicaoRanking[] {
  const antes = lista.map((l) => l.pontos - (pontosHoje[l.pessoaId] ?? 0))
  const haviaDisputa = antes.some((p) => p > 0)
  return lista.map((l, i) => ({
    ...l,
    mudanca: haviaDisputa ? 1 + antes.filter((p) => p > antes[i]).length - l.posicao : 0,
  }))
}

/** "Faltam 4 pontos para passar Bia." Vazio se ninguém pontuou ou se não há com quem disputar. */
export function fraseDaDisputa(lista: PosicaoRanking[], euId: string, nomeDe: (id: string) => string) {
  const eu = lista.find((l) => l.pessoaId === euId)
  const outros = lista.filter((l) => l.pessoaId !== euId)
  if (!eu || outros.length === 0 || lista.every((l) => l.pontos <= 0)) return null

  const com = (pontos: number) => nomes.format(outros.filter((l) => l.pontos === pontos).map((l) => nomeDe(l.pessoaId)))

  // Empate em zero não é disputa: aí o alvo é quem já pontuou.
  if (eu.pontos > 0 && outros.some((l) => l.pontos === eu.pontos)) {
    return `Empate com ${com(eu.pontos)}. Qualquer ponto a mais desempata.`
  }
  const acima = outros.filter((l) => l.pontos > eu.pontos).map((l) => l.pontos)
  if (acima.length > 0) {
    const alvo = Math.min(...acima)
    // Igualar só empata; para passar é preciso um ponto a mais.
    const falta = alvo - eu.pontos + 1
    return `${falta === 1 ? 'Falta' : 'Faltam'} ${contar(falta, 'ponto', 'pontos')} para passar ${com(alvo)}.`
  }
  const segundo = Math.max(...outros.map((l) => l.pontos))
  return `Você lidera, com ${contar(eu.pontos - segundo, 'ponto', 'pontos')} de vantagem sobre ${
    segundo > 0 ? com(segundo) : 'o resto do grupo'
  }.`
}
