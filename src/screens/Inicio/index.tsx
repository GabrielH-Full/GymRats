import { ChevronRight, Flame, Play } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { AnelMeta } from '../../components/AnelMeta'
import { BotaoLink } from '../../components/Botao'
import { CampeaoSemana } from '../../components/CampeaoSemana'
import { CartaoLink } from '../../components/Cartao'
import { LinhaTreino } from '../../components/LinhaTreino'
import { Mudanca } from '../../components/Mudanca'
import { Vazio } from '../../components/Vazio'
import { fraseDaDisputa } from '../../lib/disputa'
import { contar } from '../../lib/formato'
import { useDemo, useNomes } from '../../state/DemoContext'
import { Agenda } from './Agenda'

// Só na abertura do app: depois a pessoa pode andar pelas telas com o treino rodando.
let jaRetomou = false

export function Inicio() {
  const { eu, metas, rankings, treinos, pendente } = useDemo()
  const { pessoaDe } = useNomes()
  const navigate = useNavigate()
  const meta = metas[eu.id] ?? { feitos: 0, total: 5, semanasSeguidas: 0 }
  const minha = rankings.semana.find((r) => r.pessoaId === eu.id)
  const disputa = fraseDaDisputa(rankings.semana, eu.id, (id) => pessoaDe(id).nome)
  const faltam = meta.total - meta.feitos
  const ultimos = treinos.filter((t) => t.noFeed).slice(0, 3)

  const retomar = pendente !== null
  useEffect(() => {
    if (jaRetomou) return
    jaRetomou = true
    if (retomar) navigate('/registrar')
  }, [retomar, navigate])

  return (
    <main className="pb-barra">
      <header className="flex flex-col gap-24 rounded-b-navigation bg-hero-sky px-16 pt-48 pb-32">
        <h1 className="text-card-heading wrap-break-word">Fala, {eu.nome}!</h1>
        <div className="flex items-center gap-16">
          <AnelMeta feitos={meta.feitos} total={meta.total} />
          <div className="flex flex-col gap-8">
            <h2 className="text-section-label">
              {meta.feitos} de {meta.total} dias
            </h2>
            <p className="text-texto">
              {faltam > 0 ? `Falta${faltam > 1 ? 'm' : ''} ${faltam} pra bater a meta da semana.` : 'Meta batida!'}
            </p>
          </div>
        </div>
        <BotaoLink to="/registrar">
          <Play aria-hidden size={20} />
          {!pendente ? 'Começar treino' : pendente.terminado ? 'Publicar treino pendente' : 'Voltar ao treino'}
        </BotaoLink>
      </header>

      <div className="flex flex-col gap-48 px-16 pt-32">
        <div className="flex flex-col gap-16">
          <CampeaoSemana />
          {minha && (
            <CartaoLink to="/ranking" className="flex items-center justify-between gap-16">
              <span className="min-w-0">
                <span className="flex items-center gap-8">
                  <span className="text-card-heading">{minha.posicao}º lugar</span>
                  <Mudanca posicoes={minha.mudanca} />
                </span>
                <span className="mt-8 block text-texto">{contar(minha.pontos, 'ponto', 'pontos')} na semana</span>
                {disputa && <span className="mt-8 block text-apoio font-medium wrap-break-word">{disputa}</span>}
              </span>
              <ChevronRight aria-hidden className="shrink-0" />
            </CartaoLink>
          )}
          <CartaoLink to={`/perfil/${eu.id}`} className="flex items-center gap-16">
            <Flame aria-hidden size={40} className="shrink-0 fill-signal-gold" />
            <span className="flex-1 text-texto">
              <span className="block font-semibold">
                {meta.semanasSeguidas > 0
                  ? contar(meta.semanasSeguidas, 'semana seguida', 'semanas seguidas')
                  : 'Sem sequência ainda'}
              </span>
              {meta.semanasSeguidas > 0 ? 'Não vai quebrar agora, né?' : `Treine ${meta.total} dias na semana.`}
            </span>
            <ChevronRight aria-hidden className="shrink-0" />
          </CartaoLink>
        </div>

        <Agenda meta={meta.total} />

        <section className="flex flex-col gap-16">
          <h2 className="text-section-label">Últimos treinos</h2>
          {ultimos.length === 0 && (
            <Vazio frase="Ninguém treinou ainda. Alguém precisa começar.">
              <BotaoLink to="/registrar">{pendente ? 'Voltar ao treino' : 'Começar treino'}</BotaoLink>
            </Vazio>
          )}
          {ultimos.map((treino) => (
            <LinhaTreino key={treino.id} treino={treino} mostrarPessoa />
          ))}
        </section>
      </div>
    </main>
  )
}
