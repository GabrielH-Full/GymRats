import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Botao, BotaoLink } from '../../components/Botao'
import { Cartao } from '../../components/Cartao'
import { FotoPessoa } from '../../components/FotoPessoa'
import { Janela } from '../../components/Janela'
import { LinhaTreino } from '../../components/LinhaTreino'
import { Medalha } from '../../components/Medalha'
import { Vazio } from '../../components/Vazio'
import { Voltar } from '../../components/Voltar'
import { useDemo } from '../../state/DemoContext'
import type { Pessoa } from '../../types'
import { EditarPerfil } from './EditarPerfil'

export function Perfil() {
  const { id } = useParams()
  const { pessoas } = useDemo()
  const pessoa = pessoas.find((p) => p.id === id)

  if (!pessoa) {
    return (
      <main className="flex flex-col gap-24 px-16 pt-16 pb-barra">
        <Voltar padrao="/ranking" />
        <h1 className="text-card-heading">Quem?</h1>
        <Vazio frase="Esse rato não é do nosso bueiro.">
          <BotaoLink to="/ranking">Ver o Ranking</BotaoLink>
        </Vazio>
      </main>
    )
  }
  // A key zera janelas e listas abertas ao passar de um perfil para outro.
  return <PerfilDe key={pessoa.id} pessoa={pessoa} />
}

function PerfilDe({ pessoa }: { pessoa: Pessoa }) {
  const { eu, treinos, medalhas, rankings, avisar } = useDemo()
  const [busca] = useSearchParams()
  const [editando, setEditando] = useState(false)
  const [medalhaId, setMedalhaId] = useState<string | null>(null)
  const [verBloqueadas, setVerBloqueadas] = useState(false)

  // ?vazio mostra os estados vazios, para o grupo conseguir avaliar essa tela.
  const vazio = busca.has('vazio')
  const souEu = pessoa.id === eu.id
  const historico = vazio ? [] : treinos.filter((t) => t.pessoaId === pessoa.id)
  const conquistadas = vazio ? [] : pessoa.medalhas
  const medalha = medalhas.find((m) => m.id === medalhaId)
  const ganhou = medalha !== undefined && conquistadas.includes(medalha.id)
  const pontosEm = (periodo: keyof typeof rankings) =>
    rankings[periodo].find((r) => r.pessoaId === pessoa.id)!.pontos.toLocaleString('pt-BR')

  return (
    <main className={`flex flex-col gap-48 px-16 pb-barra ${souEu ? 'pt-48' : 'pt-16'}`}>
      <div className="flex flex-col gap-24">
        {!souEu && <Voltar padrao="/ranking" />}
        <div className="flex items-center gap-16">
          <FotoPessoa pessoa={pessoa} tamanho="g" />
          <div className="min-w-0">
            <h1 className="text-card-heading wrap-break-word">{pessoa.nome}</h1>
            <p className="mt-8 text-apoio text-body-gray">@{pessoa.usuario}</p>
          </div>
        </div>
        {souEu && (
          <Botao variante="secundario" onClick={() => setEditando(true)}>
            <Pencil aria-hidden size={20} />
            Editar
          </Botao>
        )}
        <Cartao>
          <p className="text-card-heading">{pontosEm('semana')} pontos</p>
          <p className="mt-8 text-texto">na semana</p>
          <p className="mt-16 text-apoio">
            {pontosEm('mes')} no mês, {pontosEm('ano')} no ano
          </p>
        </Cartao>
      </div>

      <section className="flex flex-col gap-16">
        <h2 className="text-section-label">Medalhas</h2>
        {conquistadas.length === 0 && !verBloqueadas ? (
          <Vazio frase="Nenhuma medalha. A estante tá só com poeira.">
            <Botao onClick={() => setVerBloqueadas(true)}>Ver como ganhar</Botao>
          </Vazio>
        ) : (
          <ul className="grid grid-cols-2 gap-8">
            {medalhas.map((m) => (
              <li key={m.id}>
                <Medalha
                  medalha={m}
                  conquistada={conquistadas.includes(m.id)}
                  onAbrir={() => setMedalhaId(m.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-16">
        <h2 className="text-section-label">Histórico</h2>
        {historico.length === 0 && (
          <Vazio frase="Nenhum treino por aqui. O sofá agradece.">
            {souEu ? (
              <BotaoLink to="/registrar">Começar treino</BotaoLink>
            ) : (
              <BotaoLink to="/feed">Ver o Feed</BotaoLink>
            )}
          </Vazio>
        )}
        {historico.map((treino) => (
          <LinhaTreino key={treino.id} treino={treino} />
        ))}
      </section>

      <Janela aberta={medalha !== undefined} titulo={medalha?.nome ?? ''} onFechar={() => setMedalhaId(null)}>
        {medalha && (
          <p className="text-texto">
            <span className="mb-8 block font-semibold">{ganhou ? 'Conquistada' : 'Bloqueada. Como ganhar:'}</span>
            {ganhou ? medalha.descricao : medalha.comoGanhar}
          </p>
        )}
      </Janela>
      <Janela aberta={editando} titulo="Editar perfil" onFechar={() => setEditando(false)}>
        <EditarPerfil
          onSalvar={() => {
            setEditando(false)
            avisar('Perfil novo, preguiça de sempre.')
          }}
        />
      </Janela>
    </main>
  )
}
