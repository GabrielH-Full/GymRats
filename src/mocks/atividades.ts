import academia1 from '../assets/fotos/academia-1.svg'
import academia2 from '../assets/fotos/academia-2.svg'
import corrida1 from '../assets/fotos/corrida-1.svg'
import corrida2 from '../assets/fotos/corrida-2.svg'
import futebol1 from '../assets/fotos/futebol-1.svg'
import futebol2 from '../assets/fotos/futebol-2.svg'
import natacao1 from '../assets/fotos/natacao-1.svg'
import natacao2 from '../assets/fotos/natacao-2.svg'
import taekwondo1 from '../assets/fotos/taekwondo-1.svg'
import taekwondo2 from '../assets/fotos/taekwondo-2.svg'
import type { Atividade } from '../types'

export const atividades: Atividade[] = [
  { id: 'academia', nome: 'Academia', fotos: [academia1, academia2] },
  { id: 'corrida', nome: 'Corrida', fotos: [corrida1, corrida2] },
  { id: 'taekwondo', nome: 'Taekwondo', fotos: [taekwondo1, taekwondo2] },
  { id: 'natacao', nome: 'Natação', fotos: [natacao1, natacao2] },
  { id: 'futebol', nome: 'Futebol', fotos: [futebol1, futebol2] },
]
