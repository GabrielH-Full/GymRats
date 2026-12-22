import { useState, type FormEvent } from 'react'
import { useDemo, useNomes } from '../../state/DemoContext'
import { useAcao } from '../../state/useAcao'
import type { Treino } from '../../types'
import { Botao } from '../Botao'
import { Campo } from '../Campo'
import { FotoPessoa } from '../FotoPessoa'

export function Comentarios({ treino }: { treino: Treino }) {
  const { comentar } = useDemo()
  const { pessoaDe } = useNomes()
  const { ocupado, rodar } = useAcao()
  const [texto, setTexto] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!texto.trim()) return
    if (await rodar(() => comentar(treino.id, texto.trim()))) setTexto('')
  }

  return (
    <div className="flex flex-col gap-24">
      {treino.comentarios.length === 0 && <p className="text-texto">Ninguém zoou ainda. A honra é sua.</p>}
      <ul aria-live="polite" className="flex flex-col gap-16">
        {treino.comentarios.map((c) => {
          const pessoa = pessoaDe(c.pessoaId)
          return (
            <li key={c.id} className="flex animate-entrar gap-16">
              <FotoPessoa pessoa={pessoa} />
              <p className="min-w-0 text-texto wrap-break-word">
                <span className="block text-apoio font-semibold">{pessoa.nome}</span>
                {c.texto}
              </p>
            </li>
          )
        })}
      </ul>
      <form onSubmit={enviar} className="flex flex-col gap-16">
        <Campo
          rotulo="Seu comentário"
          value={texto}
          maxLength={200}
          autoComplete="off"
          onChange={(e) => setTexto(e.target.value)}
        />
        <Botao type="submit" disabled={!texto.trim() || ocupado}>
          Comentar
        </Botao>
      </form>
    </div>
  )
}
