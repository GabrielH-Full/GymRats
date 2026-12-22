import { Dumbbell, Footprints, Goal, Swords, Waves, type LucideIcon } from 'lucide-react'
import type { AtividadeId } from '../types'

const icones: Record<AtividadeId, LucideIcon> = {
  academia: Dumbbell,
  corrida: Footprints,
  taekwondo: Swords,
  natacao: Waves,
  futebol: Goal,
}

export function IconeAtividade({ id }: { id: AtividadeId }) {
  const Icone = icones[id]
  return (
    <span
      className={`grid size-48 shrink-0 place-items-center rounded-pills border-4 bg-paper-white text-ink ${
        id === 'academia' ? 'border-metric-blue' : 'border-coral-signal'
      }`}
    >
      <Icone aria-hidden size={20} />
    </span>
  )
}
