import { ArrowDown, ArrowUp } from 'lucide-react'
import { contar } from '../lib/formato'

/** Seta de quem subiu ou caiu no Ranking hoje. Sem mudança, não mostra nada. */
export function Mudanca({ posicoes }: { posicoes: number }) {
  if (posicoes === 0) return null
  const subiu = posicoes > 0
  const Seta = subiu ? ArrowUp : ArrowDown
  const quantas = Math.abs(posicoes)
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-pills px-8 py-4 text-caption font-semibold text-ink ${
        subiu ? 'bg-recovery-green' : 'bg-coral-signal'
      }`}
    >
      <Seta aria-hidden size={14} strokeWidth={3} />
      <span aria-hidden>{quantas}</span>
      <span className="sr-only">
        {subiu ? 'subiu' : 'caiu'} {contar(quantas, 'posição', 'posições')} hoje
      </span>
    </span>
  )
}
