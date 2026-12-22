import type { Pessoa } from '../types'

const tamanhos = { p: 'size-48', m: 'size-64', g: 'size-96' }

/** O nome sempre aparece ao lado, por isso a imagem é decorativa. */
export function FotoPessoa({ pessoa, tamanho = 'p' }: { pessoa: Pessoa; tamanho?: keyof typeof tamanhos }) {
  return <img src={pessoa.foto} alt="" className={`${tamanhos[tamanho]} shrink-0 rounded-pills bg-cloud-card object-cover`} />
}
