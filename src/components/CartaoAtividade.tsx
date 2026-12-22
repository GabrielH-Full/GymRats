import { Check } from 'lucide-react'
import type { Atividade } from '../types'
import { IconeAtividade } from './IconeAtividade'

interface Props {
  atividade: Atividade
  selecionado: boolean
  onEscolher: () => void
}

export function CartaoAtividade({ atividade, selecionado, onEscolher }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selecionado}
      onClick={onEscolher}
      className={`flex w-full items-center gap-16 rounded-cards p-16 text-left text-texto font-medium transition active:scale-95 ${
        selecionado ? 'bg-charcoal text-cloud-card' : 'bg-cloud-card'
      }`}
    >
      <IconeAtividade id={atividade.id} />
      <span className="flex-1">{atividade.nome}</span>
      {selecionado && <Check aria-hidden className="mr-8 animate-entrar" />}
    </button>
  )
}
