import { Lock } from 'lucide-react'
import type { Medalha as TipoMedalha } from '../lib/medalhas'

interface Props {
  medalha: TipoMedalha
  conquistada: boolean
  virada: boolean
  onVirar: () => void
}

const face = 'absolute inset-0 backface-hidden'

export function Medalha({ medalha, conquistada, virada, onVirar }: Props) {
  const { titulo, criterio, imagem } = medalha
  return (
    <button
      type="button"
      aria-pressed={virada}
      aria-label={`${titulo}. ${criterio}. ${conquistada ? 'Conquistada' : 'Bloqueada'}.`}
      onClick={onVirar}
      className="block h-120 w-full rounded-images perspective-[600px]"
    >
      <span
        aria-hidden
        className={`relative block size-full transition-transform duration-400 transform-3d ${virada ? 'rotate-y-180' : ''}`}
      >
        <span className={`${face} grid place-items-center`}>
          <span className="relative block w-96 max-w-full">
            {/* O cinza fica só na imagem: no elemento que gira, ele achataria o 3D. */}
            <img
              src={imagem}
              alt=""
              width={160}
              height={152}
              loading="lazy"
              className={`h-auto w-full ${conquistada ? '' : 'opacity-50 grayscale'}`}
            />
            {!conquistada && (
              <span className="absolute right-4 bottom-4 grid size-24 place-items-center rounded-pills bg-paper-white shadow-md-2">
                <Lock size={16} />
              </span>
            )}
          </span>
        </span>
        <span
          className={`${face} flex rotate-y-180 flex-col items-center justify-center gap-4 rounded-images p-4 text-center text-caption ${
            conquistada ? 'bg-cloud-card' : 'bg-paper-white text-body-gray shadow-md'
          }`}
        >
          <span className="font-semibold">{titulo}</span>
          <span>{criterio}</span>
        </span>
      </span>
    </button>
  )
}
