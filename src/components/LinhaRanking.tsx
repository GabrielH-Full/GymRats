import { Link } from 'react-router'
import type { Pessoa, PosicaoRanking } from '../types'
import { FotoPessoa } from './FotoPessoa'
import { Mudanca } from './Mudanca'

export function LinhaRanking({ item, pessoa, voce }: { item: PosicaoRanking; pessoa: Pessoa; voce: boolean }) {
  return (
    <Link
      to={`/perfil/${pessoa.id}`}
      className={`flex items-center gap-16 rounded-cards p-16 text-texto transition active:scale-95 ${
        voce ? 'bg-charcoal text-cloud-card' : 'bg-cloud-card'
      }`}
    >
      <span className="w-24 text-center font-semibold">{item.posicao}º</span>
      <FotoPessoa pessoa={pessoa} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{pessoa.nome}</span>
        {voce && <span className="block text-apoio">você</span>}
      </span>
      <Mudanca posicoes={item.mudanca} />
      <span className="shrink-0 text-right">
        <span className="font-semibold">{item.pontos.toLocaleString('pt-BR')}</span>{' '}
        <span className="text-apoio">pts</span>
      </span>
    </Link>
  )
}
