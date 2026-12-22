import { useEffect, useState } from 'react'

const INICIO = 59 * 60 + 50
const dois = (n: number) => String(n).padStart(2, '0')

/** Só dá vida à tela: o resumo mostra sempre 1h. */
export function Cronometro({ rodando }: { rodando: boolean }) {
  const [segundos, setSegundos] = useState(INICIO)

  useEffect(() => {
    if (!rodando) return
    const timer = setInterval(() => setSegundos((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [rodando])

  return (
    <div className="flex flex-col items-center gap-8">
      <p role="timer" className="text-card-heading tabular-nums">
        {dois(Math.floor(segundos / 3600))}:{dois(Math.floor(segundos / 60) % 60)}:{dois(segundos % 60)}
      </p>
      <p className="text-apoio">{rodando ? 'Valendo' : 'Parado'}</p>
    </div>
  )
}
