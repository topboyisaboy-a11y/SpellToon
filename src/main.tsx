import { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './offline/install' // hears the browser's offer to install, which comes early
import { onIsland, Page, title } from './pages'

// after an update an open page may ask for a file that is gone: load the new version, once
addEventListener('vite:preloadError', (event) => {
  if (sessionStorage.getItem('spelltune-reloaded')) return
  sessionStorage.setItem('spelltune-reloaded', '1')
  event.preventDefault()
  location.reload()
})

// the opening picture starts on its way while the island's code is still coming
if (onIsland) new Image().src = matchMedia('(max-aspect-ratio: 4/5)').matches ? '/opening/tall.webp' : '/opening/wide.webp'

document.documentElement.classList.toggle('is-page', !onIsland)
if (title) document.title = title

createRoot(document.getElementById('root')!).render(
  <Suspense fallback={<div className="boot"><img src="/brand/spelltune.svg" width="270" height="70" alt="SpellTune" /></div>}>
    <Page />
  </Suspense>,
)
