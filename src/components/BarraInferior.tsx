import { House, Newspaper, Plus, Trophy, User } from 'lucide-react'
import { NavLink } from 'react-router'
import { useDemo } from '../state/DemoContext'

export function BarraInferior() {
  const { eu } = useDemo()
  const itens = [
    { para: '/', nome: 'Início', Icone: House },
    { para: '/ranking', nome: 'Ranking', Icone: Trophy },
    { para: '/registrar', nome: 'Registrar', Icone: Plus },
    { para: '/feed', nome: 'Feed', Icone: Newspaper },
    { para: `/perfil/${eu.id}`, nome: 'Perfil', Icone: User },
  ]
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-[calc(16px+env(safe-area-inset-bottom))] z-10 mx-auto w-[calc(100%-32px)] max-w-[448px] rounded-navigation bg-paper-white/90 p-8 shadow-md-2 backdrop-blur-navigation"
    >
      <ul className="grid grid-cols-5">
        {itens.map(({ para, nome, Icone }) => (
          <li key={para}>
            <NavLink
              to={para}
              end
              className={({ isActive }) =>
                `flex h-full flex-col items-center justify-end gap-4 rounded-cards py-8 text-caption transition active:scale-95 ${
                  isActive ? 'bg-cloud-card font-semibold' : ''
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {para === '/registrar' ? (
                    <span className="-my-4 grid size-40 place-items-center rounded-pills bg-charcoal text-cloud-card">
                      <Icone aria-hidden />
                    </span>
                  ) : (
                    <Icone aria-hidden strokeWidth={isActive ? 2.75 : 1.75} />
                  )}
                  {nome}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
