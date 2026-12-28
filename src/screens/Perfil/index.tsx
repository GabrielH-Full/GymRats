import { CircleHelp, LogOut, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { Botao, BotaoLink } from '../../components/Botao'
import { Cartao } from '../../components/Cartao'
import { FotoPessoa } from '../../components/FotoPessoa'
import { Janela } from '../../components/Janela'
import { LinhaTreino } from '../../components/LinhaTreino'
import { JanelasTreino, type JanelaTreino } from '../../components/treino/JanelasTreino'
import { Vazio } from '../../components/Vazio'
import { Voltar } from '../../components/Voltar'
import { contar } from '../../lib/formato'
import { useDemo } from '../../state/DemoContext'
import { useSessao } from '../../state/SessaoContext'
import { useAcao } from '../../state/useAcao'
import type { Pessoa } from '../../types'
import { EditarPerfil } from './EditarPerfil'
import { Medalhas } from './Medalhas'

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
  // A key fecha janelas abertas ao passar de um perfil para outro.
  return <PerfilDe key={pessoa.id} pessoa={pessoa} />
}

function PerfilDe({ pessoa }: { pessoa: Pessoa }) {
  const { eu, treinos, rankings, metas, temMais, carregarMais, pendente } = useDemo()
  const { avisar, sair } = useSessao()
  const { ocupado, rodar } = useAcao()
  const [editando, setEditando] = useState(false)
  const [janela, setJanela] = useState<JanelaTreino | null>(null)

  const souEu = pessoa.id === eu.id
  const historico = treinos.filter((t) => t.pessoaId === pessoa.id)
  const semanas = metas[pessoa.id]?.semanasSeguidas ?? 0
  const pontosEm = (periodo: keyof typeof rankings) =>
    rankings[periodo].find((r) => r.pessoaId === pessoa.id)?.pontos ?? 0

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
          <p className="text-card-heading">{contar(pontosEm('semana'), 'ponto', 'pontos')}</p>
          <p className="mt-8 text-texto">na semana</p>
          <p className="mt-16 text-apoio">
            {pontosEm('mes').toLocaleString('pt-BR')} no mês, {pontosEm('ano').toLocaleString('pt-BR')} no ano
          </p>
          {semanas > 0 && (
            <p className="mt-8 text-apoio">{contar(semanas, 'semana seguida', 'semanas seguidas')} com a meta batida</p>
          )}
        </Cartao>
      </div>

      <Medalhas pessoaId={pessoa.id} />

      <section className="flex flex-col gap-16">
        <h2 className="text-section-label">Histórico</h2>
        {historico.length === 0 && (
          <Vazio frase="Nenhum treino por aqui. O sofá agradece.">
            {souEu ? (
              <BotaoLink to="/registrar">{pendente ? 'Voltar ao treino' : 'Começar treino'}</BotaoLink>
            ) : (
              <BotaoLink to="/feed">Ver o Feed</BotaoLink>
            )}
          </Vazio>
        )}
        {historico.map((treino) => (
          <LinhaTreino
            key={treino.id}
            treino={treino}
            onAbrir={() => setJanela({ tipo: 'treino', treinoId: treino.id })}
          />
        ))}
        {temMais && (
          <Botao variante="secundario" disabled={ocupado} onClick={() => rodar(carregarMais)}>
            {ocupado ? 'Carregando...' : 'Ver mais antigos'}
          </Botao>
        )}
      </section>

      {souEu && (
        <div className="flex flex-col gap-8">
          <BotaoLink to="/boas-vindas" state={{ revendo: true }} variante="secundario">
            <CircleHelp aria-hidden size={20} />
            Como funciona o app
          </BotaoLink>
          <Botao variante="secundario" onClick={sair}>
            <LogOut aria-hidden size={20} />
            Sair da conta
          </Botao>
        </div>
      )}

      <JanelasTreino janela={janela} onMudar={setJanela} />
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
