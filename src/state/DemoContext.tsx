import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { atividades } from '../mocks/atividades'
import { medalhas } from '../mocks/medalhas'
import { euId, fotosDePerfil, pessoas as pessoasIniciais } from '../mocks/pessoas'
import { rankings, resumo } from '../mocks/ranking'
import { treinos as treinosIniciais } from '../mocks/treinos'
import type { Pessoa, Treino, Voto } from '../types'

export interface AvisoAtual {
  id: number
  tipo: 'sucesso' | 'erro'
  texto: string
}

type NovoTreino = Pick<Treino, 'atividadeId' | 'fotoInicio' | 'fotoFim' | 'duracao' | 'pontos'>

/** Único ponto de leitura dos dados. Na etapa 2, só este arquivo troca de fonte. */
function useDemoState() {
  const [pessoas, setPessoas] = useState(pessoasIniciais)
  const [treinos, setTreinos] = useState(treinosIniciais)
  const [aviso, setAviso] = useState<AvisoAtual | null>(null)

  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(null), 3000)
    return () => clearTimeout(timer)
  }, [aviso])

  const avisar = useCallback((texto: string, tipo: AvisoAtual['tipo'] = 'sucesso') => {
    setAviso((atual) => ({ id: (atual?.id ?? 0) + 1, tipo, texto }))
  }, [])

  const acoes = useMemo(() => {
    const mudarTreino = (id: string, mudar: (treino: Treino) => Treino) =>
      setTreinos((lista) => lista.map((treino) => (treino.id === id ? mudar(treino) : treino)))

    return {
      reagir: (id: string) =>
        mudarTreino(id, (t) => ({ ...t, reagi: !t.reagi, reacoes: t.reacoes + (t.reagi ? -1 : 1) })),
      comentar: (id: string, texto: string) =>
        mudarTreino(id, (t) => ({
          ...t,
          comentarios: [...t.comentarios, { id: crypto.randomUUID?.() ?? String(Date.now()), pessoaId: euId, texto }],
        })),
      contestar: (id: string, motivo: string, texto: string) =>
        mudarTreino(id, (t) => ({ ...t, contestacao: { pessoaId: euId, motivo, texto, votos: {} } })),
      votar: (id: string, voto: Voto) =>
        mudarTreino(id, (t) =>
          t.contestacao
            ? { ...t, contestacao: { ...t.contestacao, votos: { ...t.contestacao.votos, [euId]: voto } } }
            : t,
        ),
      publicar: (novo: NovoTreino) =>
        setTreinos((lista) => [
          {
            ...novo,
            id: `novo-${lista.length + 1}`,
            pessoaId: euId,
            quando: 'Agora mesmo',
            reacoes: 0,
            reagi: false,
            comentarios: [],
          },
          ...lista,
        ]),
      editarPerfil: (dados: Pick<Pessoa, 'nome' | 'foto'>) =>
        setPessoas((lista) => lista.map((p) => (p.id === euId ? { ...p, ...dados } : p))),
    }
  }, [])

  return {
    eu: pessoas.find((p) => p.id === euId)!,
    pessoas,
    treinos,
    atividades,
    medalhas,
    rankings,
    resumo,
    fotosDePerfil,
    /** Valores fixos do resumo: o protótipo não calcula nada. */
    treinoDeExemplo: { duracao: '1h', pontos: 5 },
    aviso,
    avisar,
    ...acoes,
  }
}

const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  return <DemoContext value={useDemoState()}>{children}</DemoContext>
}

export function useDemo() {
  const demo = useContext(DemoContext)
  if (!demo) throw new Error('useDemo precisa do DemoProvider')
  return demo
}
