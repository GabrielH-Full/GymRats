import type { ReactNode } from 'react'
import { Cartao } from './Cartao'

/** Estado vazio: uma frase e um botão. */
export function Vazio({ frase, children }: { frase: string; children: ReactNode }) {
  return (
    <Cartao className="flex flex-col items-center gap-16 text-center">
      <p className="text-texto">{frase}</p>
      {children}
    </Cartao>
  )
}
