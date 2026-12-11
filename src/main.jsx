import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './ui/ui.css'
import './landing/landing.css'

const root = document.getElementById('root')
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
// The build prerenders this page into the HTML (build/prerender.js): hydrate it.
// In dev the root is empty, so render from scratch.
if (root.firstElementChild) ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)
