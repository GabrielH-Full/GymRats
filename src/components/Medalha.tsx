import { Lock, Medal } from 'lucide-react'
import type { Medalha as TipoMedalha } from '../types'

interface Props {
  medalha: TipoMedalha
  conquistada: boolean
  onAbrir: () => void
}

export function Medalha({ medalha, conquistada, onAbrir }: Props) {
  return (
    <button
      type="button"
      onClick={onAbrir}
      className="flex w-full flex-col items-center gap-8 rounded-cards bg-cloud-card px-8 py-16 text-apoio font-medium transition active:scale-95"
    >
      <span className="grid size-64 place-items-center rounded-pills bg-paper-white">
        {conquistada ? (
          <Medal
            aria-hidden
            size={32}
            className={medalha.cor === 'ouro' ? 'fill-signal-gold' : 'fill-sleep-lilac'}
          />
        ) : (
          <Lock aria-hidden />
        )}
      </span>
      {medalha.nome}
      <span className="text-caption font-regular">{conquistada ? 'Conquistada' : 'Bloqueada'}</span>
    </button>
  )
}
