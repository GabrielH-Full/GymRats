import { diaSP } from './formato'

const DIA = 24 * 60 * 60 * 1000

/** Dias no formato 2026-12-22 e meses no formato 2026-12. A conta é em UTC, sem hora. */
const somarDias = (dia: string, n: number) => new Date(Date.parse(dia) + n * DIA).toISOString().slice(0, 10)

export const mesAtual = () => diaSP().slice(0, 7)

export function somarMeses(mes: string, n: number) {
  const [ano, m] = mes.split('-').map(Number)
  return new Date(Date.UTC(ano, m - 1 + n)).toISOString().slice(0, 7)
}

const nomeMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' })

/** "dezembro 2026" */
export const tituloDoMes = (mes: string) => `${nomeMes.format(Date.parse(`${mes}-01`))} ${mes.slice(0, 4)}`

export interface SemanaAgenda {
  /** De domingo a sábado. Vazio nos dias de outro mês. */
  dias: (string | null)[]
  /** A meta conta de segunda a domingo: estes são os sete dias que acendem a chama. */
  diasDaMeta: string[]
}

export function semanasDoMes(mes: string): SemanaAgenda[] {
  const primeiro = `${mes}-01`
  const fim = `${somarMeses(mes, 1)}-01`
  const semanas: SemanaAgenda[] = []
  let domingo = somarDias(primeiro, -new Date(primeiro).getUTCDay())
  while (domingo < fim) {
    const oito = Array.from({ length: 8 }, (_, i) => somarDias(domingo, i))
    semanas.push({
      dias: oito.slice(0, 7).map((d) => (d.startsWith(mes) ? d : null)),
      diasDaMeta: oito.slice(1),
    })
    domingo = somarDias(domingo, 7)
  }
  return semanas
}

export const bateuMeta = (semana: SemanaAgenda, treinados: Set<string>, meta: number) =>
  semana.diasDaMeta.filter((d) => treinados.has(d)).length >= meta

export const DIAS_DA_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

const CHAMA =
  'M9.65833 1.58333C9.89583 3.95833 6.96667 6.01667 7.20417 8.15417C6.33333 7.75833 6.01667 7.04583 5.9375 6.175C3.95833 8.075 3.16667 9.81667 3.16667 11.875C3.16667 13.5547 3.83393 15.1656 5.02166 16.3533C6.20939 17.5411 7.8203 18.2083 9.5 18.2083C11.1797 18.2083 12.7906 17.5411 13.9783 16.3533C15.1661 15.1656 15.8333 13.5547 15.8333 11.875C15.8333 7.67917 12.1125 4.9875 9.65833 1.58333Z'

/** Desenha o mês como imagem, com as medidas e as cores da tela. */
export async function imagemDaAgenda(nome: string, mes: string, treinados: Set<string>, meta: number): Promise<File> {
  const semanas = semanasDoMes(mes)
  const estilo = getComputedStyle(document.documentElement)
  const cor = (token: string) => estilo.getPropertyValue(`--color-${token}`).trim()
  const largura = 480
  const altura = 156 + semanas.length * 47 + 32
  const escala = 3

  const canvas = document.createElement('canvas')
  canvas.width = largura * escala
  canvas.height = altura * escala
  const c = canvas.getContext('2d')!
  c.scale(escala, escala)
  c.textBaseline = 'middle'

  const texto = (t: string, x: number, y: number, peso: number, tamanho: number, tinta: string, limite?: number) => {
    c.font = `${peso} ${tamanho}px ${estilo.fontFamily}`
    c.fillStyle = cor(tinta)
    c.fillText(t, x, y, limite)
  }
  const caixa = (x: number, y: number, l: number, a: number, raio: number, tinta: string) => {
    c.fillStyle = cor(tinta)
    c.beginPath()
    c.roundRect(x, y, l, a, raio)
    c.fill()
  }

  caixa(0, 0, largura, altura, 0, 'paper-white')
  c.textAlign = 'left'
  texto(nome, 24, 40, 600, 24, 'ink', 432)
  const total = [...treinados].filter((d) => d.startsWith(mes)).length
  texto(`${tituloDoMes(mes)}, ${total} ${total === 1 ? 'dia treinado' : 'dias treinados'}`, 24, 72, 500, 16, 'body-gray')

  c.textAlign = 'center'
  ;[...DIAS_DA_SEMANA, 'Semanas'].forEach((d, i) => {
    texto(d, i < 7 ? 50 + i * 52 : 422, 119, 500, 12, 'slate')
  })
  caixa(16, 140, 448, semanas.length * 47 + 16, 24, 'cloud-card')
  caixa(395, 148, 54, semanas.length * 47, 27, 'mist')

  semanas.forEach((semana, linha) => {
    const y = 148 + linha * 47 + 23.5
    semana.dias.forEach((dia, i) => {
      if (!dia) return
      const x = 50 + i * 52
      if (treinados.has(dia)) {
        c.strokeStyle = cor('recovery-green')
        c.lineWidth = 3
        c.beginPath()
        c.arc(x, y, 15.5, 0, 2 * Math.PI)
        c.stroke()
      }
      texto(String(Number(dia.slice(8))), x, y, 500, 15, 'ink')
    })
    const chama = new Path2D(CHAMA)
    c.save()
    c.translate(412.5, y - 9.5)
    if (bateuMeta(semana, treinados, meta)) {
      c.fillStyle = cor('signal-gold')
      c.fill(chama)
      c.strokeStyle = cor('ink')
      c.lineWidth = 1.5
      c.lineJoin = 'round'
      c.stroke(chama)
    } else {
      c.fillStyle = '#738399'
      c.fill(chama)
    }
    c.restore()
  })

  const blob = await new Promise<Blob | null>((resolver) => canvas.toBlob(resolver, 'image/png'))
  if (!blob) throw new Error('O navegador não conseguiu gerar a imagem.')
  return new File([blob], `agenda-${mes}.png`, { type: 'image/png' })
}
