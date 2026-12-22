import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Botao } from '../../components/Botao'
import { Campo } from '../../components/Campo'
import { useDemo } from '../../state/DemoContext'

export function EditarPerfil({ onSalvar }: { onSalvar: () => void }) {
  const { eu, fotosDePerfil, editarPerfil } = useDemo()
  const [nome, setNome] = useState(eu.nome)
  const [foto, setFoto] = useState(eu.foto)

  function salvar(e: FormEvent) {
    e.preventDefault()
    editarPerfil({ nome: nome.trim(), foto })
    onSalvar()
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-24">
      <Campo rotulo="Nome" value={nome} maxLength={20} autoComplete="off" onChange={(e) => setNome(e.target.value)} />
      <div role="group" aria-label="Foto" className="flex flex-col gap-8">
        <p className="text-apoio font-medium">Foto</p>
        <div className="flex justify-between">
          {fotosDePerfil.map((opcao) => {
            const escolhida = opcao.foto === foto
            return (
              <button
                key={opcao.nome}
                type="button"
                aria-label={opcao.nome}
                aria-pressed={escolhida}
                onClick={() => setFoto(opcao.foto)}
                className={`relative size-64 rounded-pills transition active:scale-95 ${
                  escolhida ? 'outline-4 outline-charcoal' : ''
                }`}
              >
                <img src={opcao.foto} alt="" className="size-full rounded-pills" />
                {escolhida && (
                  <span className="absolute right-0 bottom-0 grid size-24 place-items-center rounded-pills bg-charcoal text-cloud-card">
                    <Check aria-hidden size={16} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
      <Botao type="submit" disabled={!nome.trim()}>
        Salvar
      </Botao>
    </form>
  )
}
