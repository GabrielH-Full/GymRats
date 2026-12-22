import { ChevronLeft, Play, Square, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useBlocker, useLocation, useNavigate } from 'react-router'
import { Botao } from '../../components/Botao'
import { Cartao } from '../../components/Cartao'
import { CartaoAtividade } from '../../components/CartaoAtividade'
import { Cronometro } from '../../components/Cronometro'
import { IconeAtividade } from '../../components/IconeAtividade'
import { Janela } from '../../components/Janela'
import { MolduraFoto } from '../../components/MolduraFoto'
import { useDemo } from '../../state/DemoContext'
import type { AtividadeId } from '../../types'
import { Comemoracao } from './Comemoracao'

const titulos = ['Vai treinar o quê?', 'Foto de antes', 'Tá valendo!', 'Foto de depois', 'Olha o estrago']
const botaoRedondo = 'grid size-44 place-items-center rounded-pills bg-cloud-card transition active:scale-95'

export function Registro() {
  const { atividades, treinoDeExemplo, publicar } = useDemo()
  const navigate = useNavigate()
  const { key } = useLocation()
  const [passo, setPasso] = useState(1)
  const [atividadeId, setAtividadeId] = useState<AtividadeId | null>(null)
  const [fotoInicio, setFotoInicio] = useState<string | null>(null)
  const [fotoFim, setFotoFim] = useState<string | null>(null)
  const [terminando, setTerminando] = useState(false)
  const [publicado, setPublicado] = useState(false)
  const tituloRef = useRef<HTMLHeadingElement>(null)

  const atividade = atividades.find((a) => a.id === atividadeId)
  const saida = useBlocker(atividadeId !== null && !publicado)
  const saindo = saida.state === 'blocked'

  useEffect(() => {
    window.scrollTo(0, 0)
    if (passo > 1) tituloRef.current?.focus()
  }, [passo])

  const irParaFeed = useCallback(() => navigate('/feed', { replace: true }), [navigate])

  function sair() {
    if (key === 'default') navigate('/', { replace: true })
    else navigate(-1)
  }

  function escolher(id: AtividadeId) {
    // As fotos de exemplo são da atividade; trocar a atividade descarta a foto.
    if (id !== atividadeId) setFotoInicio(null)
    setAtividadeId(id)
  }

  function concluir() {
    if (!atividade || !fotoInicio || !fotoFim || publicado) return
    publicar({ atividadeId: atividade.id, fotoInicio, fotoFim, ...treinoDeExemplo })
    setPublicado(true)
  }

  return (
    <main className="flex min-h-dvh flex-col gap-24 px-16 pt-16 pb-24">
      <div className="grid grid-cols-[44px_1fr_44px] items-center">
        {passo === 2 ? (
          <button type="button" aria-label="Voltar à atividade" onClick={() => setPasso(1)} className={botaoRedondo}>
            <ChevronLeft aria-hidden />
          </button>
        ) : (
          <span />
        )}
        <p className="text-center text-apoio text-body-gray">Passo {passo} de 5</p>
        <button type="button" aria-label="Sair do registro" onClick={sair} className={botaoRedondo}>
          <X aria-hidden />
        </button>
      </div>

      <h1 ref={tituloRef} tabIndex={-1} className="text-card-heading">
        {titulos[passo - 1]}
      </h1>

      {passo === 1 && (
        <>
          <div className="flex flex-1 flex-col gap-8">
            {atividades.map((a) => (
              <CartaoAtividade
                key={a.id}
                atividade={a}
                selecionado={a.id === atividadeId}
                onEscolher={() => escolher(a.id)}
              />
            ))}
          </div>
          <Botao disabled={!atividade} onClick={() => setPasso(2)}>
            Continuar
          </Botao>
        </>
      )}

      {passo === 2 && atividade && (
        <>
          <div className="flex flex-1 flex-col justify-center">
            <MolduraFoto
              atividade={atividade}
              foto={fotoInicio}
              primeira={0}
              descricao={`Foto inicial: ${atividade.nome}`}
              onFoto={setFotoInicio}
            />
          </div>
          <Botao disabled={!fotoInicio} onClick={() => setPasso(3)}>
            <Play aria-hidden size={20} />
            Iniciar
          </Botao>
        </>
      )}

      {passo === 3 && atividade && (
        <>
          <div className="flex flex-1 flex-col justify-center">
            <Cartao className="flex flex-col items-center gap-24 py-48!">
              <IconeAtividade id={atividade.id} />
              <p className="text-section-label">{atividade.nome}</p>
              <Cronometro rodando={!terminando && !saindo} />
              <p className="text-center text-texto">Larga o celular e vai treinar.</p>
            </Cartao>
          </div>
          <Botao onClick={() => setTerminando(true)}>
            <Square aria-hidden size={20} />
            Terminar
          </Botao>
        </>
      )}

      {passo === 4 && atividade && (
        <>
          <div className="flex flex-1 flex-col justify-center">
            <MolduraFoto
              atividade={atividade}
              foto={fotoFim}
              primeira={1}
              descricao={`Foto final: ${atividade.nome}`}
              onFoto={setFotoFim}
            />
          </div>
          <Botao disabled={!fotoFim} onClick={() => setPasso(5)}>
            Concluir
          </Botao>
        </>
      )}

      {passo === 5 && atividade && fotoInicio && fotoFim && (
        <>
          <div className="flex flex-1 flex-col gap-24">
            <div className="grid grid-cols-2 gap-16">
              {[
                { nome: 'Antes', foto: fotoInicio },
                { nome: 'Depois', foto: fotoFim },
              ].map(({ nome, foto }) => (
                <figure key={nome} className="flex flex-col gap-8">
                  <img
                    src={foto}
                    alt={`${nome} do treino`}
                    className="aspect-4/5 w-full rounded-images object-cover shadow-md"
                  />
                  <figcaption className="text-center text-apoio text-body-gray">{nome}</figcaption>
                </figure>
              ))}
            </div>
            <Cartao className="flex flex-col gap-16">
              <div className="flex items-center gap-16">
                <IconeAtividade id={atividade.id} />
                <p className="text-texto font-medium">{atividade.nome}</p>
              </div>
              <div className="grid grid-cols-2 gap-16">
                <p className="text-apoio">
                  <span className="block text-card-heading">{treinoDeExemplo.duracao}</span>
                  de duração
                </p>
                <p className="text-apoio">
                  <span className="block text-card-heading">{treinoDeExemplo.pontos}</span>
                  pontos
                </p>
              </div>
            </Cartao>
          </div>
          <Botao onClick={concluir}>Publicar</Botao>
        </>
      )}

      <Janela aberta={terminando} titulo="Já acabou?" onFechar={() => setTerminando(false)}>
        <p className="mb-24 text-texto">Depois de terminar, o cronômetro não volta. Aquela última série conta.</p>
        <div className="flex flex-col gap-8">
          <Botao
            onClick={() => {
              setTerminando(false)
              setPasso(4)
            }}
          >
            Terminar treino
          </Botao>
          <Botao variante="secundario" onClick={() => setTerminando(false)}>
            Continuar treinando
          </Botao>
        </div>
      </Janela>

      <Janela aberta={saindo} titulo="Vai arregar?" onFechar={() => saida.reset?.()}>
        <p className="mb-24 text-texto">Se sair agora, este treino some e não vale nada.</p>
        <div className="flex flex-col gap-8">
          <Botao onClick={() => saida.reset?.()}>Ficar</Botao>
          <Botao variante="secundario" onClick={() => saida.proceed?.()}>
            Sair e perder o treino
          </Botao>
        </div>
      </Janela>

      {publicado && <Comemoracao pontos={treinoDeExemplo.pontos} onFim={irParaFeed} />}
    </main>
  )
}
