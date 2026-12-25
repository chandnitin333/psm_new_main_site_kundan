import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initThemeColor } from './utils/themeColor'
import { initBranding } from './utils/branding'
import { initFyConfig } from './utils/fyConfig'
import { markInApp } from './utils/inApp'

// apply the admin-set accent colour + branding (name/fonts) — cached, fetched, polled
initThemeColor()
initBranding()
initFyConfig()
markInApp() // Android app: native header/menu, website only shows the page

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
