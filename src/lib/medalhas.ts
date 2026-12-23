export interface Medalha {
  /** Código devolvido pela consulta `medalhas` do banco e nome do arquivo da imagem. */
  id: string
  titulo: string
  criterio: string
  categoria: string
  imagem: string
}

const imagens = import.meta.glob<string>('../assets/medalhas/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

/** Código, título e critério, na ordem do Figma. */
const porCategoria: Record<string, [id: string, titulo: string, criterio: string][]> = {
  'Primeiros passos': [
    ['saiu-do-sofa', 'Saiu do Sofá', 'Primeiro treino'],
    ['primeira-meta', 'Primeira Meta', '3 dias na mesma semana'],
    ['primeiro-ferro', 'Primeiro Ferro', 'Primeira musculação'],
    ['primeira-passada', 'Primeira Passada', 'Primeira corrida'],
    ['fora-da-caixa', 'Fora da Caixa', 'Primeiro esporte extra'],
  ],
  'Total de treinos': [
    ['aquecendo', 'Aquecendo', '10 treinos'],
    ['pegou-gosto', 'Pegou Gosto', '25 treinos'],
    ['rato-de-academia', 'Rato de Academia', '50 treinos'],
    ['centenario', 'Centenário', '100 treinos'],
    ['maquina', 'Máquina', '150 treinos'],
    ['lenda-gymrats', 'Lenda GymRats', '200 treinos'],
  ],
  Constância: [
    ['embalado', 'Embalado', 'Meta batida por 2 semanas seguidas'],
    ['mes-fechado', 'Mês Fechado', 'Meta batida por 4 semanas seguidas'],
    ['habito-criado', 'Hábito Criado', 'Meta batida por 8 semanas seguidas'],
    ['inabalavel', 'Inabalável', 'Meta batida por 12 semanas seguidas'],
    ['meio-ano-firme', 'Meio Ano Firme', 'Meta batida por 26 semanas seguidas'],
    ['ano-perfeito', 'Ano Perfeito', 'Meta batida em todas as semanas do ano'],
    ['semana-cheia', 'Semana Cheia', '5 dias na mesma semana'],
    ['sem-folga', 'Sem Folga', '6 dias na mesma semana'],
    ['mes-de-ferro', 'Mês de Ferro', '20 dias no mesmo mês'],
  ],
  Musculação: [
    ['braco-forte', 'Braço Forte', '25 treinos de musculação'],
    ['monstro', 'Monstro', '75 treinos de musculação'],
    ['tita', 'Titã', '150 treinos de musculação'],
  ],
  Corrida: [
    ['pe-na-rua', 'Pé na Rua', '10 corridas'],
    ['folego-de-aco', 'Fôlego de Aço', '30 corridas'],
    ['maratonista', 'Maratonista', '60 corridas'],
  ],
  'Esporte extra': [
    ['atleta', 'Atleta', '10 treinos de esporte extra'],
    ['multiesporte', 'Multiesporte', '3 esportes extras diferentes'],
    ['triatleta-gymrats', 'Triatleta GymRats', 'Musculação, corrida e esporte extra na mesma semana'],
  ],
  Tempo: [
    ['hora-cheia', 'Hora Cheia', 'Um treino de 1 hora'],
    ['resistencia', 'Resistência', 'Um treino de 1h30'],
    ['10-horas', '10 Horas', '10 horas somadas'],
    ['50-horas', '50 Horas', '50 horas somadas'],
    ['100-horas', '100 Horas', '100 horas somadas'],
  ],
  Pontos: [
    ['primeiros-50', 'Primeiros 50', '50 pontos no ano'],
    ['clube-dos-500', 'Clube dos 500', '500 pontos no ano'],
    ['clube-dos-1000', 'Clube dos 1000', '1.000 pontos no ano'],
    ['semana-explosiva', 'Semana Explosiva', '50 pontos na mesma semana'],
  ],
  Ranking: [
    ['podio', 'Pódio', 'Terminar a semana no top 3'],
    ['campeao-da-semana', 'Campeão da Semana', 'Terminar a semana em 1º'],
    ['tricampeao', 'Tricampeão', '3 semanas seguidas em 1º'],
    ['rei-do-mes', 'Rei do Mês', 'Terminar o mês em 1º'],
    ['campeao-do-ano', 'Campeão do Ano', 'Terminar o ano em 1º'],
  ],
  'Horários e datas': [
    ['madrugador', 'Madrugador', '5 treinos antes das 7h'],
    ['coruja', 'Coruja', '5 treinos depois das 21h'],
    ['sem-desculpa', 'Sem Desculpa', 'Treinar em um feriado'],
    ['ano-novo-shape-novo', 'Ano Novo, Shape Novo', 'Treinar em 1º de janeiro'],
  ],
  Grupo: [
    ['torcedor', 'Torcedor', 'Reagir a 50 treinos dos amigos'],
    ['voltei', 'Voltei', 'Treinar depois de 14 dias parado'],
    ['bonde-completo', 'Bonde Completo', 'Todos do grupo batem a meta na mesma semana'],
  ],
}

export const categorias = Object.keys(porCategoria)

export const medalhas: Medalha[] = Object.entries(porCategoria).flatMap(([categoria, lista]) =>
  lista.map(([id, titulo, criterio]) => ({
    id,
    titulo,
    criterio,
    categoria,
    imagem: imagens[`../assets/medalhas/${id}.svg`],
  })),
)
