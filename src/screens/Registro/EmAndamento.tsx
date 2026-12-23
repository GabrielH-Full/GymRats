import { Square } from 'lucide-react'
import { useState } from 'react'
import { Botao } from '../../components/Botao'
import { Cartao } from '../../components/Cartao'
import { Cronometro, useSegundos } from '../../components/Cronometro'
import { IconeAtividade } from '../../components/IconeAtividade'
import { Janela } from '../../components/Janela'
import type { Atividade, Limites } from '../../types'

interface Props {
  atividade: Atividade
  inicio: number
  limites: Limites
  ocupado: boolean
  onTerminar: () => void
}

export function EmAndamento({ atividade, inicio, limites, ocupado, onTerminar }: Props) {
  const segundos = useSegundos(inicio, limites.minutosMaximo)
  const [confirmando, setConfirmando] = useState(false)
  const faltam = Math.ceil(limites.minutosBloco - segundos / 60)

  return (
    <>
      <div className="flex flex-1 flex-col justify-center">
        <Cartao className="flex flex-col items-center gap-24 py-48!">
          <IconeAtividade id={atividade.id} />
          <p className="max-w-full text-center text-section-label wrap-anywhere">{atividade.nome}</p>
          <Cronometro segundos={segundos} parado={segundos >= limites.minutosMaximo * 60} />
          <p className="text-center text-texto">Larga o celular e vai treinar.</p>
        </Cartao>
      </div>
      <Botao disabled={ocupado} onClick={() => setConfirmando(true)}>
        <Square aria-hidden size={20} />
        {ocupado ? 'Terminando...' : 'Terminar'}
      </Botao>

      <Janela aberta={confirmando} titulo="Já acabou?" onFechar={() => setConfirmando(false)}>
        <p className="mb-24 text-texto">
          {faltam > 0
            ? `${faltam === 1 ? 'Falta' : 'Faltam'} ${faltam} min. Se parar agora, vale 0 pontos.`
            : 'Depois de terminar, o cronômetro não volta. Aquela última série conta.'}
        </p>
        <div className="flex flex-col gap-8">
          <Botao
            onClick={() => {
              setConfirmando(false)
              onTerminar()
            }}
          >
            Terminar treino
          </Botao>
          <Botao variante="secundario" onClick={() => setConfirmando(false)}>
            Continuar treinando
          </Botao>
        </div>
      </Janela>
    </>
  )
}
