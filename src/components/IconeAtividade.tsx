import { Dumbbell, Flame, Footprints, Goal, Swords, Waves, type LucideIcon } from 'lucide-react'

const icones: Record<string, LucideIcon> = {
  academia: Dumbbell,
  corrida: Footprints,
  extra: Flame,
  // Fora da escolha, mas ainda aparecem nos treinos antigos.
  taekwondo: Swords,
  natacao: Waves,
  futebol: Goal,
}

export function IconeAtividade({ id }: { id: string }) {
  const Icone = icones[id] ?? Dumbbell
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
