import type { ComponentProps } from 'react'
import { Link } from 'react-router'

const base = 'block rounded-cards bg-cloud-card p-24'

export function Cartao({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={`${base} ${className}`} {...props} />
}

export function CartaoLink({ className = '', ...props }: ComponentProps<typeof Link>) {
  return <Link className={`${base} transition active:scale-95 ${className}`} {...props} />
}
