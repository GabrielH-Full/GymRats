import { createHashRouter, Navigate, Outlet, ScrollRestoration } from 'react-router'
import { Aviso } from './components/Aviso'
import { BarraInferior } from './components/BarraInferior'
import { Entrada } from './screens/Entrada'
import { Feed } from './screens/Feed'
import { Inicio } from './screens/Inicio'
import { Perfil } from './screens/Perfil'
import { Ranking } from './screens/Ranking'
import { Registro } from './screens/Registro'
import { Votacao } from './screens/Votacao'

function App() {
  return (
    <div className="mx-auto min-h-dvh max-w-app bg-paper-white">
      <Aviso />
      <Outlet />
      <ScrollRestoration />
    </div>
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
        { path: '*', element: <Navigate to="/" replace /> },
      ],
    },
  ])
