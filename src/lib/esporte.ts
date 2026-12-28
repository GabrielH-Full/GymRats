/** "Musculação", "MUSCULACAO" e " musculação! " viram a mesma coisa. */
const palavras = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

/** Quantas letras é preciso trocar, tirar ou pôr para uma palavra virar a outra. */
function distancia(a: string, b: string) {
  let linha = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const nova = [i]
    for (let j = 1; j <= b.length; j++) {
      nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    linha = nova
  }
  return linha[b.length]
}

/** Palavras que denunciam a modalidade, e quantos erros de digitação cada uma perdoa. */
const pistas = [
  { atividadeId: 'academia', palavra: 'musculacao', erros: 2 },
  { atividadeId: 'corrida', palavra: 'corrida', erros: 1 },
  { atividadeId: 'corrida', palavra: 'correr', erros: 0 },
]

/** Id da modalidade que já existe para o esporte digitado no Extra, ou nada se for mesmo um extra. */
export function modalidadeExistente(esporte: string) {
  const digitadas = palavras(esporte)
  // "Academia" só conta sozinha: "boxe na academia" continua sendo um extra.
  if (digitadas.join(' ') === 'academia') return 'academia'
  return pistas.find(({ palavra, erros }) => digitadas.some((d) => distancia(d, palavra) <= erros))?.atividadeId
}
