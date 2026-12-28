import { ChevronLeft, Info, Play, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useBlocker, useLocation, useNavigate } from 'react-router'
import { Botao } from '../../components/Botao'
import { Campo } from '../../components/Campo'
import { Cartao } from '../../components/Cartao'
import { CartaoAtividade } from '../../components/CartaoAtividade'
import { Carregando } from '../../components/Estados'
import { FotoTreino } from '../../components/FotoTreino'
import { IconeAtividade } from '../../components/IconeAtividade'
import { Janela } from '../../components/Janela'
import { MolduraFoto } from '../../components/MolduraFoto'
import { Vazio } from '../../components/Vazio'
import { modalidadeExistente } from '../../lib/esporte'
import { duracao } from '../../lib/formato'
import { mensagemDeErro } from '../../lib/supabase'
import { useDemo, useNomes } from '../../state/DemoContext'
import { useSessao } from '../../state/SessaoContext'
import { useAcao } from '../../state/useAcao'
import type { MomentoFoto } from '../../types'
import { Comemoracao } from './Comemoracao'
import { EmAndamento } from './EmAndamento'

interface Foto {
  url: string
  /** Presente enquanto a foto ainda não chegou ao Storage. */
  porEnviar?: Blob
}

/** Atividade em que a pessoa escreve o nome do esporte. */
const EXTRA = 'extra'

const botaoRedondo = 'grid size-44 place-items-center rounded-pills bg-cloud-card transition active:scale-95'

