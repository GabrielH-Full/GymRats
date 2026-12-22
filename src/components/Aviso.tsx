import { CircleAlert, CircleCheck } from 'lucide-react'
import { useSessao } from '../state/SessaoContext'

export function Aviso() {
  const { aviso } = useSessao()
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[calc(16px+env(safe-area-inset-top))] z-20 mx-auto flex max-w-app justify-center px-16"
    >
      {aviso && (
        <p
          key={aviso.id}
          className="flex animate-entrar items-center gap-8 rounded-images bg-paper-white p-16 text-apoio font-medium shadow-md-2"
        >
          {aviso.tipo === 'erro' ? (
            <CircleAlert aria-label="Erro:" className="shrink-0 fill-coral-signal" />
          ) : (
            <CircleCheck aria-hidden className="shrink-0 fill-recovery-green" />
          )}
          {aviso.texto}
        </p>
      )}
    </div>
  )
}
