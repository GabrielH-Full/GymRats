import { createHashRouter, Navigate, Outlet, ScrollRestoration } from 'react-router'
import { Aviso } from './components/Aviso'
import { BarraInferior } from './components/BarraInferior'
import { Carregando } from './components/Estados'
import { Entrada } from './screens/Entrada'
import { Feed } from './screens/Feed'
import { Inicio } from './screens/Inicio'
import { Perfil } from './screens/Perfil'
import { Ranking } from './screens/Ranking'
import { Registro } from './screens/Registro'
import { Votacao } from './screens/Votacao'
import { DemoProvider } from './state/DemoContext'
import { useSessao } from './state/SessaoContext'

function App() {
  return (
    <div className="mx-auto min-h-dvh max-w-app bg-paper-white">
      <Aviso />
      <Outlet />
      <ScrollRestoration />
    </div>
  )
}

/** Sem sessão, nenhuma tela abre. Os dados e o tempo real vivem aqui dentro. */
function Protegida() {
  const { sessao } = useSessao()
  if (sessao === undefined) return <Carregando />
  if (sessao === null) return <Navigate to="/entrar" replace />
  return (
    <DemoProvider key={sessao.user.id} euId={sessao.user.id}>
      <Outlet />
    </DemoProvider>
  )
}

function ComBarra() {
  return (
    <>
      <Outlet />
      <BarraInferior />
    </>
  )
}

// createHashRouter é o HashRouter com suporte a useBlocker, que o Registro
// usa para pedir confirmação também no botão voltar do celular.
export const criarRotas = () =>
  createHashRouter([
    {
      element: <App />,
      children: [
        { path: '/entrar', element: <Entrada /> },
        {
          element: <Protegida />,
          children: [
            { path: '/registrar', element: <Registro /> },
            {
              element: <ComBarra />,
              children: [
                { path: '/', element: <Inicio /> },
                { path: '/ranking', element: <Ranking /> },
                { path: '/feed', element: <Feed /> },
                { path: '/treino/:id/votacao', element: <Votacao /> },
                { path: '/perfil/:id', element: <Perfil /> },
              ],
            },
          ],
        },
        { path: '*', element: <Navigate to="/" replace /> },
      ],
    },
  ])
