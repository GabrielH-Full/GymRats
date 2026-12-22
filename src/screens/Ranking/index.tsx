import { useState } from 'react'
import { Link } from 'react-router'
import { Abas } from '../../components/Abas'
import { FotoPessoa } from '../../components/FotoPessoa'
import { LinhaRanking } from '../../components/LinhaRanking'
import { useDemo } from '../../state/DemoContext'
import type { Periodo } from '../../types'

const periodos: { id: Periodo; nome: string }[] = [
  { id: 'semana', nome: 'Semana' },
  { id: 'mes', nome: 'Mês' },
  { id: 'ano', nome: 'Ano' },
]

// Ordem visual do pódio: 2º, 1º, 3º.
const degraus = [
  { lugar: 1, altura: 'h-96' },
  { lugar: 0, altura: 'h-160' },
  { lugar: 2, altura: 'h-80' },
]

export function Ranking() {
  const { eu, pessoas, rankings } = useDemo()
  const [periodo, setPeriodo] = useState<Periodo>('semana')
  const lista = rankings[periodo]
  const pessoaDe = (id: string) => pessoas.find((p) => p.id === id)!

  return (
    <main className="flex flex-col gap-32 px-16 pt-48 pb-barra">
      <h1 className="text-card-heading">Ranking</h1>
      <Abas nome="Período" opcoes={periodos} ativa={periodo} painelId="lista-ranking" onTrocar={setPeriodo} />

      <div
        id="lista-ranking"
        role="tabpanel"
        aria-label={periodos.find((p) => p.id === periodo)!.nome}
        key={periodo}
        className="flex animate-entrar flex-col gap-32"
      >
        <div className="grid grid-cols-3 items-end gap-8">
          {degraus.map(({ lugar, altura }) => {
            const item = lista[lugar]
            const pessoa = pessoaDe(item.pessoaId)
            return (
              <Link
                key={pessoa.id}
                to={`/perfil/${pessoa.id}`}
                aria-label={`${item.posicao}º lugar: ${pessoa.nome}, ${item.pontos} pontos`}
                className="flex min-w-0 flex-col items-center gap-8 rounded-images transition active:scale-95"
              >
                <FotoPessoa pessoa={pessoa} tamanho="m" />
                <span className="max-w-full truncate text-apoio font-medium">{pessoa.nome}</span>
                <span
                  className={`${altura} flex w-full flex-col items-center justify-center rounded-t-images bg-cloud-card`}
                >
                  <span className="text-card-heading">{item.posicao}º</span>
                  <span className="text-apoio">{item.pontos.toLocaleString('pt-BR')} pts</span>
                </span>
              </Link>
            )
          })}
        </div>

        <ol className="flex flex-col gap-8">
          {lista.map((item) => (
            <li key={item.pessoaId}>
              <LinhaRanking item={item} pessoa={pessoaDe(item.pessoaId)} voce={item.pessoaId === eu.id} />
            </li>
          ))}
        </ol>
      </div>
    </main>
  )
}
