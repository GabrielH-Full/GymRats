import type { Periodo, PosicaoRanking, Resumo } from '../types'

export const rankings: Record<Periodo, PosicaoRanking[]> = {
  semana: [
    { posicao: 1, pessoaId: 'bia', pontos: 42 },
    { posicao: 2, pessoaId: 'caio', pontos: 34 },
    { posicao: 3, pessoaId: 'gabriel', pontos: 26 },
    { posicao: 4, pessoaId: 'duda', pontos: 20 },
    { posicao: 5, pessoaId: 'leo', pontos: 13 },
    { posicao: 6, pessoaId: 'nina', pontos: 8 },
  ],
  mes: [
    { posicao: 1, pessoaId: 'caio', pontos: 131 },
    { posicao: 2, pessoaId: 'bia', pontos: 124 },
    { posicao: 3, pessoaId: 'duda', pontos: 97 },
    { posicao: 4, pessoaId: 'gabriel', pontos: 92 },
    { posicao: 5, pessoaId: 'nina', pontos: 51 },
    { posicao: 6, pessoaId: 'leo', pontos: 44 },
  ],
  ano: [
    { posicao: 1, pessoaId: 'bia', pontos: 1480 },
    { posicao: 2, pessoaId: 'gabriel', pontos: 1312 },
    { posicao: 3, pessoaId: 'caio', pontos: 1275 },
    { posicao: 4, pessoaId: 'leo', pontos: 903 },
    { posicao: 5, pessoaId: 'duda', pontos: 880 },
    { posicao: 6, pessoaId: 'nina', pontos: 412 },
  ],
}

export const resumo: Resumo = {
  meta: { feitos: 2, total: 3 },
  semanasSeguidas: 6,
  desafio: {
    titulo: 'Dezembro sem migué',
    descricao: '12 treinos até a ceia. Rabanada não conta como peso.',
    feitos: 8,
    total: 12,
  },
}
