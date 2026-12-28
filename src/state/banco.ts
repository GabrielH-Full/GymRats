import bia from '../assets/avatares/bia.svg'
import caio from '../assets/avatares/caio.svg'
import coroa from '../assets/avatares/coroa.svg'
import duda from '../assets/avatares/duda.svg'
import faixa from '../assets/avatares/faixa.svg'
import gabriel from '../assets/avatares/gabriel.svg'
import leo from '../assets/avatares/leo.svg'
import nina from '../assets/avatares/nina.svg'
import oculos from '../assets/avatares/oculos.svg'
import { comMudanca } from '../lib/disputa'
import { diaSP, semanaPassada } from '../lib/formato'
import { conferir, supabase } from '../lib/supabase'
import type {
  Atividade,
  Campeao,
  Limites,
  Meta,
  Periodo,
  Pessoa,
  PosicaoRanking,
  Treino,
  TreinoPendente,
  Voto,
} from '../types'

/** Leitura do banco e tradução das linhas para os tipos das telas. */

export interface LinhaTreino {
  id: string
  grupo_id: string
  pessoa_id: string
  atividade_id: string
  esporte: string | null
  inicio: string
  fim: string | null
  duracao_min: number | null
  pontos_calculados: number | null
  encerrado_no_limite: boolean
  publicado_em: string | null
  removido_do_feed_em: string | null
  foto_inicio: string | null
  foto_fim: string | null
}

interface LinhaContestacao {
  id: string
  pessoa_id: string
  motivo: string
  texto: string
  encerra_em: string
  resultado: 'mantido' | 'anulado' | null
  votos: { pessoa_id: string; voto: Voto }[]
}

export interface LinhaTreinoCompleta extends LinhaTreino {
  reacoes: { pessoa_id: string }[]
  comentarios: { id: string; pessoa_id: string; texto: string; criado_em: string }[]
  // A API devolve um objeto quando há no máximo uma contestação por treino.
  contestacoes: LinhaContestacao | LinhaContestacao[] | null
}

const COLUNAS =
  '*, reacoes(pessoa_id), comentarios(id, pessoa_id, texto, criado_em), contestacoes(*, votos(pessoa_id, voto))'

/** Quantos treinos do grupo são lidos por vez. */
export const PAGINA = 200
const VALIDADE_LINKS = 24 * 60 * 60

export async function lerTreinos(limite: number) {
  return conferir(
    await supabase
      .from('treinos')
      .select(COLUNAS)
      .not('publicado_em', 'is', null)
      .order('publicado_em', { ascending: false })
      .limit(limite),
  ) as unknown as LinhaTreinoCompleta[]
}

export async function lerTreino(id: string) {
  return conferir(
    await supabase.from('treinos').select(COLUNAS).eq('id', id).not('publicado_em', 'is', null).maybeSingle(),
  ) as unknown as LinhaTreinoCompleta | null
}

/** Dias (em São Paulo) que valem para a meta: treino publicado, de ao menos um bloco e não anulado. */
export async function lerDiasTreinados(pessoaId: string, minutosBloco: number, de: string, ate: string) {
  const linhas = conferir(
    await supabase
      .from('treinos')
      .select('fim, contestacoes(resultado)')
      .eq('pessoa_id', pessoaId)
      .not('publicado_em', 'is', null)
      .gte('duracao_min', minutosBloco)
      .gte('fim', `${de}T00:00:00-03:00`)
      .lte('fim', `${ate}T23:59:59.999-03:00`),
  ) as unknown as { fim: string; contestacoes: { resultado: string | null } | { resultado: string | null }[] | null }[]
  return new Set(
    linhas
      .filter(({ contestacoes: c }) => (Array.isArray(c) ? c[0] : c)?.resultado !== 'anulado')
      .map((l) => diaSP(l.fim)),
  )
}

export async function lerPendente(euId: string) {
  return conferir(
    await supabase.from('treinos').select('*').eq('pessoa_id', euId).is('publicado_em', null).maybeSingle(),
  ) as LinhaTreino | null
}

