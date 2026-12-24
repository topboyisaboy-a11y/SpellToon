import { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { onIsland, Page, title } from './pages'

// after an update an open page may ask for a file that is gone: load the new version, once
addEventListener('vite:preloadError', (event) => {
  if (sessionStorage.getItem('spelltune-reloaded')) return
  sessionStorage.setItem('spelltune-reloaded', '1')
  event.preventDefault()
  location.reload()
})

document.documentElement.classList.toggle('is-page', !onIsland)
if (title) document.title = title

createRoot(document.getElementById('root')!).render(
  <Suspense fallback={<div className="boot"><b>SPELLTUNE</b><span>{onIsland ? 'Getting your island ready…' : 'One moment…'}</span></div>}>
    <Page />
  </Suspense>,
)
