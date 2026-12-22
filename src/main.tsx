import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import { criarRotas } from './rotas'
import { DemoProvider } from './state/DemoContext'

// Quem abre o link puro começa pela Entrada; links com rota abrem direto nela.
if (!window.location.hash) window.history.replaceState(null, '', '#/entrar')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoProvider>
      <RouterProvider router={criarRotas()} />
    </DemoProvider>
  </StrictMode>,
)
