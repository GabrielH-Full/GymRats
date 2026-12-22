import type { Contestacao } from '../types'

const FUSO = 'America/Sao_Paulo'
const DIA = 24 * 60 * 60 * 1000

const dataSP = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' })
const horaSP = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' })
const curtaSP = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit' })

/** Dia em São Paulo, no formato 2026-12-22. */
export const diaSP = (quando: number | string = Date.now()) => dataSP.format(new Date(quando))

/** O dia vira meia-noite UTC, só para fazer conta com datas sem hora. */
const utc = (dia: string) => Date.parse(`${dia}T00:00:00Z`)

const nomesDosDias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export const ehSegunda = () => new Date(utc(diaSP())).getUTCDay() === 1

/** Segunda-feira da semana passada, no formato do banco. */
export function semanaPassada() {
  const hoje = utc(diaSP())
  const desdeSegunda = (new Date(hoje).getUTCDay() + 6) % 7
  return new Date(hoje - (desdeSegunda + 7) * DIA).toISOString().slice(0, 10)
}

/** "Hoje, 07:10", "Ontem, 21:40", "Sábado, 16:00" ou "03/12, 18:20". */
export function quando(iso: string) {
  const dia = utc(diaSP(iso))
  const dias = Math.round((utc(diaSP()) - dia) / DIA)
  const nome =
    dias === 0
      ? 'Hoje'
      : dias === 1
        ? 'Ontem'
        : dias > 1 && dias < 7
          ? nomesDosDias[new Date(dia).getUTCDay()]
          : curtaSP.format(new Date(iso))
  return `${nome}, ${horaSP.format(new Date(iso))}`
}

/** 45 vira "45min", 60 vira "1h" e 70 vira "1h10". */
export function duracao(minutos: number) {
  if (minutos < 60) return `${minutos}min`
  const resto = minutos % 60
  return `${Math.floor(minutos / 60)}h${resto ? String(resto).padStart(2, '0') : ''}`
}

export const contar = (n: number, um: string, varios: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`

export function situacaoDaVotacao(contestacao: Contestacao): 'aberta' | 'vale' | 'anulado' {
  if (contestacao.resultado === 'anulado') return 'anulado'
  if (contestacao.resultado === 'mantido' || Date.parse(contestacao.encerraEm) <= Date.now()) return 'vale'
  return 'aberta'
}

export function tempoRestante(iso: string) {
  const minutos = Math.max(1, Math.ceil((Date.parse(iso) - Date.now()) / 60000))
  return minutos < 60 ? `${minutos}min` : `${Math.floor(minutos / 60)}h`
}
