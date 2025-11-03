import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
// @ts-ignore: allow side-effect import for global CSS until proper typings (*.d.ts) are added
import './index.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
