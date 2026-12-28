import { Swords } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Abas } from '../../components/Abas'
import { CampeaoSemana } from '../../components/CampeaoSemana'
import { Cartao } from '../../components/Cartao'
import { FotoPessoa } from '../../components/FotoPessoa'
import { LinhaRanking } from '../../components/LinhaRanking'
import { fraseDaDisputa } from '../../lib/disputa'
import { useDemo, useNomes } from '../../state/DemoContext'
import type { Periodo } from '../../types'

const periodos: { id: Periodo; nome: string }[] = [
  { id: 'semana', nome: 'Semana' },
  { id: 'mes', nome: 'Mês' },
  { id: 'ano', nome: 'Ano' },
]

// Ordem visual do pódio: 2º, 1º, 3º.
const degraus = [1, 0, 2]
// Pela posição, e não pelo degrau: empatados ficam na mesma altura.
const alturas: Record<number, string> = { 1: 'h-160', 2: 'h-96', 3: 'h-80' }

export function Ranking() {
  const { eu, rankings } = useDemo()
  const { pessoaDe } = useNomes()
  const [periodo, setPeriodo] = useState<Periodo>('semana')
  const lista = rankings[periodo]
  const disputa = fraseDaDisputa(lista, eu.id, (id) => pessoaDe(id).nome)
  // Só sobe quem pontuou: pode haver menos de 3 pessoas, ou nenhuma.
  const podio = degraus.filter((lugar) => lista[lugar]?.pontos > 0)

  return (
    <main className="flex flex-col gap-32 px-16 pt-48 pb-barra">
      <h1 className="text-card-heading">Ranking</h1>
      <CampeaoSemana />
      <Abas nome="Período" opcoes={periodos} ativa={periodo} painelId="lista-ranking" onTrocar={setPeriodo} />

      <div
        id="lista-ranking"
        role="tabpanel"
        aria-label={periodos.find((p) => p.id === periodo)!.nome}
        key={periodo}
        className="flex animate-entrar flex-col gap-32"
      >
        {podio.length === 0 && <p className="text-texto">Ninguém pontuou ainda. O primeiro treino já lidera.</p>}
        {disputa && (
          <Cartao className="flex items-center gap-16">
            <Swords aria-hidden size={32} className="shrink-0" />
            <p className="min-w-0 text-texto font-semibold wrap-break-word">{disputa}</p>
          </Cartao>
        )}
        <div className={`flex items-end justify-center gap-8 ${podio.length === 0 ? 'hidden' : ''}`}>
          {podio.map((lugar) => {
            const item = lista[lugar]
            const pessoa = pessoaDe(item.pessoaId)
            return (
              <Link
                key={pessoa.id}
                to={`/perfil/${pessoa.id}`}
                aria-label={`${item.posicao}º lugar: ${pessoa.nome}, ${item.pontos} pontos`}
                className="flex w-1/3 min-w-0 flex-col items-center gap-8 rounded-images transition active:scale-95"
              >
                <FotoPessoa pessoa={pessoa} tamanho="m" />
                <span className="max-w-full truncate text-apoio font-medium">{pessoa.nome}</span>
                <span
                  className={`${alturas[item.posicao]} flex w-full flex-col items-center justify-center rounded-t-images bg-cloud-card`}
                >
                  <span className="text-card-heading">{item.posicao}º</span>
                  <span className="text-apoio">{item.pontos.toLocaleString('pt-BR')} pts</span>
                </span>
              </Link>
            )
          })}
        </div>

        <div className="flex flex-col gap-16">
          <ol className="flex flex-col gap-8">
            {lista.map((item) => (
              <li key={item.pessoaId}>
                <LinhaRanking item={item} pessoa={pessoaDe(item.pessoaId)} voce={item.pessoaId === eu.id} />
              </li>
            ))}
          </ol>
          {lista.some((item) => item.mudanca !== 0) && (
            <p className="text-apoio text-body-gray">As setas mostram as posições ganhas ou perdidas hoje.</p>
          )}
        </div>
      </div>
    </main>
  )
}
