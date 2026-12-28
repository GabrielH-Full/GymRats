import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import chama from '../../assets/agenda/chama.svg'
import chamaAcesa from '../../assets/agenda/chama-acesa.svg'
import iconeCompartilhar from '../../assets/agenda/compartilhar.svg'
import {
  bateuMeta,
  DIAS_DA_SEMANA,
  imagemDaAgenda,
  mesAtual,
  semanasDoMes,
  somarMeses,
  tituloDoMes,
} from '../../lib/agenda'
import { diaSP } from '../../lib/formato'
import { useDemo } from '../../state/DemoContext'
import { useSessao } from '../../state/SessaoContext'
import { useAcao } from '../../state/useAcao'
import { useAgenda } from '../../state/useAgenda'

const NENHUM = new Set<string>()
// Medidas do Figma em 448px; em telas menores as colunas encolhem na mesma proporção.
const colunas = 'grid grid-cols-[repeat(7,minmax(0,52fr))_minmax(54px,68fr)]'
// O ::after leva a área de toque a 48px sem mudar o desenho de 40px.
const pilula =
  'relative flex h-40 items-center justify-center rounded-pills bg-cloud-card transition after:absolute after:-inset-4 active:scale-95 disabled:opacity-40'

export function Agenda({ meta }: { meta: number }) {
  const { eu } = useDemo()
  const { avisar } = useSessao()
  const { ocupado, rodar } = useAcao()
  // Zero é o mês atual, então a virada do mês acompanha sozinha.
  const [distancia, setDistancia] = useState(0)
  const mes = somarMeses(mesAtual(), distancia)
  const { treinados, falhou, tentarDeNovo } = useAgenda(mes)
  const dias = treinados ?? NENHUM
  const semanas = semanasDoMes(mes)
  const hoje = diaSP()

  function compartilhar() {
    if (!treinados) return
    void rodar(async () => {
      const arquivo = await imagemDaAgenda(eu.nome, mes, treinados, meta)
      if (navigator.canShare?.({ files: [arquivo] })) {
        try {
          await navigator.share({ files: [arquivo] })
        } catch (e) {
          // Fechar a janela de compartilhar não é erro.
          if ((e as Error).name !== 'AbortError') throw e
        }
        return
      }
      const link = document.createElement('a')
      link.href = URL.createObjectURL(arquivo)
      link.download = arquivo.name
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 10000)
      avisar('Imagem da agenda baixada.')
    })
  }

  return (
    <section className="flex flex-col gap-[12px]" aria-labelledby="agenda">
      <h2 id="agenda" className="text-section-label">
        Agenda
      </h2>

      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Mês anterior"
          onClick={() => setDistancia(distancia - 1)}
          className={`${pilula} w-40`}
        >
          <ChevronLeft aria-hidden size={18} strokeWidth={1.9} />
        </button>
        <p aria-live="polite" className="text-[21px] leading-[27px] font-semibold">
          {tituloDoMes(mes)}
        </p>
        <button
          type="button"
          aria-label="Próximo mês"
          onClick={() => setDistancia(distancia + 1)}
          className={`${pilula} w-40`}
        >
          <ChevronRight aria-hidden size={18} strokeWidth={1.9} />
        </button>
      </div>

      <div role="table" aria-label={`Treinos de ${tituloDoMes(mes)}`} className="flex flex-col gap-[12px]">
        <div role="row" className={`${colunas} px-8 text-center text-caption leading-[22px] font-medium text-slate`}>
          {[...DIAS_DA_SEMANA, 'Semanas'].map((nome) => (
            <span key={nome} role="columnheader">
              {nome}
            </span>
          ))}
        </div>

        <div role="rowgroup" className="rounded-cards bg-cloud-card p-8">
          <div role="presentation" className="relative">
            <div aria-hidden className={`${colunas} absolute inset-0`}>
              <span className="col-start-8 mx-auto w-[54px] rounded-pills bg-mist" />
            </div>
            {semanas.map((semana) => {
              const bateu = bateuMeta(semana, dias, meta)
              return (
                <div key={semana.diasDaMeta[0]} role="row" className={`${colunas} relative h-[47px] items-center`}>
                  {semana.dias.map((dia, i) => (
                    <span key={i} role="cell" className="flex justify-center">
                      {dia && (
                        <span
                          aria-current={dia === hoje ? 'date' : undefined}
                          className={`grid aspect-square w-[34px] max-w-full place-items-center rounded-pills text-[15px] ${
                            dia === hoje ? 'bg-charcoal font-semibold text-paper-white' : 'font-medium'
                          } ${dias.has(dia) ? 'border-3 border-recovery-green' : ''}`}
                        >
                          {Number(dia.slice(8))}
                          {dias.has(dia) && <span className="sr-only">, treinou</span>}
                        </span>
                      )}
                    </span>
                  ))}
                  <span role="cell" className="flex justify-center">
                    <img
                      src={bateu ? chamaAcesa : chama}
                      width={19}
                      height={19}
                      alt={bateu ? 'Meta batida' : 'Meta não batida'}
                    />
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {falhou && (
        <p role="status" className="text-center text-apoio">
          Os treinos do mês não carregaram.{' '}
          <button type="button" onClick={tentarDeNovo} className="font-medium underline">
            Tentar de novo
          </button>
        </p>
      )}

      <button
        type="button"
        disabled={!treinados || ocupado}
        onClick={compartilhar}
        className={`${pilula} my-4 gap-8 self-center px-16 text-[14px] font-medium`}
      >
        <img src={iconeCompartilhar} alt="" width={17} height={17} />
        Compartilhar
      </button>
    </section>
  )
}
