import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Props {
  aberta: boolean
  titulo: string
  onFechar: () => void
  children: ReactNode
}

/** O <dialog> nativo já prende o foco, trata o Esc e devolve o foco ao fechar. */
export function Janela({ aberta, titulo, onFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const apertouFora = useRef(false)
  const tituloId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!aberta || !dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [aberta])

  return (
    <dialog
      ref={ref}
      aria-labelledby={tituloId}
      onCancel={(e) => {
        e.preventDefault()
        onFechar()
      }}
      // Só fecha se o toque começou fora: arrastar uma seleção de texto não conta.
      onPointerDown={(e) => {
        apertouFora.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (apertouFora.current && e.target === e.currentTarget) onFechar()
      }}
      className="mx-auto mt-auto mb-16 max-h-[85dvh] w-[calc(100%-32px)] max-w-[448px] overflow-y-auto rounded-cards bg-paper-white text-ink shadow-md-2 backdrop:bg-charcoal/40 open:animate-entrar"
    >
      {aberta && (
        <div className="p-24">
          <div className="mb-16 flex items-start justify-between gap-16">
            <h2 id={tituloId} className="pt-8 text-section-label">
              {titulo}
            </h2>
            <button
              type="button"
              aria-label="Fechar"
              onClick={onFechar}
              className="grid size-44 shrink-0 place-items-center rounded-pills bg-cloud-card transition active:scale-95"
            >
              <X aria-hidden />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
