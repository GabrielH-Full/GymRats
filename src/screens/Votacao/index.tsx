import { Flag, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { BotaoLink } from '../../components/Botao'
import { Cartao } from '../../components/Cartao'
import { FotoPessoa } from '../../components/FotoPessoa'
import { FotoTreino } from '../../components/FotoTreino'
import { IconeAtividade } from '../../components/IconeAtividade'
import { Vazio } from '../../components/Vazio'
import { Voltar } from '../../components/Voltar'
import { contar, duracao, situacaoDaVotacao, tempoRestante } from '../../lib/formato'
import { useDemo, useNomes } from '../../state/DemoContext'
import { useAcao } from '../../state/useAcao'
import type { Voto } from '../../types'

const opcoes: { id: Voto; nome: string; Icone: typeof ThumbsUp }[] = [
  { id: 'vale', nome: 'Vale', Icone: ThumbsUp },
  { id: 'nao-vale', nome: 'Não vale', Icone: ThumbsDown },
]

export function Votacao() {
  const { id } = useParams()
  const { eu, treinos, votar } = useDemo()
  const { pessoaDe, atividadeDe } = useNomes()
  const { ocupado, rodar } = useAcao()
  const [, redesenhar] = useState(0)
  const treino = treinos.find((t) => t.id === id)
  const contestacao = treino?.contestacao

  // O prazo anda mesmo sem nenhum aviso do banco.
  useEffect(() => {
    const timer = setInterval(() => redesenhar((n) => n + 1), 15000)
    return () => clearInterval(timer)
  }, [])

  if (!treino || !contestacao) {
    return (
      <main className="flex flex-col gap-24 px-16 pt-16 pb-barra">
        <Voltar padrao="/feed" />
        <h1 className="text-card-heading">Votação</h1>
        <Vazio frase="Nada em votação aqui. Milagre: todo mundo treinou de verdade.">
          <BotaoLink to="/feed">Ver o Feed</BotaoLink>
        </Vazio>
      </main>
    )
  }

  const pessoa = pessoaDe(treino.pessoaId)
  const autor = pessoaDe(contestacao.pessoaId)
  const atividade = atividadeDe(treino.atividadeId)
  const votos = Object.entries(contestacao.votos)
  const meuVoto = contestacao.votos[eu.id]
  const situacao = situacaoDaVotacao(contestacao)
  const souDono = treino.pessoaId === eu.id

  return (
    <main className="flex flex-col gap-24 px-16 pt-16 pb-barra">
      <Voltar padrao="/feed" />
      <h1 className="text-card-heading">
        {{ aberta: 'Vale ou não vale?', vale: 'Valeu!', anulado: 'Não valeu.' }[situacao]}
      </h1>
      <p className="text-texto">
        {
          {
            aberta: `Termina em ${tempoRestante(contestacao.encerraEm)}. Sem maioria até lá, o treino vale.`,
            vale:
              contestacao.resultado === 'mantido'
                ? 'O grupo decidiu que o treino vale.'
                : 'O prazo acabou sem maioria, então o treino vale.',
            anulado: 'O grupo anulou o treino, e ele perdeu os pontos.',
          }[situacao]
        }
      </p>

      <div className="flex items-center gap-16">
        <FotoPessoa pessoa={pessoa} />
        <p className="min-w-0 flex-1 text-texto font-semibold">
          <span className="block truncate">{pessoa.nome}</span>
          <span className="block text-apoio font-regular text-body-gray">
            {atividade.nome}, {duracao(treino.duracaoMin)}, {contar(treino.pontos, 'ponto', 'pontos')}
          </span>
        </p>
        <IconeAtividade id={atividade.id} />
      </div>

      <div className="grid grid-cols-2 gap-16">
        <FotoTreino foto={treino.fotoInicio} descricao="Foto inicial" />
        <FotoTreino foto={treino.fotoFim} descricao="Foto final" />
      </div>

      <Cartao className="flex gap-16">
        <Flag aria-hidden className="shrink-0 fill-coral-signal" />
        <p className="min-w-0 text-texto wrap-break-word">
          <span className="block font-semibold">{contestacao.motivo}</span>
          {contestacao.texto && <span className="block">“{contestacao.texto}”</span>}
          <span className="mt-8 block text-apoio">Contestado por {autor.id === eu.id ? 'você' : autor.nome}</span>
        </p>
      </Cartao>

      {situacao === 'aberta' && souDono && <p className="text-texto">O treino é seu, então você só assiste.</p>}
      <div
        role="group"
        aria-label="Seu voto"
        className={situacao === 'aberta' && !souDono ? 'grid grid-cols-2 gap-16' : 'hidden'}
      >
        {opcoes.map(({ id: voto, nome, Icone }) => {
          const escolhido = meuVoto === voto
          return (
            <button
              key={voto}
              type="button"
              aria-pressed={escolhido}
              disabled={ocupado}
              onClick={() => rodar(() => votar(treino.id, contestacao.id, voto))}
              className={`flex flex-col items-center gap-8 rounded-cards p-16 text-texto font-medium transition active:scale-95 ${
                escolhido ? 'bg-charcoal text-cloud-card' : 'bg-cloud-card'
              }`}
            >
              <Icone aria-hidden size={32} />
              {nome}
              <span className="text-apoio font-regular">{escolhido ? 'Seu voto' : 'Votar'}</span>
            </button>
          )
        })}
      </div>

      <section className="mt-24 flex flex-col gap-16">
        <h2 className="text-section-label">Votos</h2>
        {votos.length === 0 && <p className="text-texto">{situacao === 'aberta' ? 'Ninguém votou ainda. Puxa a fila.' : 'Ninguém votou.'}</p>}
        {opcoes.map(({ id: voto, nome, Icone }) => {
          const quem = votos.filter(([, v]) => v === voto)
          if (quem.length === 0) return null
          return (
            <Cartao key={voto} className="flex items-center gap-16 p-16!">
              <Icone aria-hidden className="shrink-0" />
              <p className="min-w-0 text-texto wrap-break-word">
                <span className="block font-semibold">
                  {nome}: {quem.length}
                </span>
                <span className="text-apoio">
                  {quem.map(([p]) => (p === eu.id ? 'você' : pessoaDe(p).nome)).join(', ')}
                </span>
              </p>
            </Cartao>
          )
        })}
      </section>
    </main>
  )
}
