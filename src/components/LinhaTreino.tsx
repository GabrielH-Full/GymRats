import { useDemo } from '../state/DemoContext'
import type { Treino } from '../types'
import { CartaoLink } from './Cartao'
import { IconeAtividade } from './IconeAtividade'

/** Versão curta do treino. O toque abre o Feed já nele. */
export function LinhaTreino({ treino, mostrarPessoa }: { treino: Treino; mostrarPessoa?: boolean }) {
  const { pessoas, atividades } = useDemo()
  const atividade = atividades.find((a) => a.id === treino.atividadeId)!
  const pessoa = pessoas.find((p) => p.id === treino.pessoaId)!
  return (
    <CartaoLink to="/feed" state={{ treinoId: treino.id }} className="flex items-center gap-16 p-16!">
      <IconeAtividade id={treino.atividadeId} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-texto font-medium">{mostrarPessoa ? pessoa.nome : atividade.nome}</span>
        <span className="block text-apoio">
          {mostrarPessoa && `${atividade.nome}, `}
          {treino.duracao}
        </span>
        <span className="block text-apoio">{treino.contestacao ? 'Em votação' : treino.quando}</span>
      </span>
      <span className="shrink-0 text-texto font-semibold">+{treino.pontos}</span>
    </CartaoLink>
  )
}
