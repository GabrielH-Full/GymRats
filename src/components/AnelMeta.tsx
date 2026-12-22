import { Check } from 'lucide-react'

const RAIO = 42
const VOLTA = 2 * Math.PI * RAIO

export function AnelMeta({ feitos, total }: { feitos: number; total: number }) {
  const batida = feitos >= total
  return (
    <div className="relative grid size-96 shrink-0 place-items-center" aria-hidden>
      <svg viewBox="0 0 96 96" className="absolute size-full -rotate-90" fill="none" strokeWidth="12">
        <circle cx="48" cy="48" r={RAIO} className="stroke-paper-white" />
        {feitos > 0 && (
          <circle
            cx="48"
            cy="48"
            r={RAIO}
            className="stroke-recovery-green transition-all"
            strokeLinecap="round"
            strokeDasharray={VOLTA}
            strokeDashoffset={VOLTA * (1 - Math.min(feitos / total, 1))}
          />
        )}
      </svg>
      {batida ? <Check size={40} /> : <span className="text-card-heading">{feitos}</span>}
    </div>
  )
}
