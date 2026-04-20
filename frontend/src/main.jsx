import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { configureBoneyard } from 'boneyard-js/react'

// Configure boneyard globally for the dark theme
configureBoneyard({
  color:     'rgba(255,255,255,0.06)',
  darkColor: 'rgba(255,255,255,0.06)',
  animate:   'shimmer',
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
