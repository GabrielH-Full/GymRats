import { useState, type FormEvent } from 'react'
import { Botao } from '../../components/Botao'
import { CampoLongo } from '../../components/Campo'
import { useDemo } from '../../state/DemoContext'
import type { Treino } from '../../types'

const motivos = ['Só foi tirar foto', 'Foto repetida', 'Isso não é treino', 'Tempo suspeito']

export function Contestar({ treino, onFechar }: { treino: Treino; onFechar: () => void }) {
  const { pessoas, contestar, avisar } = useDemo()
  const [motivo, setMotivo] = useState('')
  const [texto, setTexto] = useState('')
  const pessoa = pessoas.find((p) => p.id === treino.pessoaId)!

  function enviar(e: FormEvent) {
    e.preventDefault()
    contestar(treino.id, motivo, texto.trim())
    avisar('Contestado. Agora o grupo decide.')
    onFechar()
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-24">
      <fieldset className="flex flex-col gap-8">
        <legend className="mb-16 text-texto">Qual foi o migué de {pessoa.nome}?</legend>
        {motivos.map((m) => (
          <label
            key={m}
            className={`flex min-h-44 cursor-pointer items-center gap-16 rounded-images px-16 py-8 text-apoio font-medium transition active:scale-95 ${
              m === motivo ? 'bg-charcoal text-cloud-card' : 'bg-cloud-card'
            }`}
          >
            <input
              type="radio"
              name="motivo"
              checked={m === motivo}
              onChange={() => setMotivo(m)}
              className="size-16 accent-coral-signal"
            />
            {m}
          </label>
        ))}
      </fieldset>
      <CampoLongo
        rotulo="Quer contar mais? (opcional)"
        value={texto}
        maxLength={200}
        onChange={(e) => setTexto(e.target.value)}
      />
      <Botao type="submit" disabled={!motivo}>
        Enviar
      </Botao>
    </form>
  )
}
