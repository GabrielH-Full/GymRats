import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import { criarRotas } from './rotas'
import { SessaoProvider } from './state/SessaoContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessaoProvider>
      <RouterProvider router={criarRotas()} />
    </SessaoProvider>
  </StrictMode>,
)
