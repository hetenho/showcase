import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { ShowcaseRouterProvider } from './showcase/router.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ShowcaseRouterProvider />
  </StrictMode>,
)