export async function lerGrupo() {
  return conferir(
    await supabase.from('grupos').select('id, minutos_bloco, minutos_maximo').limit(1).maybeSingle(),
  ) as { id: string; minutos_bloco: number; minutos_maximo: number } | null
}

export async function lerAtividades() {
  return conferir(await supabase.from('atividades').select('*').order('ordem')) as Atividade[]
}

const ratos = [gabriel, bia, caio, coroa, duda, faixa, leo, nina, oculos]

/** Quem não tem foto ganha um rato, sempre o mesmo. */
const ratoDe = (id: string) => ratos[[...id].reduce((soma, letra) => soma + letra.charCodeAt(0), 0) % ratos.length]

export async function lerPessoas(): Promise<Pessoa[]> {
  const linhas = conferir(await supabase.from('perfis').select('id, usuario, nome, foto_caminho')) as {
    id: string
    usuario: string
    nome: string
    foto_caminho: string | null
  }[]
  // A foto nova usa o mesmo caminho, então o link é refeito a cada leitura.
  // Se o Storage falhar, os ratos seguram as pontas.
  const links = await assinar(linhas.flatMap((l) => l.foto_caminho ?? [])).catch((): Links => ({}))
  return linhas.map(({ foto_caminho, ...pessoa }) => ({
    ...pessoa,
    foto: (foto_caminho && links[foto_caminho]) || ratoDe(pessoa.id),
  }))
}

export interface Pontuacao {
  rankings: Record<Periodo, PosicaoRanking[]>
  porTreino: Record<string, boolean>
  metas: Record<string, Meta>
  campeoes: Campeao[]
}

/** desde: fim do treino mais antigo na tela. */
export async function lerPontuacao(desde: string | undefined): Promise<Pontuacao> {
  const ranking = async (p_periodo: Periodo) =>
    (
      conferir(await supabase.rpc('ranking', { p_periodo })) as { pessoa_id: string; posicao: number; pontos: number }[]
    ).map((l) => ({ pessoaId: l.pessoa_id, posicao: l.posicao, pontos: l.pontos }))

  /** O que cada pessoa somou hoje: sem isso, sobra o Ranking de ontem. */
  const lerPontosHoje = async () => {
    const linhas = conferir(
      await supabase.from('pontos_por_treino').select('pessoa_id, pontos').eq('dia', diaSP()).eq('conta', true),
    ) as { pessoa_id: string; pontos: number }[]
    return Object.fromEntries(linhas.map((l) => [l.pessoa_id, l.pontos]))
  }

  const lerPorTreino = async () => {
    if (!desde) return {}
    const linhas = conferir(
      await supabase
        .from('pontos_por_treino')
        .select('treino_id, conta')
        .gte('referente_a', desde)
        .order('referente_a', { ascending: false }),
    ) as { treino_id: string; conta: boolean }[]
    return Object.fromEntries(linhas.map((l) => [l.treino_id, l.conta]))
  }

  const [semana, mes, ano, hoje, porTreino, metas, campeoes] = await Promise.all([
    ranking('semana'),
    ranking('mes'),
    ranking('ano'),
    lerPontosHoje(),
    lerPorTreino(),
    supabase.from('meta_semana').select('pessoa_id, dias_feitos, meta_dias, semanas_seguidas'),
    supabase.from('campeoes_semana').select('pessoa_id, pontos').eq('semana', semanaPassada()),
  ])
  return {
    rankings: { semana: comMudanca(semana, hoje), mes: comMudanca(mes, hoje), ano: comMudanca(ano, hoje) },
    porTreino,
    metas: Object.fromEntries(
      (conferir(metas) ?? []).map((l) => [
        l.pessoa_id,
        { feitos: l.dias_feitos, total: l.meta_dias, semanasSeguidas: l.semanas_seguidas },
      ]),
    ),
    campeoes: (conferir(campeoes) ?? []).map((l) => ({ pessoaId: l.pessoa_id, pontos: l.pontos })),
  }
}

