import { Flag, Heart, Info, MessageCircle, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { duracao, quando, situacaoDaVotacao } from '../lib/formato'
import { motivoSemPontos } from '../lib/treino'
import { useDemo, useNomes } from '../state/DemoContext'
import { useAcao } from '../state/useAcao'
import type { Treino } from '../types'
import { Botao, BotaoLink } from './Botao'
import { Cartao } from './Cartao'
import { FotoPessoa } from './FotoPessoa'
import { FotoTreino } from './FotoTreino'
import { IconeAtividade } from './IconeAtividade'

interface Props {
  treino: Treino
  onComentar: () => void
  onContestar: () => void
  onApagar: () => void
}

const textoVotacao = {
  aberta: 'Em votação',
  vale: 'Contestado, mas valeu',
  anulado: 'O grupo anulou',
}

export function CartaoTreino({ treino, onComentar, onContestar, onApagar }: Props) {
  const { eu, reagir } = useDemo()
  const { pessoaDe, atividadeDe } = useNomes()
  const { rodar } = useAcao()
  const pessoa = pessoaDe(treino.pessoaId)
  const atividade = atividadeDe(treino)
  const meu = pessoa.id === eu.id
  const votacao = treino.contestacao && situacaoDaVotacao(treino.contestacao)
  const motivo = motivoSemPontos(treino)
  const possoVotar = votacao === 'aberta' && !meu && !treino.contestacao?.votos[eu.id]

  return (
    <Cartao id={treino.id} className="flex scroll-mt-16 flex-col gap-16">
      <Link to={`/perfil/${pessoa.id}`} className="flex items-center gap-16 rounded-images transition active:scale-95">
        <FotoPessoa pessoa={pessoa} />
        <span className="min-w-0">
          <span className="block truncate text-texto font-semibold">{pessoa.nome}</span>
          <span className="block text-apoio">{quando(treino.fim)}</span>
        </span>
      </Link>

      <FotoTreino foto={treino.fotoFim} descricao={`Foto do treino de ${pessoa.nome}: ${atividade.nome}`} />

      <div className="flex items-center gap-16">
        <IconeAtividade id={atividade.id} />
        <p className="min-w-0 flex-1 text-texto font-medium wrap-anywhere">
          {atividade.nome}
          <span className="block text-apoio font-regular">{duracao(treino.duracaoMin)}</span>
        </p>
        <p className="shrink-0 text-right">
          <span className="text-card-heading">{treino.pontos}</span> <span className="text-apoio">pts</span>
        </p>
      </div>

      {motivo && (
        <p className="flex items-center gap-8 text-apoio font-medium">
          <Info aria-hidden size={20} className="shrink-0" />
          {motivo}
        </p>
      )}

      {votacao && (
        <BotaoLink to={`/treino/${treino.id}/votacao`} variante="sobre-cartao">
          <Flag aria-hidden size={20} className="fill-coral-signal" />
          {textoVotacao[votacao]}
          {possoVotar && ': dar meu voto'}
        </BotaoLink>
      )}

      <div className="flex flex-wrap gap-8">
        <Botao
          variante="sobre-cartao"
          aria-pressed={treino.reagi}
          aria-label={`Reagir, ${treino.reacoes} reações`}
          onClick={() => rodar(() => reagir(treino.id))}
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
        {!meu && !treino.contestacao && (
          <Botao variante="sobre-cartao" className="ml-auto" onClick={onContestar}>
            <Flag aria-hidden size={20} />
            Contestar
          </Botao>
        )}
        {meu && treino.noFeed && votacao !== 'aberta' && (
          <Botao variante="sobre-cartao" className="ml-auto" onClick={onApagar}>
            <Trash2 aria-hidden size={20} />
            Apagar
          </Botao>
        )}
      </div>
    </Cartao>
  )
}
