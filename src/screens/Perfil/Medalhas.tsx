import { useState } from 'react'
import { Botao } from '../../components/Botao'
import { Medalha } from '../../components/Medalha'
import { Vazio } from '../../components/Vazio'
import { categorias, medalhas, type Medalha as TipoMedalha } from '../../lib/medalhas'
import { useMedalhas } from '../../state/useMedalhas'

const RESUMO = 9

export function Medalhas({ pessoaId }: { pessoaId: string }) {
  const { conquistadas, falhou, tentarDeNovo } = useMedalhas(pessoaId)
  const [todas, setTodas] = useState(false)
  const [virada, setVirada] = useState<string | null>(null)

  const ganhou = (m: TipoMedalha) => conquistadas?.has(m.id) ?? false
  const grade = (lista: TipoMedalha[]) => (
    <ul className="grid grid-cols-3 gap-8">
      {lista.map((m) => (
        <li key={m.id} className="min-w-0">
          <Medalha
            medalha={m}
            conquistada={ganhou(m)}
            virada={virada === m.id}
            onVirar={() => setVirada((atual) => (atual === m.id ? null : m.id))}
          />
        </li>
      ))}
    </ul>
  )

  return (
    <section className="flex flex-col gap-16">
      <div className="flex items-baseline justify-between gap-16">
        <h2 className="text-section-label">Medalhas</h2>
        {conquistadas && (
          <p className="text-apoio text-body-gray">
            {medalhas.filter(ganhou).length} de {medalhas.length}
          </p>
        )}
      </div>

      {!conquistadas && !falhou && (
        <p role="status" className="text-texto">
          Carregando...
        </p>
      )}
      {!conquistadas && falhou && (
        <Vazio frase="As medalhas não carregaram.">
          <Botao onClick={tentarDeNovo}>Tentar de novo</Botao>
        </Vazio>
      )}

      {conquistadas && (
        <>
          {todas
            ? categorias.map((categoria) => (
                <div key={categoria} className="flex flex-col gap-8">
                  <h3 className="text-texto font-semibold">{categoria}</h3>
                  {grade(medalhas.filter((m) => m.categoria === categoria))}
                </div>
              ))
            : grade([...medalhas.filter(ganhou), ...medalhas.filter((m) => !ganhou(m))].slice(0, RESUMO))}
          <Botao
            variante="secundario"
            aria-expanded={todas}
            onClick={() => {
              setTodas(!todas)
              setVirada(null)
            }}
          >
            {todas ? 'Ver menos' : 'Ver todas'}
          </Botao>
        </>
      )}
    </section>
  )
}