/** Códigos das medalhas que a pessoa já conquistou. */
export async function lerMedalhas(pessoaId: string) {
  const linhas = conferir(await supabase.from('medalhas').select('medalha').eq('pessoa_id', pessoaId)) ?? []
  return new Set(linhas.map((l) => l.medalha as string))
}

export type Links = Record<string, string>

export async function assinar(caminhos: string[]): Promise<Links> {
  if (caminhos.length === 0) return {}
  const itens = conferir(await supabase.storage.from('fotos').createSignedUrls(caminhos, VALIDADE_LINKS)) ?? []
  return Object.fromEntries(itens.flatMap((i) => (i.path && i.signedUrl ? [[i.path, i.signedUrl]] : [])))
}

export const pastaDoTreino = (t: Pick<LinhaTreino, 'grupo_id' | 'pessoa_id' | 'id'>) =>
  `${t.grupo_id}/${t.pessoa_id}/${t.id}`

export const contestacaoDe = (linha: LinhaTreinoCompleta) =>
  Array.isArray(linha.contestacoes) ? linha.contestacoes[0] : linha.contestacoes

export function paraTreino(linha: LinhaTreinoCompleta, euId: string, conta: boolean, links: Links): Treino {
  const c = contestacaoDe(linha)
  const anulado = c?.resultado === 'anulado'
  return {
    id: linha.id,
    pessoaId: linha.pessoa_id,
    atividadeId: linha.atividade_id,
    esporte: linha.esporte,
    fim: linha.fim!,
    duracaoMin: linha.duracao_min ?? 0,
    pontos: anulado ? 0 : (linha.pontos_calculados ?? 0),
    conta,
    noFeed: linha.removido_do_feed_em === null,
    fotoInicio: linha.foto_inicio ? links[linha.foto_inicio] : undefined,
    fotoFim: linha.foto_fim ? links[linha.foto_fim] : undefined,
    reacoes: linha.reacoes.length,
    reagi: linha.reacoes.some((r) => r.pessoa_id === euId),
    comentarios: [...linha.comentarios]
      .sort((a, b) => a.criado_em.localeCompare(b.criado_em))
      .map((k) => ({ id: k.id, pessoaId: k.pessoa_id, texto: k.texto })),
    contestacao: c
      ? {
          id: c.id,
          pessoaId: c.pessoa_id,
          motivo: c.motivo,
          texto: c.texto,
          encerraEm: c.encerra_em,
          resultado: c.resultado,
          votos: Object.fromEntries(c.votos.map((v) => [v.pessoa_id, v.voto])),
        }
      : undefined,
  }
}

// O relógio do celular pode estar adiantado. Sem este ajuste, o app encerraria
// em "2 horas" antes da hora do banco e a pessoa perderia o último bloco.
const CHAVE_AJUSTE = 'gymrats:ajuste-relogio'

export function guardarAjuste(treino: LinhaTreino) {
  localStorage.setItem(CHAVE_AJUSTE, JSON.stringify({ id: treino.id, ms: Date.now() - Date.parse(treino.inicio) }))
}

function lerAjuste(id: string): number {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_AJUSTE) ?? 'null')
    return salvo?.id === id && Number.isFinite(salvo.ms) ? salvo.ms : 0
  } catch {
    return 0
  }
}

export function paraPendente(linha: LinhaTreino): TreinoPendente {
  return {
    id: linha.id,
    atividadeId: linha.atividade_id,
    esporte: linha.esporte,
    inicioLocal: Date.parse(linha.inicio) + lerAjuste(linha.id),
    terminado: linha.fim !== null,
    duracaoMin: linha.duracao_min ?? 0,
    pontos: linha.pontos_calculados ?? 0,
    noLimite: linha.encerrado_no_limite,
  }
}

export const paraLimites = (g: { minutos_bloco: number; minutos_maximo: number }): Limites => ({
  minutosBloco: g.minutos_bloco,
  minutosMaximo: g.minutos_maximo,
})
