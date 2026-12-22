import { ChevronRight, Flame, Play } from 'lucide-react'
import { AnelMeta } from '../../components/AnelMeta'
import { BotaoLink } from '../../components/Botao'
import { CartaoLink } from '../../components/Cartao'
import { LinhaTreino } from '../../components/LinhaTreino'
import { useDemo } from '../../state/DemoContext'

export function Inicio() {
  const { eu, resumo, rankings, treinos } = useDemo()
  const { meta, desafio, semanasSeguidas } = resumo
  const minha = rankings.semana.find((r) => r.pessoaId === eu.id)!
  const faltam = meta.total - meta.feitos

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
          Começar treino
        </BotaoLink>
      </header>

      <div className="flex flex-col gap-48 px-16 pt-32">
        <div className="flex flex-col gap-16">
          <CartaoLink to="/ranking" className="flex items-center justify-between gap-16">
            <span>
              <span className="block text-card-heading">{minha.posicao}º lugar</span>
              <span className="mt-8 block text-texto">{minha.pontos} pontos na semana</span>
            </span>
            <ChevronRight aria-hidden className="shrink-0" />
          </CartaoLink>
          <CartaoLink to={`/perfil/${eu.id}`} className="flex items-center gap-16">
            <Flame aria-hidden size={40} className="shrink-0 fill-signal-gold" />
            <span className="flex-1 text-texto">
              <span className="block font-semibold">{semanasSeguidas} semanas seguidas</span>
              Não vai quebrar agora, né?
            </span>
            <ChevronRight aria-hidden className="shrink-0" />
          </CartaoLink>
        </div>

        <section className="flex flex-col gap-16">
          <h2 className="text-section-label">Desafio do mês</h2>
          <CartaoLink to="/registrar" className="flex flex-col gap-16">
            <span className="text-texto">
              <span className="block font-semibold">{desafio.titulo}</span>
              {desafio.descricao}
            </span>
            <span className="block h-8 overflow-hidden rounded-pills bg-paper-white">
              <span
                className="block h-full rounded-pills bg-recovery-green"
                style={{ width: `${(desafio.feitos / desafio.total) * 100}%` }}
              />
            </span>
            <span className="flex items-center justify-between text-apoio font-medium">
              {desafio.feitos} de {desafio.total} treinos
              <span className="flex items-center gap-4">
                Treinar <ChevronRight aria-hidden size={20} />
              </span>
            </span>
          </CartaoLink>
        </section>

        <section className="flex flex-col gap-16">
          <h2 className="text-section-label">Últimos treinos</h2>
          {treinos.slice(0, 3).map((treino) => (
            <LinhaTreino key={treino.id} treino={treino} mostrarPessoa />
          ))}
        </section>
      </div>
    </main>
  )
}
