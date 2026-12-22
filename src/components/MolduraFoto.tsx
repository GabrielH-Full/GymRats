import { Camera, RefreshCw } from 'lucide-react'
import type { Atividade } from '../types'

interface Props {
  atividade: Atividade
  foto: string | null
  /** Qual foto de exemplo aparece no primeiro toque. */
  primeira: number
  descricao: string
  onFoto: (foto: string) => void
}

export function MolduraFoto({ atividade, foto, primeira, descricao, onFoto }: Props) {
  const { fotos } = atividade

  function tocar() {
    const proxima = foto ? fotos.indexOf(foto) + 1 : primeira
    onFoto(fotos[proxima % fotos.length])
  }

  return (
    <button
      type="button"
      onClick={tocar}
      className="relative mx-auto grid aspect-4/5 max-h-[56dvh] max-w-full place-items-center overflow-hidden rounded-images bg-cloud-card transition active:scale-95"
      style={{ width: 'min(100%, 44.8dvh)' }}
    >
      {foto ? (
        <>
          <img key={foto} src={foto} alt={descricao} className="size-full animate-entrar object-cover" />
          <span className="absolute bottom-16 flex min-h-44 items-center gap-8 rounded-buttons bg-paper-white px-16 text-apoio font-medium">
            <RefreshCw aria-hidden size={20} />
            Trocar foto
          </span>
        </>
      ) : (
        <span className="flex flex-col items-center gap-16 p-24 text-texto font-medium">
          <span className="grid size-80 place-items-center rounded-pills bg-charcoal text-cloud-card">
            <Camera aria-hidden size={32} />
          </span>
          Toque para tirar a foto
        </span>
      )}
    </button>
  )
}
