import { useState, type FormEvent } from 'react'
import { useDemo, useNomes } from '../../state/DemoContext'
import { useSessao } from '../../state/SessaoContext'
import { useAcao } from '../../state/useAcao'
import type { Treino } from '../../types'
import { Botao } from '../Botao'
import { CampoLongo } from '../Campo'

const motivos = ['Só foi tirar foto', 'Foto repetida', 'Isso não é treino', 'Modalidade errada', 'Tempo suspeito']

export function Contestar({ treino, onFechar }: { treino: Treino; onFechar: () => void }) {
  const { contestar } = useDemo()
  const { avisar } = useSessao()
  const { pessoaDe } = useNomes()
  const { ocupado, rodar } = useAcao()
  const [motivo, setMotivo] = useState('')
  const [texto, setTexto] = useState('')
  const pessoa = pessoaDe(treino.pessoaId)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!(await rodar(() => contestar(treino.id, motivo, texto.trim())))) return
    avisar('Contestado. O grupo tem 48 horas para decidir.')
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
      <Botao type="submit" disabled={!motivo || ocupado}>
        Enviar
      </Botao>
    </form>
  )
}
