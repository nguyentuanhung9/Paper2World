import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Shell } from './lab/Shell'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Shell />
  </StrictMode>,
)