export function Registro() {
  const { atividades, limites, pendente, iniciar, terminar, enviarFoto, fotosDoPendente, publicar, descartar } =
    useDemo()
  const { atividadeDe } = useNomes()
  const { avisar } = useSessao()
  const { ocupado, rodar } = useAcao()
  const navigate = useNavigate()
  const { key } = useLocation()

  const [atividadeId, setAtividadeId] = useState<string | null>(null)
  const [esporte, setEsporte] = useState('')
  const [escolheu, setEscolheu] = useState(false)
  /** Modalidade que já existe para o esporte digitado no Extra. Abre o aviso. */
  const [repetidaId, setRepetidaId] = useState<string | null>(null)
  const [fotos, setFotos] = useState<Partial<Record<MomentoFoto, Foto>>>({})
  const [verResumo, setVerResumo] = useState(false)
  const [busca, setBusca] = useState<'nao' | 'feita' | 'falhou'>('nao')
  const [descartando, setDescartando] = useState(false)
  const [publicado, setPublicado] = useState<{ pontos: number; conta: boolean } | null>(null)
  /** Quem escolheu ir para o Início já decidiu: não pergunta de novo se quer sair. */
  const saidaLiberada = useRef(false)
  const tituloRef = useRef<HTMLHeadingElement>(null)

  const nomeEsporte = atividadeId === EXTRA ? esporte.trim() : ''
  const atividade = pendente
    ? atividadeDe(pendente)
    : atividadeId
      ? atividadeDe({ atividadeId, esporte: nomeEsporte })
      : undefined
  const repetida = repetidaId ? atividadeDe({ atividadeId: repetidaId, esporte: null }) : undefined
  const podeContinuar = !!atividadeId && (atividadeId !== EXTRA || !!nomeEsporte)
  const passo = !pendente ? (escolheu ? 2 : 1) : !pendente.terminado ? 3 : fotos.inicio && fotos.fim && verResumo ? 5 : 4
  const faltaInicio = passo === 4 && !fotos.inicio
  const semPontos = pendente?.terminado && pendente.pontos === 0

  const saida = useBlocker(
    () => (pendente !== null || atividadeId !== null) && !publicado && !saidaLiberada.current,
  )
  const saindo = saida.state === 'blocked'

  useEffect(() => {
    window.scrollTo(0, 0)
    if (passo > 1) tituloRef.current?.focus()
  }, [passo])

  // Retomada: descobre quais fotos já tinham sido enviadas.
  const pendenteId = pendente?.id
  const temInicio = !!fotos.inicio
  useEffect(() => {
    if (!pendenteId || temInicio || busca !== 'nao') return
    let ativo = true
    fotosDoPendente().then(
      ({ inicio, fim }) => {
        if (!ativo) return
        setFotos((f) => ({ inicio: inicio ? { url: inicio } : f.inicio, fim: fim ? { url: fim } : f.fim }))
        setVerResumo(!!inicio && !!fim)
        setBusca('feita')
      },
      () => ativo && setBusca('falhou'),
    )
    return () => {
      ativo = false
    }
  }, [pendenteId, temInicio, busca, fotosDoPendente])

  const irParaFeed = useCallback(() => navigate('/feed', { replace: true }), [navigate])

  // Treino de 0 ponto não tem comemoração.
  useEffect(() => {
    if (publicado?.pontos !== 0) return
    avisar('Publicado. Dessa vez não valeu ponto.')
    irParaFeed()
  }, [publicado, avisar, irParaFeed])

  function sair() {
    if (key === 'default') navigate('/', { replace: true })
    else navigate(-1)
  }

  function continuar() {
    if (!podeContinuar) return
    const existente = nomeEsporte && modalidadeExistente(nomeEsporte)
    if (existente) setRepetidaId(existente)
    else setEscolheu(true)
  }

  function seguirParaExistente() {
    setAtividadeId(repetidaId)
    setEsporte('')
    setRepetidaId(null)
    setEscolheu(true)
  }

  function irParaInicio() {
    saidaLiberada.current = true
    navigate('/', { replace: true })
  }

  function guardar(momento: MomentoFoto, blob: Blob) {
    setFotos((f) => ({ ...f, [momento]: { url: URL.createObjectURL(blob), porEnviar: blob } }))
  }

  async function enviar(momento: MomentoFoto, blob: Blob) {
    await enviarFoto(momento, blob)
    // Se a pessoa trocou a foto durante o envio, a nova continua na fila.
    setFotos((f) => (f[momento]?.porEnviar === blob ? { ...f, [momento]: { url: f[momento].url } } : f))
  }

  function tentarEnviar(momento: MomentoFoto, blob: Blob) {
    enviar(momento, blob).catch((e) =>
      avisar(`A foto não foi enviada. ${mensagemDeErro(e)} O app tenta de novo ao publicar.`, 'erro'),
    )
  }

  function comecar() {
    const foto = fotos.inicio?.porEnviar
    if (!atividadeId || !foto) return
    void rodar(async () => {
      await iniciar(atividadeId, nomeEsporte)
      tentarEnviar('inicio', foto)
    })
  }

  function concluir() {
    if (!pendente) return
    void rodar(async () => {
      for (const momento of ['inicio', 'fim'] as const) {
        const blob = fotos[momento]?.porEnviar
        if (blob) await enviar(momento, blob)
      }
      setPublicado(await publicar(pendente.id))
    })
  }

  async function jogarFora() {
    if (!pendente || !(await rodar(() => descartar(pendente.id)))) return
    avisar('Treino descartado.')
    saida.proceed?.()
  }

  function fecharSaida() {
    setDescartando(false)
    saida.reset?.()
  }

  if (publicado) {
    return publicado.pontos > 0 ? <Comemoracao {...publicado} onFim={irParaFeed} /> : <Carregando />
  }

  const titulo = faltaInicio
    ? 'Faltou a foto de antes'
    : ['Vai treinar o quê?', 'Foto de antes', 'Tá valendo!', 'Foto de depois', 'Olha o estrago'][passo - 1]
  const buscando = passo === 4 && !temInicio && busca !== 'feita'

  return (
    <main className="flex min-h-dvh flex-col gap-24 px-16 pt-16 pb-24">
      <div className="grid grid-cols-[44px_1fr_44px] items-center">
        {passo === 2 || passo === 5 ? (
          <button
            type="button"
            aria-label={passo === 2 ? 'Voltar à atividade' : 'Voltar à foto'}
            onClick={() => (passo === 2 ? setEscolheu(false) : setVerResumo(false))}
            className={botaoRedondo}
          >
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
        {titulo}
      </h1>

      {passo >= 4 && pendente?.noLimite && (
        <p className="flex items-center gap-8 text-texto">
          <Info aria-hidden className="shrink-0" />O tempo parou sozinho em {duracao(limites.minutosMaximo)}. Esqueceu
          da gente?
        </p>
      )}

      {passo === 1 && (
        <form
          className="flex flex-1 flex-col gap-24"
          onSubmit={(e) => {
            e.preventDefault()
            continuar()
          }}
        >
          <div className="flex flex-1 flex-col gap-8">
            {atividades.filter((a) => a.ativa !== false).map((a) => (
              <CartaoAtividade
                key={a.id}
                atividade={a}
                selecionado={a.id === atividadeId}
                onEscolher={() => setAtividadeId(a.id)}
              />
            ))}
            {atividadeId === EXTRA && (
              <div className="mt-8 animate-entrar">
                <Campo
                  rotulo="Nome do esporte"
                  placeholder="Ex.: vôlei"
                  value={esporte}
                  onChange={(e) => setEsporte(e.target.value)}
                  maxLength={30}
                  autoComplete="off"
                  enterKeyHint="next"
                  autoFocus
                  required
                />
              </div>
            )}
          </div>
          <Botao type="submit" disabled={!podeContinuar}>
            Continuar
          </Botao>
        </form>
      )}

      {passo === 2 && atividade && (
        <>
          <div className="flex flex-1 flex-col justify-center">
            <MolduraFoto
              foto={fotos.inicio?.url}
              descricao={`Foto inicial: ${atividade.nome}`}
              onFoto={(blob) => guardar('inicio', blob)}
            />
          </div>
          <Botao disabled={!fotos.inicio || ocupado} onClick={comecar}>
            <Play aria-hidden size={20} />
            {ocupado ? 'Iniciando...' : 'Iniciar'}
          </Botao>
        </>
      )}

      {passo === 3 && atividade && pendente && (
        <EmAndamento
          atividade={atividade}
          inicio={pendente.inicioLocal}
          limites={limites}
          ocupado={ocupado}
          onTerminar={() => rodar(() => terminar(pendente.id))}
        />
      )}

      {buscando && busca === 'nao' && <p className="text-texto">Procurando suas fotos...</p>}
      {buscando && busca === 'falhou' && (
        <Vazio frase="Não deu para buscar as fotos deste treino.">
          <Botao onClick={() => setBusca('nao')}>Tentar de novo</Botao>
        </Vazio>
      )}

      {passo === 4 && !buscando && atividade && (
        <>
          <div className="flex flex-1 flex-col justify-center">
            <MolduraFoto
              key={faltaInicio ? 'inicio' : 'fim'}
              foto={faltaInicio ? undefined : fotos.fim?.url}
              descricao={`Foto ${faltaInicio ? 'inicial' : 'final'}: ${atividade.nome}`}
              onFoto={(blob) => {
                const momento = faltaInicio ? 'inicio' : 'fim'
                guardar(momento, blob)
                tentarEnviar(momento, blob)
              }}
            />
          </div>
          {!faltaInicio && (
            <Botao disabled={!fotos.fim} onClick={() => setVerResumo(true)}>
              Concluir
            </Botao>
          )}
        </>
      )}

      {passo === 5 && atividade && pendente && (
        <>
          <div className="flex flex-1 flex-col gap-24">
            <div className="grid grid-cols-2 gap-16">
              {[
                { nome: 'Antes', foto: fotos.inicio },
                { nome: 'Depois', foto: fotos.fim },
              ].map(({ nome, foto }) => (
                <figure key={nome} className="flex flex-col gap-8">
                  <FotoTreino foto={foto?.url} descricao={`${nome} do treino`} />
                  <figcaption className="text-center text-apoio text-body-gray">{nome}</figcaption>
                </figure>
              ))}
            </div>
            <Cartao className="flex flex-col gap-16">
              <div className="flex items-center gap-16">
                <IconeAtividade id={atividade.id} />
                <p className="min-w-0 text-texto font-medium wrap-anywhere">{atividade.nome}</p>
              </div>
              <div className="grid grid-cols-2 gap-16">
                <p className="text-apoio">
                  <span className="block text-card-heading">{duracao(pendente.duracaoMin)}</span>
                  de duração
                </p>
                <p className="text-apoio">
                  <span className="block text-card-heading">{pendente.pontos}</span>
                  pontos
                </p>
              </div>
              {semPontos && (
                <p className="flex gap-8 text-texto">
                  <Info aria-hidden className="shrink-0" />
                  {pendente.duracaoMin < limites.minutosBloco
                    ? `Treino com menos de ${limites.minutosBloco} minutos vale 0.`
                    : 'Esta atividade não está valendo pontos.'}
                </p>
              )}
            </Cartao>
          </div>
          <Botao disabled={ocupado} onClick={concluir}>
            {ocupado ? 'Publicando...' : 'Publicar'}
          </Botao>
        </>
      )}

      <Janela
        aberta={!!repetida}
        titulo={`${repetida?.nome} já está na lista`}
        onFechar={() => setRepetidaId(null)}
      >
        <p className="mb-24 text-texto wrap-anywhere">
          “{nomeEsporte}” já tem modalidade própria e não vale como Extra.
        </p>
        <div className="flex flex-col gap-8">
          <Botao onClick={seguirParaExistente}>Seguir com {repetida?.nome}</Botao>
          <Botao variante="secundario" onClick={irParaInicio}>
            Voltar para o Início
          </Botao>
        </div>
      </Janela>

      <Janela
        aberta={saindo}
        titulo={descartando ? 'Jogar fora mesmo?' : pendente ? 'Vai sair?' : 'Vai arregar?'}
        onFechar={fecharSaida}
      >
        <p className="mb-24 text-texto">
          {descartando
            ? 'O tempo e as fotos deste treino somem de vez.'
            : !pendente
              ? 'O treino ainda não começou. Se sair agora, você escolhe tudo de novo.'
              : pendente.terminado
                ? 'O treino fica salvo, esperando você publicar.'
                : 'O tempo continua contando. É só voltar para terminar.'}
        </p>
        <div className="flex flex-col gap-8">
          {descartando ? (
            <>
              <Botao disabled={ocupado} onClick={jogarFora}>
                Descartar treino
              </Botao>
              <Botao variante="secundario" onClick={() => setDescartando(false)}>
                Voltar
              </Botao>
            </>
          ) : (
            <>
              <Botao onClick={fecharSaida}>Ficar</Botao>
              <Botao variante="secundario" onClick={() => saida.proceed?.()}>
                {pendente ? 'Sair e voltar depois' : 'Sair'}
              </Botao>
              {pendente && (
                <Botao variante="secundario" onClick={() => setDescartando(true)}>
                  Descartar treino
                </Botao>
              )}
            </>
          )}
        </div>
      </Janela>
    </main>
  )
}
