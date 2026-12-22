import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { BotaoLink } from '../../components/Botao'
import { CartaoTreino } from '../../components/CartaoTreino'
import { Janela } from '../../components/Janela'
import { Vazio } from '../../components/Vazio'
import { useDemo } from '../../state/DemoContext'
import { Comentarios } from './Comentarios'
import { Contestar } from './Contestar'

export function Feed() {
  const demo = useDemo()
  const [busca] = useSearchParams()
  const { state } = useLocation()
  const [janela, setJanela] = useState<{ tipo: 'comentarios' | 'contestar'; treinoId: string } | null>(null)

  // ?vazio mostra o estado vazio, para o grupo conseguir avaliar essa tela.
  const treinos = busca.has('vazio') ? [] : demo.treinos
  const treinoAberto = treinos.find((t) => t.id === janela?.treinoId)
  const fechar = () => setJanela(null)

  const destino: string | undefined = state?.treinoId
  useEffect(() => {
    if (destino) document.getElementById(destino)?.scrollIntoView()
  }, [destino])

  return (
    <main className="flex flex-col gap-32 px-16 pt-48 pb-barra">
      <h1 className="text-card-heading">Feed</h1>

      {treinos.length === 0 && (
        <Vazio frase="Ninguém treinou ainda. O grupo se chama GymRats, não SofáRats.">
          <BotaoLink to="/registrar">Começar treino</BotaoLink>
        </Vazio>
      )}

      {treinos.map((treino) => (
        <CartaoTreino
          key={treino.id}
          treino={treino}
          onComentar={() => setJanela({ tipo: 'comentarios', treinoId: treino.id })}
          onContestar={() => setJanela({ tipo: 'contestar', treinoId: treino.id })}
        />
      ))}

      <Janela aberta={janela?.tipo === 'comentarios'} titulo="Comentários" onFechar={fechar}>
        {treinoAberto && <Comentarios treino={treinoAberto} />}
      </Janela>
      <Janela aberta={janela?.tipo === 'contestar'} titulo="Contestar treino" onFechar={fechar}>
        {treinoAberto && <Contestar treino={treinoAberto} onFechar={fechar} />}
      </Janela>
    </main>
  )
}
