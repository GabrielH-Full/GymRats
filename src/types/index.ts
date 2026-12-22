export type AtividadeId = 'academia' | 'corrida' | 'taekwondo' | 'natacao' | 'futebol'

export interface Atividade {
  id: AtividadeId
  nome: string
  /** Imagens que fazem o papel da câmera no protótipo. */
  fotos: string[]
}

export interface Pessoa {
  id: string
  nome: string
  usuario: string
  foto: string
  medalhas: string[]
}

export interface Comentario {
  id: string
  pessoaId: string
  texto: string
}

export type Voto = 'vale' | 'nao-vale'

export interface Contestacao {
  pessoaId: string
  motivo: string
  texto: string
  votos: Record<string, Voto>
}

export interface Treino {
  id: string
  pessoaId: string
  atividadeId: AtividadeId
  quando: string
  duracao: string
  pontos: number
  fotoInicio: string
  fotoFim: string
  reacoes: number
  reagi: boolean
  comentarios: Comentario[]
  contestacao?: Contestacao
}

export type Periodo = 'semana' | 'mes' | 'ano'

export interface PosicaoRanking {
  pessoaId: string
  posicao: number
  pontos: number
}

export interface Medalha {
  id: string
  nome: string
  descricao: string
  comoGanhar: string
  cor: 'ouro' | 'lilas'
}

export interface Resumo {
  meta: { feitos: number; total: number }
  semanasSeguidas: number
  desafio: { titulo: string; descricao: string; feitos: number; total: number }
}
