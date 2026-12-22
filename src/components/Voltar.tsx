import { ChevronLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'

/** Volta no histórico; se a pessoa abriu o link direto, vai para o destino padrão. */
export function Voltar({ padrao }: { padrao: string }) {
  const navigate = useNavigate()
  const { key } = useLocation()
  return (
    <button
      type="button"
      aria-label="Voltar"
      onClick={() => (key === 'default' ? navigate(padrao, { replace: true }) : navigate(-1))}
      className="grid size-44 place-items-center rounded-pills bg-cloud-card transition active:scale-95"
    >
      <ChevronLeft aria-hidden />
    </button>
  )
}
