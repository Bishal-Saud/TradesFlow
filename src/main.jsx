import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <Toaster toastOptions={{
    style: {
      background: '#111827', // Gray-900
      color: '#fff',
      border: '1px solid #1f2937', // Gray-800
    },
    success: {
      iconTheme: {
        primary: '#10b981', // Green-500
        secondary: '#fff',
      },
    },
  }} position="top-right" reverseOrder={false} />
    <App />
  </BrowserRouter>
)
