import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'


import SudokuGame from './SudokuGame.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SudokuGame />
  </StrictMode>,
)
