import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { IS_ARABIC, LANGUAGE, t } from './utils/i18n'

// The page language and direction: Arabic reads right to left, so the whole layout is mirrored
document.documentElement.lang = LANGUAGE
document.documentElement.dir = IS_ARABIC ? 'rtl' : 'ltr'
document.title = t('UniStay - Smart student housing for Lebanon')

// Starts React: puts <App /> inside the <div id="root"> of index.html
createRoot(document.getElementById('root')).render(
  // StrictMode only helps in development: it runs effects twice to show bugs early
  <StrictMode>
    <App />
  </StrictMode>,
)
