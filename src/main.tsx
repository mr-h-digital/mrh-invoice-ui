import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import App from './App.tsx'
import { AppearanceProvider } from './providers/AppearanceProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppearanceProvider>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </AppearanceProvider>
  </StrictMode>,
)
