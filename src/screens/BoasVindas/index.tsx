import { Camera, ChevronLeft, Flag, Heart, MessageCircle, Play, Send, Timer } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import bia from '../../assets/avatares/bia.svg'
import caio from '../../assets/avatares/caio.svg'
import logo from '../../assets/logo.png'
import { AnelMeta } from '../../components/AnelMeta'
import { Botao } from '../../components/Botao'
import { Cartao } from '../../components/Cartao'
import { IconeAtividade } from '../../components/IconeAtividade'
import { LinhaRanking } from '../../components/LinhaRanking'
import { duracao } from '../../lib/formato'
import { medalhas } from '../../lib/medalhas'
import { useDemo } from '../../state/DemoContext'
import { useApresentacao } from '../../state/useApresentacao'

// Os mesmos valores da tabela regras do banco (docs/docs002/prd002.md).
const pontosPorBloco = [
  { id: 'academia', nome: 'Academia', pontos: 5 },
  { id: 'corrida', nome: 'Corrida', pontos: 3 },
  { id: 'extra', nome: 'Extra (outro esporte)', pontos: 6 },
]

const passosDoTreino = [
  { Icone: Camera, texto: 'Toque em Registrar, escolha a atividade e tire a foto de antes.' },
  { Icone: Timer, texto: 'Inicie o cronômetro e vá treinar. Pode fechar o app: o tempo continua.' },
  { Icone: Send, texto: 'Termine, tire a foto de depois e publique. Sem publicar, não pontua.' },
]

const acoesDoFeed = [
  { Icone: Heart, texto: 'Reaja aos treinos dos amigos.' },
  { Icone: MessageCircle, texto: 'Comente para incentivar ou provocar.' },
  { Icone: Flag, texto: 'Desconfiou? Conteste. O grupo tem 48 horas para votar se o treino vale.' },
]

const exemplosDeMedalha = ['saiu-do-sofa', 'primeira-meta', 'campeao-da-semana']

function Lista({ itens }: { itens: { Icone: typeof Camera; texto: string }[] }) {
  return (
    <ul className="flex flex-col gap-8">
      {itens.map(({ Icone, texto }) => (
        <li key={texto} className="flex items-center gap-16 rounded-cards bg-cloud-card p-16 text-apoio">
          <span className="grid size-48 shrink-0 place-items-center rounded-pills bg-paper-white">
            <Icone aria-hidden size={20} />
          </span>
          {texto}
        </li>
      ))}
    </ul>
  )
}

