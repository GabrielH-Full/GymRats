import type { FormEvent } from 'react'
import { Navigate } from 'react-router'
import logo from '../../assets/logo.svg'
import { Botao } from '../../components/Botao'
import { Campo } from '../../components/Campo'
import { Carregando } from '../../components/Estados'
import { useSessao } from '../../state/SessaoContext'
import { useAcao } from '../../state/useAcao'

export function Entrada() {
  const { sessao, avisar, entrar } = useSessao()
  const { ocupado, rodar } = useAcao()

  if (sessao === undefined) return <Carregando />
  if (sessao) return <Navigate to="/" replace />

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const dados = new FormData(e.currentTarget)
    const usuario = String(dados.get('usuario'))
    const senha = String(dados.get('senha'))
    if (!usuario.trim() || !senha) return avisar('Preencha usuário e senha.', 'erro')
    void rodar(() => entrar(usuario, senha))
  }

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-48 bg-hero-sky px-24 py-48">
      <div className="flex flex-col items-center gap-16 text-center">
        <img src={logo} alt="" className="size-96" />
        <h1 className="text-card-heading">GymRats</h1>
        <p className="text-texto">Treino entre amigos. Migué vai a votação.</p>
      </div>
      <form onSubmit={enviar} noValidate className="flex flex-col gap-16">
        <Campo rotulo="Usuário" sobre="ceu" name="usuario" autoComplete="username" autoCapitalize="none" />
        <Campo rotulo="Senha" sobre="ceu" name="senha" type="password" autoComplete="current-password" />
        <Botao type="submit" disabled={ocupado} className="mt-8">
          {ocupado ? 'Entrando...' : 'Entrar'}
        </Botao>
      </form>
    </main>
  )
}
