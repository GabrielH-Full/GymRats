import { Flag, Heart, MessageCircle } from 'lucide-react'
import { Link } from 'react-router'
import { useDemo } from '../state/DemoContext'
import type { Treino } from '../types'
import { Botao, BotaoLink } from './Botao'
import { Cartao } from './Cartao'
import { FotoPessoa } from './FotoPessoa'
import { IconeAtividade } from './IconeAtividade'

interface Props {
  treino: Treino
  onComentar: () => void
  onContestar: () => void
}

export function CartaoTreino({ treino, onComentar, onContestar }: Props) {
  const { eu, pessoas, atividades, reagir } = useDemo()
  const pessoa = pessoas.find((p) => p.id === treino.pessoaId)!
  const atividade = atividades.find((a) => a.id === treino.atividadeId)!

  return (
    <Cartao id={treino.id} className="flex scroll-mt-16 flex-col gap-16">
      <Link to={`/perfil/${pessoa.id}`} className="flex items-center gap-16 rounded-images transition active:scale-95">
        <FotoPessoa pessoa={pessoa} />
        <span className="min-w-0">
          <span className="block truncate text-texto font-semibold">{pessoa.nome}</span>
          <span className="block text-apoio">{treino.quando}</span>
        </span>
      </Link>

      <img
        src={treino.fotoFim}
        alt={`Foto do treino de ${pessoa.nome}: ${atividade.nome}`}
        className="aspect-4/5 w-full rounded-images object-cover shadow-md"
      />

      <div className="flex items-center gap-16">
        <IconeAtividade id={atividade.id} />
        <p className="flex-1 text-texto font-medium">
          {atividade.nome}
          <span className="block text-apoio font-regular">{treino.duracao}</span>
        </p>
        <p className="text-right">
          <span className="text-card-heading">{treino.pontos}</span> <span className="text-apoio">pts</span>
        </p>
      </div>

      {treino.contestacao && (
        <BotaoLink to={`/treino/${treino.id}/votacao`} variante="sobre-cartao">
          <Flag aria-hidden size={20} className="fill-coral-signal" />
          Em votação: dar meu voto
        </BotaoLink>
      )}

      <div className="flex gap-8">
        <Botao
          variante="sobre-cartao"
          aria-pressed={treino.reagi}
          aria-label={`Reagir, ${treino.reacoes} reações`}
          onClick={() => reagir(treino.id)}
        >
          <Heart
            key={String(treino.reagi)}
            aria-hidden
            size={20}
            className={treino.reagi ? 'animate-pulo fill-coral-signal' : ''}
          />
          {treino.reacoes}
        </Botao>
        <Botao
          variante="sobre-cartao"
          aria-label={`Comentar, ${treino.comentarios.length} comentários`}
          onClick={onComentar}
        >
          <MessageCircle aria-hidden size={20} />
          {treino.comentarios.length}
        </Botao>
        {!treino.contestacao && pessoa.id !== eu.id && (
          <Botao variante="sobre-cartao" className="ml-auto" onClick={onContestar}>
            <Flag aria-hidden size={20} />
            Contestar
          </Botao>
        )}
      </div>
    </Cartao>
  )
}
