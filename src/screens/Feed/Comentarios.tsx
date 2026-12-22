import { useState, type FormEvent } from 'react'
import { Botao } from '../../components/Botao'
import { Campo } from '../../components/Campo'
import { FotoPessoa } from '../../components/FotoPessoa'
import { useDemo } from '../../state/DemoContext'
import type { Treino } from '../../types'

export function Comentarios({ treino }: { treino: Treino }) {
  const { pessoas, comentar } = useDemo()
  const [texto, setTexto] = useState('')

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (!texto.trim()) return
    comentar(treino.id, texto.trim())
    setTexto('')
  }

  return (
    <div className="flex flex-col gap-24">
      {treino.comentarios.length === 0 && <p className="text-texto">Ninguém zoou ainda. A honra é sua.</p>}
      <ul aria-live="polite" className="flex flex-col gap-16">
        {treino.comentarios.map((c) => {
          const pessoa = pessoas.find((p) => p.id === c.pessoaId)!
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
        <Botao type="submit" disabled={!texto.trim()}>
          Comentar
        </Botao>
      </form>
    </div>
  )
}
