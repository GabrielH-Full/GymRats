import type { ComponentProps } from 'react'
import { Link } from 'react-router'

type Variante = 'principal' | 'secundario' | 'sobre-cartao'

const cores: Record<Variante, string> = {
  principal: 'bg-charcoal text-cloud-card',
  secundario: 'bg-cloud-card text-ink',
  'sobre-cartao': 'bg-paper-white text-ink',
}

const base =
  'inline-flex min-h-44 items-center justify-center gap-8 rounded-buttons px-16 py-8 text-apoio font-medium transition active:scale-95'

interface Extra {
  variante?: Variante
}

export function Botao({ variante = 'principal', className = '', ...props }: ComponentProps<'button'> & Extra) {
  return (
    <button
      type="button"
      className={`${base} ${cores[variante]} disabled:opacity-40 disabled:active:scale-100 ${className}`}
      {...props}
    />
  )
}

export function BotaoLink({ variante = 'principal', className = '', ...props }: ComponentProps<typeof Link> & Extra) {
  return <Link className={`${base} ${cores[variante]} ${className}`} {...props} />
}
