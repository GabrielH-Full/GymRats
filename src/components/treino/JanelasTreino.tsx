import { useDemo } from '../../state/DemoContext'
import { useSessao } from '../../state/SessaoContext'
import { useAcao } from '../../state/useAcao'
import { Botao } from '../Botao'
import { CartaoTreino } from '../CartaoTreino'
import { Janela } from '../Janela'
import { Comentarios } from './Comentarios'
import { Contestar } from './Contestar'

export interface JanelaTreino {
  tipo: 'treino' | 'comentarios' | 'contestar' | 'apagar'
  treinoId: string
}

interface Props {
  janela: JanelaTreino | null
  onMudar: (janela: JanelaTreino | null) => void
}

const titulos = {
  treino: 'Treino',
  comentarios: 'Comentários',
  contestar: 'Contestar treino',
  apagar: 'Apagar do Feed?',
}

/** As janelas de um treino, usadas pelo Feed e pelo Perfil. */
export function JanelasTreino({ janela, onMudar }: Props) {
  const { treinos, removerDoFeed } = useDemo()
  const { avisar } = useSessao()
  const { ocupado, rodar } = useAcao()
  const treino = treinos.find((t) => t.id === janela?.treinoId)
  const fechar = () => onMudar(null)

  async function apagar() {
    if (!treino || !(await rodar(() => removerDoFeed(treino.id)))) return
    fechar()
    avisar('Saiu do Feed. Os pontos ficaram.')
  }

  return (
    <Janela aberta={!!janela && !!treino} titulo={janela ? titulos[janela.tipo] : ''} onFechar={fechar}>
      {treino && janela?.tipo === 'treino' && (
        <CartaoTreino
          treino={treino}
          onComentar={() => onMudar({ tipo: 'comentarios', treinoId: treino.id })}
          onContestar={() => onMudar({ tipo: 'contestar', treinoId: treino.id })}
          onApagar={() => onMudar({ tipo: 'apagar', treinoId: treino.id })}
        />
      )}
      {treino && janela?.tipo === 'comentarios' && <Comentarios treino={treino} />}
      {treino && janela?.tipo === 'contestar' && <Contestar treino={treino} onFechar={fechar} />}
      {treino && janela?.tipo === 'apagar' && (
        <>
          <p className="mb-24 text-texto">
            Os pontos continuam valendo, e o treino fica no seu histórico. O grupo ainda pode contestar por lá.
          </p>
          <div className="flex flex-col gap-8">
            <Botao disabled={ocupado} onClick={apagar}>
              Apagar do Feed
            </Botao>
            <Botao variante="secundario" onClick={fechar}>
              Deixar como está
            </Botao>
          </div>
        </>
      )}
    </Janela>
  )
}
