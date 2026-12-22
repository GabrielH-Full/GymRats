import { Camera, RefreshCw } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { reduzirFoto } from '../lib/foto'
import { useSessao } from '../state/SessaoContext'

interface Props {
  /** Endereço da foto já tirada. */
  foto?: string
  descricao: string
  onFoto: (foto: Blob) => void
}

export function MolduraFoto({ foto, descricao, onFoto }: Props) {
  const { avisar } = useSessao()
  const campo = useRef<HTMLInputElement>(null)
  const [preparando, setPreparando] = useState(false)

  async function escolher(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    setPreparando(true)
    try {
      onFoto(await reduzirFoto(arquivo))
    } catch {
      avisar('Não deu para ler essa foto. Tire outra.', 'erro')
    } finally {
      setPreparando(false)
    }
  }

  return (
    <>
      <input
        ref={campo}
        type="file"
        accept="image/*"
        capture="environment"
        aria-label={descricao}
        className="hidden"
        onChange={escolher}
      />
      <button
        type="button"
        disabled={preparando}
        onClick={() => campo.current?.click()}
        className="relative mx-auto grid aspect-4/5 max-h-[56dvh] max-w-full place-items-center overflow-hidden rounded-images bg-cloud-card transition active:scale-95"
        style={{ width: 'min(100%, 44.8dvh)' }}
      >
        {foto && !preparando ? (
          <>
            <img key={foto} src={foto} alt={descricao} className="absolute size-full animate-entrar object-cover" />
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
            {preparando ? 'Preparando a foto...' : 'Toque para tirar a foto'}
          </span>
        )}
      </button>
    </>
  )
}
