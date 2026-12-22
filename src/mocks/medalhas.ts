import type { Medalha } from '../types'

export const medalhas: Medalha[] = [
  {
    id: 'primeiro',
    nome: 'Saiu da toca',
    descricao: 'Registrou o primeiro treino. O sofá sentiu a falta.',
    comoGanhar: 'Registre seu primeiro treino.',
    cor: 'ouro',
  },
  {
    id: 'sequencia',
    nome: 'Sem desculpa',
    descricao: 'Bateu a meta por 4 semanas seguidas.',
    comoGanhar: 'Bata a meta por 4 semanas seguidas.',
    cor: 'ouro',
  },
  {
    id: 'podio',
    nome: 'Subiu no queijo',
    descricao: 'Terminou uma semana entre os 3 primeiros.',
    comoGanhar: 'Termine uma semana entre os 3 primeiros.',
    cor: 'ouro',
  },
  {
    id: 'madrugador',
    nome: 'Rato da aurora',
    descricao: 'Treinou 5 vezes antes das 7h. Tá tudo bem em casa?',
    comoGanhar: 'Treine 5 vezes antes das 7h.',
    cor: 'lilas',
  },
  {
    id: 'ecletico',
    nome: 'Faz de tudo',
    descricao: 'Registrou os 5 tipos de atividade.',
    comoGanhar: 'Registre os 5 tipos de atividade pelo menos uma vez.',
    cor: 'lilas',
  },
  {
    id: 'maratona',
    nome: 'Rato de aço',
    descricao: 'Fez 20 treinos no mesmo mês.',
    comoGanhar: 'Faça 20 treinos no mesmo mês.',
    cor: 'lilas',
  },
]
