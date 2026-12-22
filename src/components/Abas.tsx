import type { KeyboardEvent } from 'react'

interface Props<T extends string> {
  nome: string
  opcoes: { id: T; nome: string }[]
  ativa: T
  painelId: string
  onTrocar: (id: T) => void
}

export function Abas<T extends string>({ nome, opcoes, ativa, painelId, onTrocar }: Props<T>) {
  function setas(e: KeyboardEvent<HTMLDivElement>) {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!passo) return
    const atual = opcoes.findIndex((o) => o.id === ativa)
    const proxima = (atual + passo + opcoes.length) % opcoes.length
    onTrocar(opcoes[proxima].id)
    ;(e.currentTarget.children[proxima] as HTMLElement).focus()
  }

  return (
    <div role="tablist" aria-label={nome} onKeyDown={setas} className="grid grid-cols-3 rounded-buttons bg-cloud-card p-4">
      {opcoes.map((opcao) => {
        const selecionada = opcao.id === ativa
        return (
          <button
            key={opcao.id}
            type="button"
            role="tab"
            aria-selected={selecionada}
            aria-controls={painelId}
            tabIndex={selecionada ? 0 : -1}
            onClick={() => onTrocar(opcao.id)}
            className={`min-h-44 rounded-buttons text-apoio transition active:scale-95 ${
              selecionada ? 'bg-charcoal font-semibold text-cloud-card' : 'font-medium'
            }`}
          >
            {opcao.nome}
          </button>
        )
      })}
    </div>
  )
}
