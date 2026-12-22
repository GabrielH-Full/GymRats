import { useEffect, useState } from 'react'

const dois = (n: number) => String(n).padStart(2, '0')

/** Conta a partir do início gravado no banco: fechar o app não para o tempo. */
export function useSegundos(inicio: number, maximoMin: number) {
  const ler = () => Math.min(Math.max(0, Math.floor((Date.now() - inicio) / 1000)), maximoMin * 60)
  const [, redesenhar] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => redesenhar((n) => n + 1), 500)
    return () => clearInterval(timer)
  }, [])
  return ler()
}

export function Cronometro({ segundos, parado }: { segundos: number; parado: boolean }) {
  return (
    <div className="flex flex-col items-center gap-8">
      <p role="timer" className="text-card-heading tabular-nums">
        {dois(Math.floor(segundos / 3600))}:{dois(Math.floor(segundos / 60) % 60)}:{dois(segundos % 60)}
      </p>
      <p className="text-apoio">{parado ? 'Parado' : 'Valendo'}</p>
    </div>
  )
}
