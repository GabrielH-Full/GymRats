import logo from '../assets/logo.png'
import { useSessao } from '../state/SessaoContext'
import { Botao } from './Botao'

const tela = 'flex min-h-dvh flex-col items-center justify-center gap-24 px-24 text-center'

export function Carregando() {
  return (
    <main role="status" className={tela}>
      <img src={logo} alt="" className="size-96 rounded-cards animate-entrar" />
      <p className="text-texto">Carregando...</p>
    </main>
  )
}

export function Falha({ frase, onTentar }: { frase: string; onTentar?: () => void }) {
  const { sair } = useSessao()
  return (
    <main className={tela}>
      <img src={logo} alt="" className="size-96 rounded-cards" />
      <p role="alert" className="text-texto">
        {frase}
      </p>
      <div className="flex w-full flex-col gap-8">
        {onTentar && <Botao onClick={onTentar}>Tentar de novo</Botao>}
        <Botao variante="secundario" onClick={sair}>
          Sair da conta
        </Botao>
      </div>
    </main>
  )
}
