import bia from '../assets/avatares/bia.svg'
import caio from '../assets/avatares/caio.svg'
import coroa from '../assets/avatares/coroa.svg'
import duda from '../assets/avatares/duda.svg'
import faixa from '../assets/avatares/faixa.svg'
import gabriel from '../assets/avatares/gabriel.svg'
import leo from '../assets/avatares/leo.svg'
import nina from '../assets/avatares/nina.svg'
import oculos from '../assets/avatares/oculos.svg'
import type { Pessoa } from '../types'

export const euId = 'gabriel'

export const pessoas: Pessoa[] = [
  {
    id: 'bia',
    nome: 'Bia',
    usuario: 'bia',
    foto: bia,
    medalhas: ['primeiro', 'madrugador', 'sequencia', 'maratona', 'podio'],
  },
  { id: 'caio', nome: 'Caio', usuario: 'caio', foto: caio, medalhas: ['primeiro', 'podio', 'ecletico'] },
  {
    id: 'gabriel',
    nome: 'Gabriel',
    usuario: 'gabriel',
    foto: gabriel,
    medalhas: ['primeiro', 'sequencia', 'podio'],
  },
  { id: 'duda', nome: 'Duda', usuario: 'duda', foto: duda, medalhas: ['primeiro', 'madrugador'] },
  { id: 'leo', nome: 'Léo', usuario: 'leo', foto: leo, medalhas: ['primeiro'] },
  { id: 'nina', nome: 'Nina', usuario: 'nina', foto: nina, medalhas: [] },
]

/** Opções da janela de editar perfil. */
export const fotosDePerfil = [
  { nome: 'Boné', foto: gabriel },
  { nome: 'Coroa', foto: coroa },
  { nome: 'Óculos escuros', foto: oculos },
  { nome: 'Faixa na cabeça', foto: faixa },
]