export function BoasVindas() {
  const { eu, limites, metas } = useDemo()
  const { concluir } = useApresentacao()
  const navigate = useNavigate()
  // Aberta pelo Perfil, para rever: ao terminar, volta para lá.
  const revendo = useLocation().state?.revendo === true
  const [indice, setIndice] = useState(0)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const metaDias = metas[eu.id]?.total ?? 5

  const telas: { titulo: string; texto: string; conteudo: ReactNode }[] = [
    {
      titulo: `Fala, ${eu.nome}!`,
      texto: 'O GymRats é o desafio de treino do seu grupo: cada treino vale pontos, e os pontos viram ranking.',
      conteudo: (
        <div className="grid place-items-center rounded-cards bg-hero-sky py-48">
          <img src={logo} alt="" className="size-160 rounded-cards" />
        </div>
      ),
    },
    {
      titulo: 'Registre o treino',
      texto: 'O botão Registrar fica no meio da barra de baixo.',
      conteudo: <Lista itens={passosDoTreino} />,
    },
    {
      titulo: 'Tempo vira ponto',
      texto: `Só contam blocos completos de ${limites.minutosBloco} minutos, até ${duracao(limites.minutosMaximo)} por treino. No dia, vale o seu melhor treino.`,
      conteudo: (
        <Cartao className="flex flex-col gap-16">
          <p className="text-apoio font-medium">A cada {limites.minutosBloco} minutos</p>
          <ul className="flex flex-col gap-16">
            {pontosPorBloco.map(({ id, nome, pontos }) => (
              <li key={id} className="flex items-center gap-16">
                <IconeAtividade id={id} />
                <span className="min-w-0 flex-1 text-texto font-medium">{nome}</span>
                <span className="shrink-0 text-apoio">
                  <span className="text-section-label">{pontos}</span> pts
                </span>
              </li>
            ))}
          </ul>
        </Cartao>
      ),
    },
    {
      titulo: 'Dispute o ranking',
      texto: 'Tem ranking da semana, do mês e do ano. As setas mostram quem subiu e quem caiu hoje, e o app diz quanto falta para passar quem está na frente.',
      conteudo: (
        <div className="flex flex-col gap-8">
          <p className="text-apoio text-body-gray">Exemplo</p>
          {/* Linhas de verdade, só para olhar: não levam a nenhum perfil. */}
          <div inert className="flex flex-col gap-8">
            <LinhaRanking
              item={{ pessoaId: 'bia', posicao: 1, pontos: 23, mudanca: 0 }}
              pessoa={{ id: 'bia', nome: 'Bia', usuario: 'bia', foto: bia }}
              voce={false}
            />
            <LinhaRanking item={{ pessoaId: eu.id, posicao: 2, pontos: 20, mudanca: 1 }} pessoa={eu} voce />
            <LinhaRanking
              item={{ pessoaId: 'caio', posicao: 3, pontos: 15, mudanca: -1 }}
              pessoa={{ id: 'caio', nome: 'Caio', usuario: 'caio', foto: caio }}
              voce={false}
            />
          </div>
        </div>
      ),
    },
    {
      titulo: 'Mantenha o ritmo',
      texto: `A meta é treinar ${metaDias} ${metaDias === 1 ? 'dia' : 'dias'} por semana, de segunda a domingo. Semanas seguidas formam sua sequência, e a Agenda do Início mostra cada dia treinado.`,
      conteudo: (
        <Cartao className="flex flex-col gap-24">
          <div className="flex items-center gap-16">
            <AnelMeta feitos={Math.max(1, metaDias - 1)} total={metaDias} />
            <p className="text-texto font-medium">O anel enche a cada dia de treino.</p>
          </div>
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-3 gap-8">
              {medalhas
                .filter((m) => exemplosDeMedalha.includes(m.id))
                .map((m) => (
                  <img key={m.id} src={m.imagem} alt={`Medalha ${m.titulo}`} className="w-full" />
                ))}
            </div>
            <p className="text-apoio">São {medalhas.length} medalhas para conquistar. Elas ficam no seu Perfil.</p>
          </div>
        </Cartao>
      ),
    },
    {
      titulo: 'O grupo está de olho',
      texto: 'Todo treino publicado aparece no Feed, com foto.',
      conteudo: <Lista itens={acoesDoFeed} />,
    },
  ]

  const tela = telas[indice]
  const ultima = indice === telas.length - 1

  function irPara(novo: number) {
    setIndice(novo)
    window.scrollTo(0, 0)
  }

  // Leva o leitor de tela ao título novo.
  useEffect(() => {
    tituloRef.current?.focus({ preventScroll: true })
  }, [indice])

  function sair(destino: string) {
    concluir()
    if (revendo) navigate(-1)
    else navigate(destino, { replace: true })
  }

  return (
    <main className="flex min-h-dvh flex-col gap-24 px-16 pt-16 pb-24">
      <div className="grid grid-cols-[64px_1fr_64px] items-center">
        {indice > 0 ? (
          <button
            type="button"
            aria-label="Voltar"
            onClick={() => irPara(indice - 1)}
            className="grid size-44 place-items-center rounded-pills bg-cloud-card transition active:scale-95"
          >
            <ChevronLeft aria-hidden />
          </button>
        ) : (
          <span />
        )}
        <div className="flex justify-center gap-8">
          <span className="sr-only">
            Tela {indice + 1} de {telas.length}
          </span>
          {telas.map((t, i) => (
            <span
              key={t.titulo}
              aria-hidden
              className={`h-8 rounded-pills transition-all ${i === indice ? 'w-24 bg-charcoal' : 'w-8 bg-mist'}`}
            />
          ))}
        </div>
        {ultima ? (
          <span />
        ) : (
          <button type="button" onClick={() => sair('/')} className="min-h-44 text-apoio font-medium">
            {revendo ? 'Fechar' : 'Pular'}
          </button>
        )}
      </div>

      <div key={indice} className="flex flex-1 animate-entrar flex-col gap-24">
        <div className="flex flex-col gap-16">
          <h1 ref={tituloRef} tabIndex={-1} className="text-card-heading wrap-break-word">
            {tela.titulo}
          </h1>
          <p className="text-texto">{tela.texto}</p>
        </div>
        <div className="flex flex-1 flex-col justify-center">{tela.conteudo}</div>
      </div>

      <div className="flex flex-col gap-8">
        {!ultima && <Botao onClick={() => irPara(indice + 1)}>{indice === 0 ? 'Ver como funciona' : 'Continuar'}</Botao>}
        {ultima && revendo && <Botao onClick={() => sair('/')}>Entendi</Botao>}
        {ultima && !revendo && (
          <>
            <Botao onClick={() => sair('/registrar')}>
              <Play aria-hidden size={20} />
              Começar o primeiro treino
            </Botao>
            <Botao variante="secundario" onClick={() => sair('/')}>
              Ir para o Início
            </Botao>
          </>
        )}
      </div>
    </main>
  )
}
