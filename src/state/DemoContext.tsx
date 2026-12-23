import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Carregando, Falha } from '../components/Estados'
import { diaSP } from '../lib/formato'
import { extensao } from '../lib/foto'
import { conferir, mensagemDeErro, supabase } from '../lib/supabase'
import type { Atividade, MomentoFoto, Pessoa, Voto } from '../types'
import {
  assinar,
  contestacaoDe,
  guardarAjuste,
  lerAtividades,
  lerGrupo,
  lerPendente,
  lerPessoas,
  lerPontuacao,
  lerTreino,
  lerTreinos,
  PAGINA,
  paraLimites,
  paraPendente,
  paraTreino,
  pastaDoTreino,
  type LinhaTreino,
  type LinhaTreinoCompleta,
  type Links,
  type Pontuacao,
} from './banco'
import { useSessao } from './SessaoContext'

interface Dados {
  grupo: { id: string; minutos_bloco: number; minutos_maximo: number }
  atividades: Atividade[]
  pessoas: Pessoa[]
  treinos: LinhaTreinoCompleta[]
  temMais: boolean
  pendente: LinhaTreino | null
  pontuacao: Pontuacao
}

const MEIO_DIA = 12 * 60 * 60 * 1000
const maisAntigo = (treinos: LinhaTreinoCompleta[]) =>
  treinos.reduce<string | undefined>((menor, t) => (!menor || t.fim! < menor ? t.fim! : menor), undefined)

let proximoCanal = 0

