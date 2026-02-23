import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './i18n/config'
import { Toaster } from 'sonner'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Toaster
      position="bottom-right"
      toastOptions={{
        className: 'glass-card border-white/10 text-foreground',
        duration: 3000,
      }}
      theme="system"
      richColors
    />
    <App />
  </React.StrictMode>,
)
