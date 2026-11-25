import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Starts React: puts <App /> inside the <div id="root"> of index.html
createRoot(document.getElementById('root')).render(
  // StrictMode only helps in development: it runs effects twice to show bugs early
  <StrictMode>
    <App />
  </StrictMode>,
)
