import { Flag, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useParams } from 'react-router'
import { BotaoLink } from '../../components/Botao'
import { Cartao } from '../../components/Cartao'
import { FotoPessoa } from '../../components/FotoPessoa'
import { IconeAtividade } from '../../components/IconeAtividade'
import { Vazio } from '../../components/Vazio'
import { Voltar } from '../../components/Voltar'
import { useDemo } from '../../state/DemoContext'
import type { Voto } from '../../types'

const opcoes: { id: Voto; nome: string; Icone: typeof ThumbsUp }[] = [
  { id: 'vale', nome: 'Vale', Icone: ThumbsUp },
  { id: 'nao-vale', nome: 'Não vale', Icone: ThumbsDown },
]

export function Votacao() {
  const { id } = useParams()
  const { eu, treinos, pessoas, atividades, votar } = useDemo()
  const treino = treinos.find((t) => t.id === id)
  const contestacao = treino?.contestacao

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

  const pessoa = pessoas.find((p) => p.id === treino.pessoaId)!
  const autor = pessoas.find((p) => p.id === contestacao.pessoaId)!
  const atividade = atividades.find((a) => a.id === treino.atividadeId)!
  const votos = Object.entries(contestacao.votos)
  const meuVoto = contestacao.votos[eu.id]

  return (
    <main className="flex flex-col gap-24 px-16 pt-16 pb-barra">
      <Voltar padrao="/feed" />
      <h1 className="text-card-heading">Vale ou não vale?</h1>

      <div className="flex items-center gap-16">
        <FotoPessoa pessoa={pessoa} />
        <p className="min-w-0 flex-1 text-texto font-semibold">
          <span className="block truncate">{pessoa.nome}</span>
          <span className="block text-apoio font-regular text-body-gray">
            {atividade.nome}, {treino.duracao}, {treino.pontos} pts
          </span>
        </p>
        <IconeAtividade id={atividade.id} />
      </div>

      <div className="grid grid-cols-2 gap-16">
        <img src={treino.fotoInicio} alt="Foto inicial" className="aspect-4/5 rounded-images object-cover shadow-md" />
        <img src={treino.fotoFim} alt="Foto final" className="aspect-4/5 rounded-images object-cover shadow-md" />
      </div>

      <Cartao className="flex gap-16">
        <Flag aria-hidden className="shrink-0 fill-coral-signal" />
        <p className="min-w-0 text-texto wrap-break-word">
          <span className="block font-semibold">{contestacao.motivo}</span>
          {contestacao.texto && <span className="block">“{contestacao.texto}”</span>}
          <span className="mt-8 block text-apoio">Contestado por {autor.id === eu.id ? 'você' : autor.nome}</span>
        </p>
      </Cartao>

      <div role="group" aria-label="Seu voto" className="grid grid-cols-2 gap-16">
        {opcoes.map(({ id: voto, nome, Icone }) => {
          const escolhido = meuVoto === voto
          return (
            <button
              key={voto}
              type="button"
              aria-pressed={escolhido}
              onClick={() => votar(treino.id, voto)}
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
        {votos.length === 0 && <p className="text-texto">Ninguém votou ainda. Puxa a fila.</p>}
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
                  {quem.map(([p]) => (p === eu.id ? 'você' : pessoas.find((x) => x.id === p)!.nome)).join(', ')}
                </span>
              </p>
            </Cartao>
          )
        })}
      </section>
    </main>
  )
}
