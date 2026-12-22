import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import logo from '../../assets/logo.svg'
import { Botao } from '../../components/Botao'
import { Campo } from '../../components/Campo'
import { useDemo } from '../../state/DemoContext'

export function Entrada() {
  const navigate = useNavigate()
  const { avisar } = useDemo()

  function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const dados = new FormData(e.currentTarget)
    if (!dados.get('usuario') || !dados.get('senha')) {
      avisar('Escreve qualquer coisa nos dois campos. Sério, qualquer coisa.', 'erro')
      return
    }
    navigate('/')
  }

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-48 bg-hero-sky px-24 py-48">
      <div className="flex flex-col items-center gap-16 text-center">
        <img src={logo} alt="" className="size-96" />
        <h1 className="text-card-heading">GymRats</h1>
        <p className="text-texto">Treino entre amigos. Migué vai a votação.</p>
      </div>
      <form onSubmit={entrar} noValidate className="flex flex-col gap-16">
        <Campo rotulo="Usuário" sobre="ceu" name="usuario" autoComplete="off" autoCapitalize="none" />
        <Campo rotulo="Senha" sobre="ceu" name="senha" type="password" autoComplete="off" />
        <Botao type="submit" className="mt-8">
          Entrar
        </Botao>
      </form>
    </main>
  )
}