function useDados(euId: string) {
  const { avisar } = useSessao()
  const [dados, setDados] = useState<Dados | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [semGrupo, setSemGrupo] = useState(false)
  const [links, setLinks] = useState<Links>({})

  const atual = useRef<Dados | null>(null)
  atual.current = dados
  const limite = useRef(PAGINA)
  const leitura = useRef(0)
  const lidoEm = useRef(0)
  const assinadosEm = useRef<Record<string, number>>({})

  const mudar = useCallback((parte: (d: Dados) => Partial<Dados>) => {
    setDados((d) => (d ? { ...d, ...parte(d) } : d))
  }, [])

  const carregar = useCallback(async () => {
    const minha = ++leitura.current
    lidoEm.current = Date.now()
    try {
      const [grupo, atividades, pessoas, treinos, pendente] = await Promise.all([
        lerGrupo(),
        lerAtividades(),
        lerPessoas(),
        lerTreinos(limite.current),
        lerPendente(euId),
      ])
      if (!grupo || !pessoas.some((p) => p.id === euId)) {
        if (minha === leitura.current) setSemGrupo(true)
        return
      }
      const pontuacao = await lerPontuacao(maisAntigo(treinos))
      // Uma leitura mais nova já começou: a resposta dela é que vale.
      if (minha !== leitura.current) return
      setSemGrupo(false)
      setErro(null)
      setDados({
        grupo,
        atividades,
        pessoas,
        treinos,
        temMais: treinos.length === limite.current,
        pendente,
        pontuacao,
      })
    } catch (e) {
      if (minha !== leitura.current) return
      setErro(mensagemDeErro(e))
      if (atual.current) avisar(mensagemDeErro(e), 'erro')
    }
  }, [euId, avisar])

  const recarregarPontos = useCallback(async () => {
    const pontuacao = await lerPontuacao(maisAntigo(atual.current?.treinos ?? []))
    mudar(() => ({ pontuacao }))
    return pontuacao
  }, [mudar])

  const recarregarTreino = useCallback(
    async (id: string) => {
      const linha = await lerTreino(id)
      mudar((d) => {
        const outros = d.treinos.filter((t) => t.id !== id)
        if (!linha) return { treinos: outros }
        const treinos = [...outros, linha].sort((a, b) => b.publicado_em!.localeCompare(a.publicado_em!))
        return { treinos }
      })
    },
    [mudar],
  )

  const recarregarPessoas = useCallback(async () => {
    const pessoas = await lerPessoas()
    mudar(() => ({ pessoas }))
  }, [mudar])

  const recarregarPendente = useCallback(async () => {
    const pendente = await lerPendente(euId)
    mudar(() => ({ pendente }))
  }, [euId, mudar])

  useEffect(() => {
    void carregar()
    // Invalida respostas que cheguem depois de a pessoa sair da conta.
    return () => void leitura.current++
  }, [carregar])

  // Tempo real: junta os avisos que chegam em rajada e relê só o que mudou.
  useEffect(() => {
    const treinos = new Set<string>()
    let pontos = false
    let pessoas = false
    let pendente = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const agendar = () => {
      clearTimeout(timer)
      timer = setTimeout(async () => {
        const tarefas: Promise<unknown>[] = [...treinos].map(recarregarTreino)
        if (pontos) tarefas.push(recarregarPontos())
        if (pessoas) tarefas.push(recarregarPessoas())
        if (pendente) tarefas.push(recarregarPendente())
        treinos.clear()
        pontos = pessoas = pendente = false
        const falhou = (await Promise.allSettled(tarefas)).some((r) => r.status === 'rejected')
        if (falhou) void carregar()
      }, 250)
    }

    const aoMudar = (tabela: string, linha: Record<string, string | null>) => {
      const conhecidos = atual.current?.treinos ?? []
      if (tabela === 'treinos') {
        if (linha.id === atual.current?.pendente?.id || linha.pessoa_id === euId) pendente = true
        if (linha.id && (linha.publicado_em || conhecidos.some((t) => t.id === linha.id))) treinos.add(linha.id)
      } else if (tabela === 'pontos') {
        pontos = true
      } else if (tabela === 'perfis') {
        pessoas = true
      } else {
        // Ao apagar, só chegam as chaves; o treino é achado pelo que já está na tela.
        const id =
          linha.treino_id ??
          conhecidos.find(
            (t) =>
              contestacaoDe(t)?.id === (linha.contestacao_id ?? linha.id) ||
              t.comentarios.some((c) => c.id === linha.id),
          )?.id
        if (id) treinos.add(id)
      }
      agendar()
    }

    let canal = supabase.channel(`grupo-${++proximoCanal}`)
    for (const table of ['treinos', 'pontos', 'reacoes', 'comentarios', 'contestacoes', 'votos', 'perfis']) {
      canal = canal.on('postgres_changes', { event: '*', schema: 'public', table }, (mudanca) =>
        aoMudar(table, mudanca.eventType === 'DELETE' ? mudanca.old : mudanca.new),
      )
    }
    // Ao conectar ou reconectar, busca o que mudou enquanto não havia canal.
    canal.subscribe((status) => {
      if (status === 'SUBSCRIBED') void carregar()
    })
    return () => {
      clearTimeout(timer)
      void supabase.removeChannel(canal)
    }
  }, [euId, carregar, recarregarTreino, recarregarPontos, recarregarPessoas, recarregarPendente])

  // Volta do segundo plano, volta da internet e virada do dia em São Paulo.
  useEffect(() => {
    let dia = diaSP()
    const aoVoltar = () => {
      if (document.visibilityState === 'visible' && Date.now() - lidoEm.current > 5000) void carregar()
    }
    const online = () => void carregar()
    const relogio = setInterval(() => {
      if (diaSP() === dia) return
      dia = diaSP()
      void carregar()
    }, 15000)
    document.addEventListener('visibilitychange', aoVoltar)
    window.addEventListener('online', online)
    return () => {
      clearInterval(relogio)
      document.removeEventListener('visibilitychange', aoVoltar)
      window.removeEventListener('online', online)
    }
  }, [carregar])

  // Links das fotos: assina só os que faltam ou estão perto de vencer.
  const treinos = dados?.treinos
  useEffect(() => {
    if (!treinos) return
    const agora = Date.now()
    const faltam = treinos
      .flatMap((t) => [t.foto_inicio, t.foto_fim])
      .filter((c): c is string => c !== null && agora - (assinadosEm.current[c] ?? 0) > MEIO_DIA)
    if (faltam.length === 0) return
    for (const c of faltam) assinadosEm.current[c] = agora
    assinar(faltam).then(
      (novos) => setLinks((l) => ({ ...l, ...novos })),
      () => {
        for (const c of faltam) delete assinadosEm.current[c]
      },
    )
  }, [treinos])

  const terminar = useCallback(
    async (id: string) => {
      const linha = conferir(await supabase.rpc('terminar_treino', { p_treino: id })) as LinhaTreino
      mudar(() => ({ pendente: linha }))
    },
    [mudar],
  )

  // Em 2 horas o treino termina sozinho, com o app aberto em qualquer tela ou
  // assim que ele for reaberto.
  const pendenteLinha = dados?.pendente
  const maximo = dados?.grupo.minutos_maximo
  useEffect(() => {
    if (!pendenteLinha || pendenteLinha.fim || !maximo) return
    let timer: ReturnType<typeof setTimeout>
    const encerrar = () => {
      terminar(pendenteLinha.id).catch(() => {
        timer = setTimeout(encerrar, 15000)
      })
    }
    const falta = paraPendente(pendenteLinha).inicioLocal + maximo * 60000 - Date.now()
    timer = setTimeout(encerrar, Math.max(0, falta))
    return () => clearTimeout(timer)
  }, [pendenteLinha, maximo, terminar])

  const acoes = useMemo(() => {
    const pastaPendente = () => {
      const p = atual.current?.pendente
      if (!p) throw new Error('Nenhum treino pendente.')
      return pastaDoTreino(p)
    }
    const fotos = supabase.storage.from('fotos')

    return {
      carregarMais: async () => {
        limite.current += PAGINA
        await carregar()
      },

      iniciar: async (atividadeId: string, esporte?: string) => {
        const linha = conferir(
          await supabase.rpc('iniciar_treino', { p_atividade: atividadeId, ...(esporte && { p_esporte: esporte }) }),
        ) as LinhaTreino
        guardarAjuste(linha)
        // Também no espelho: o envio da foto vem logo em seguida.
        if (atual.current) atual.current = { ...atual.current, pendente: linha }
        mudar(() => ({ pendente: linha }))
      },
      terminar,
      enviarFoto: async (momento: MomentoFoto, foto: Blob) => {
        conferir(
          await fotos.upload(`${pastaPendente()}/${momento}.${extensao(foto)}`, foto, {
            contentType: foto.type,
            upsert: true,
          }),
        )
      },
      /** Links das fotos que já chegaram ao Storage, para retomar um treino. */
      fotosDoPendente: async (): Promise<Partial<Record<MomentoFoto, string>>> => {
        const pasta = pastaPendente()
        const nomes = (conferir(await fotos.list(pasta)) ?? []).map((f) => f.name)
        const assinadas = await assinar(nomes.map((n) => `${pasta}/${n}`))
        const achar = (m: MomentoFoto) => {
          const nome = nomes.find((n) => n.startsWith(`${m}.`))
          return nome && assinadas[`${pasta}/${nome}`]
        }
        return { inicio: achar('inicio'), fim: achar('fim') }
      },
      publicar: async (id: string) => {
        const linha = conferir(await supabase.rpc('publicar_treino', { p_treino: id })) as LinhaTreino
        // Já está publicado: se a releitura falhar, o tempo real ou a volta ao app corrigem.
        const [, pontuacao] = await Promise.allSettled([recarregarTreino(id), recarregarPontos()])
        mudar(() => ({ pendente: null }))
        return {
          pontos: linha.pontos_calculados ?? 0,
          conta: pontuacao.status === 'rejected' || pontuacao.value.porTreino[id] !== false,
        }
      },
      descartar: async (id: string) => {
        const pasta = pastaPendente()
        const nomes = (conferir(await fotos.list(pasta)) ?? []).map((f) => `${pasta}/${f.name}`)
        if (nomes.length > 0) conferir(await fotos.remove(nomes))
        conferir(await supabase.rpc('cancelar_treino', { p_treino: id }))
        mudar(() => ({ pendente: null }))
      },

      removerDoFeed: async (id: string) => {
        conferir(await supabase.rpc('remover_do_feed', { p_treino: id }))
        await recarregarTreino(id)
      },
      reagir: async (id: string) => {
        const reagi = atual.current?.treinos.find((t) => t.id === id)?.reacoes.some((r) => r.pessoa_id === euId)
        // Muda na hora; se o banco recusar, a releitura desfaz.
        mudar((d) => ({
          treinos: d.treinos.map((t) =>
            t.id === id
              ? {
                ...t,
                reacoes: reagi ? t.reacoes.filter((r) => r.pessoa_id !== euId) : [...t.reacoes, { pessoa_id: euId }],
              }
              : t,
          ),
        }))
        const { error } = reagi
          ? await supabase.from('reacoes').delete().eq('treino_id', id).eq('pessoa_id', euId)
          : await supabase.from('reacoes').insert({ treino_id: id })
        // 23505: a reação já estava lá, por exemplo de outro aparelho.
        if (error && error.code !== '23505') {
          await recarregarTreino(id).catch(() => { })
          throw error
        }
      },
      comentar: async (id: string, texto: string) => {
        conferir(await supabase.from('comentarios').insert({ treino_id: id, texto }))
        await recarregarTreino(id)
      },
      contestar: async (id: string, motivo: string, texto: string) => {
        const { error } = await supabase.from('contestacoes').insert({ treino_id: id, motivo, texto })
        await recarregarTreino(id).catch(() => { })
        if (error?.code === '23505') throw { code: 'P0001', message: 'Alguém já contestou este treino.' }
        if (error) throw error
      },
      votar: async (treinoId: string, contestacaoId: string, voto: Voto) => {
        const { error } = await supabase
          .from('votos')
          .upsert({ contestacao_id: contestacaoId, voto }, { onConflict: 'contestacao_id,pessoa_id' })
        await recarregarTreino(treinoId).catch(() => { })
        // 42501: a permissão recusou, porque o prazo passou ou já houve maioria.
        if (error?.code === '42501') throw { code: 'P0001', message: 'A votação já terminou.' }
        if (error) throw error
      },
      editarPerfil: async (nome: string, foto: Blob | null) => {
        const mudancas: { nome: string; foto_caminho?: string } = { nome }
        if (foto) {
          mudancas.foto_caminho = `${atual.current!.grupo.id}/${euId}/perfil.${extensao(foto)}`
          conferir(await fotos.upload(mudancas.foto_caminho, foto, { contentType: foto.type, upsert: true }))
        }
        conferir(await supabase.from('perfis').update(mudancas).eq('id', euId))
        await recarregarPessoas()
      },
    }
  }, [euId, carregar, mudar, terminar, recarregarTreino, recarregarPontos, recarregarPessoas])

  const valor = useMemo(() => {
    if (!dados) return null
    const { pontuacao } = dados
    return {
      eu: dados.pessoas.find((p) => p.id === euId)!,
      pessoas: dados.pessoas,
      atividades: dados.atividades,
      treinos: dados.treinos.map((t) => paraTreino(t, euId, pontuacao.porTreino[t.id] ?? true, links)),
      temMais: dados.temMais,
      pendente: dados.pendente && paraPendente(dados.pendente),
      limites: paraLimites(dados.grupo),
      rankings: pontuacao.rankings,
      metas: pontuacao.metas,
      campeoes: pontuacao.campeoes,
      ...acoes,
    }
  }, [dados, links, euId, acoes])

  return { valor, erro, semGrupo, carregar }
}

