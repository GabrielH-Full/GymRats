import { createHashRouter, Navigate, Outlet, ScrollRestoration } from 'react-router'
import { Aviso } from './components/Aviso'
import { BarraInferior } from './components/BarraInferior'
import { Carregando } from './components/Estados'
import { BoasVindas } from './screens/BoasVindas'
import { Entrada } from './screens/Entrada'
import { Feed } from './screens/Feed'
import { Inicio } from './screens/Inicio'
import { Perfil } from './screens/Perfil'
import { Ranking } from './screens/Ranking'
import { Registro } from './screens/Registro'
import { Votacao } from './screens/Votacao'
import { DemoProvider } from './state/DemoContext'
import { useSessao } from './state/SessaoContext'
import { useApresentacao } from './state/useApresentacao'

function App() {
  return (
    <div className="mx-auto min-h-dvh max-w-app bg-paper-white">
      <Aviso />
      <Outlet />
      <ScrollRestoration />
    </div>
  )
}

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
  const { precisa } = useApresentacao()
  if (precisa) return <Navigate to="/boas-vindas" replace />
  return (
    <>
      <Outlet />
      <BarraInferior />
    </>
  )
}

export const criarRotas = () =>
  createHashRouter([
    {
      element: <App />,
      children: [
        { path: '/entrar', element: <Entrada /> },
        {
          element: <Protegida />,
          children: [
            { path: '/boas-vindas', element: <BoasVindas /> },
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
