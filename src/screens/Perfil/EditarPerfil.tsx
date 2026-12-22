import { Camera } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Botao } from '../../components/Botao'
import { Campo } from '../../components/Campo'
import { FotoPessoa } from '../../components/FotoPessoa'
import { reduzirFoto } from '../../lib/foto'
import { useDemo } from '../../state/DemoContext'
import { useSessao } from '../../state/SessaoContext'
import { useAcao } from '../../state/useAcao'

export function EditarPerfil({ onSalvar }: { onSalvar: () => void }) {
  const { eu, editarPerfil } = useDemo()
  const { avisar } = useSessao()
  const { ocupado, rodar } = useAcao()
  const [nome, setNome] = useState(eu.nome)
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null)
  const campo = useRef<HTMLInputElement>(null)

  async function escolher(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    try {
      const blob = await reduzirFoto(arquivo, 400)
      setFoto({ blob, url: URL.createObjectURL(blob) })
    } catch {
      avisar('Não deu para ler essa foto. Escolha outra.', 'erro')
    }
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (await rodar(() => editarPerfil(nome.trim(), foto?.blob ?? null))) onSalvar()
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-24">
      <div className="flex items-center gap-16">
        <FotoPessoa pessoa={foto ? { ...eu, foto: foto.url } : eu} tamanho="g" />
        <input ref={campo} type="file" accept="image/*" aria-label="Foto" className="hidden" onChange={escolher} />
        <Botao variante="secundario" onClick={() => campo.current?.click()}>
          <Camera aria-hidden size={20} />
          Trocar foto
        </Botao>
      </div>
      <Campo rotulo="Nome" value={nome} maxLength={20} autoComplete="off" onChange={(e) => setNome(e.target.value)} />
      <Botao type="submit" disabled={!nome.trim() || ocupado}>
        {ocupado ? 'Salvando...' : 'Salvar'}
      </Botao>
    </form>
  )
}
