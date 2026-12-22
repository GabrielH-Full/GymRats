import type { ComponentProps } from 'react'

const estilo = 'min-h-44 w-full rounded-images p-16 text-texto font-regular'

type Extra = { rotulo: string; sobre?: 'ceu' | 'branco' }

const fundo = (sobre: Extra['sobre']) => (sobre === 'ceu' ? 'bg-paper-white' : 'bg-cloud-card')

export function Campo({ rotulo, sobre = 'branco', ...props }: ComponentProps<'input'> & Extra) {
  return (
    <label className="flex flex-col gap-8 text-apoio font-medium">
      {rotulo}
      <input className={`${estilo} ${fundo(sobre)}`} {...props} />
    </label>
  )
}

export function CampoLongo({ rotulo, sobre = 'branco', ...props }: ComponentProps<'textarea'> & Extra) {
  return (
    <label className="flex flex-col gap-8 text-apoio font-medium">
      {rotulo}
      <textarea rows={3} className={`${estilo} ${fundo(sobre)} resize-none`} {...props} />
    </label>
  )
}
