import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Botao, BotaoLink } from '../../components/Botao'
import { CartaoTreino } from '../../components/CartaoTreino'
import { JanelasTreino, type JanelaTreino } from '../../components/treino/JanelasTreino'
import { Vazio } from '../../components/Vazio'
import { useDemo } from '../../state/DemoContext'
import { useAcao } from '../../state/useAcao'

export function Feed() {
  const demo = useDemo()
  const { state } = useLocation()
  const { ocupado, rodar } = useAcao()
  const [janela, setJanela] = useState<JanelaTreino | null>(null)
  const treinos = demo.treinos.filter((t) => t.noFeed)

  const destino: string | undefined = state?.treinoId
  useEffect(() => {
    if (destino) document.getElementById(destino)?.scrollIntoView()
  }, [destino])

  return (
    <main className="flex flex-col gap-32 px-16 pt-48 pb-barra">
      <h1 className="text-card-heading">Feed</h1>

      {treinos.length === 0 && (
        <Vazio frase="Nenhum treino no Feed. O grupo se chama GymRats, não SofáRats.">
          <BotaoLink to="/registrar">{demo.pendente ? 'Voltar ao treino' : 'Começar treino'}</BotaoLink>
        </Vazio>
      )}

      {treinos.map((treino) => (
        <CartaoTreino
          key={treino.id}
          treino={treino}
          onComentar={() => setJanela({ tipo: 'comentarios', treinoId: treino.id })}
          onContestar={() => setJanela({ tipo: 'contestar', treinoId: treino.id })}
          onApagar={() => setJanela({ tipo: 'apagar', treinoId: treino.id })}
        />
      ))}
      {demo.temMais && (
        <Botao variante="secundario" disabled={ocupado} onClick={() => rodar(demo.carregarMais)}>
          {ocupado ? 'Carregando...' : 'Ver mais antigos'}
        </Botao>
      )}

      <JanelasTreino janela={janela} onMudar={setJanela} />
    </main>
  )
}
