import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { StoreProvider } from './domain/store.tsx'
import { RouterProvider } from './ui/router.tsx'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <RouterProvider>
        <App />
      </RouterProvider>
    </StoreProvider>
  </StrictMode>,
)
