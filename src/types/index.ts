export interface Atividade {
  id: string
  nome: string
  /** Falso nas que saíram da escolha e só aparecem em treinos antigos. */
  ativa?: boolean
}

export interface Pessoa {
  id: string
  nome: string
  usuario: string
  foto: string
}

export interface Comentario {
  id: string
  pessoaId: string
  texto: string
}

export type Voto = 'vale' | 'nao-vale'

export interface Contestacao {
  id: string
  pessoaId: string
  motivo: string
  texto: string
  encerraEm: string
  /** Vazio enquanto não houve maioria. Passado o prazo, o treino vale. */
  resultado: 'mantido' | 'anulado' | null
  votos: Record<string, Voto>
}

/** Treino publicado, visível para o grupo. */
export interface Treino {
  id: string
  pessoaId: string
  atividadeId: string
  /** Nome digitado, só na atividade Extra. */
  esporte: string | null
  fim: string
  duracaoMin: number
  pontos: number
  /** Falso quando a pessoa teve um treino melhor no mesmo dia. */
  conta: boolean
  noFeed: boolean
  /** Links assinados; vazios até o Storage responder. */
  fotoInicio?: string
  fotoFim?: string
  reacoes: number
  reagi: boolean
  comentarios: Comentario[]
  contestacao?: Contestacao
}

/** Treino da própria pessoa que ainda não foi publicado. */
export interface TreinoPendente {
  id: string
  atividadeId: string
  esporte: string | null
  /** Início no relógio deste aparelho, em milissegundos. */
  inicioLocal: number
  terminado: boolean
  duracaoMin: number
  pontos: number
  noLimite: boolean
}

export type Periodo = 'semana' | 'mes' | 'ano'

export interface PosicaoRanking {
  pessoaId: string
  posicao: number
  pontos: number
  /** Posições ganhas (positivo) ou perdidas (negativo) hoje. */
  mudanca: number
}

export interface Meta {
  feitos: number
  total: number
  semanasSeguidas: number
}

export interface Campeao {
  pessoaId: string
  pontos: number
}

export interface Limites {
  minutosBloco: number
  minutosMaximo: number
}

export type MomentoFoto = 'inicio' | 'fim'