type Demo = NonNullable<ReturnType<typeof useDados>['valor']>

const DemoContext = createContext<Demo | null>(null)

/** Só mostra as telas depois que os dados chegam, então useDemo nunca vem vazio. */
export function DemoProvider({ euId, children }: { euId: string; children: ReactNode }) {
  const { valor, erro, semGrupo, carregar } = useDados(euId)
  if (semGrupo) return <Falha frase="Esta conta não está em nenhum grupo. Fale com o administrador." />
  if (valor) return <DemoContext value={valor}>{children}</DemoContext>
  if (erro) return <Falha frase={erro} onTentar={carregar} />
  return <Carregando />
}

export function useDemo() {
  const demo = useContext(DemoContext)
  if (!demo) throw new Error('useDemo precisa do DemoProvider')
  return demo
}

/** Pessoa e atividade podem faltar por um instante, se alguém entrou no grupo agora. */
export function useNomes() {
  const { pessoas, atividades } = useDemo()
  return {
    pessoaDe: (id: string): Pessoa =>
      pessoas.find((p) => p.id === id) ?? { id, nome: 'Alguém', usuario: '', foto: '' },
    /** No Extra, o nome é o esporte que a pessoa digitou. */
    atividadeDe: ({ atividadeId: id, esporte }: { atividadeId: string; esporte: string | null }): Atividade => {
      const atividade = atividades.find((a) => a.id === id) ?? { id, nome: id }
      return esporte ? { ...atividade, nome: esporte } : atividade
    },
  }
}
