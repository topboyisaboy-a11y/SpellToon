import { lazy } from 'react'
import { mayEnter, playedHere } from './family/store'

// Each address opens on its own, so a parent on mobile data never downloads the island just to read about it.
const Island = lazy(() => import('./App.tsx'))
const Door = lazy(() => import('./door/Door.tsx'))
const Landing = lazy(() => import('./parents/Landing.tsx'))
const Parents = lazy(() => import('./parents/Parents.tsx'))
const Privacy = lazy(() => import('./parents/Privacy.tsx'))
const Admin = lazy(() => import('./admin/Admin.tsx'))

const path = location.pathname.replace(/\/+$/, '') || '/'
/** The front door shows the landing page to someone new, and the island to a device that has played before. */
export const onIsland = path === '/play' || (path === '/' && playedHere())
export const Page = onIsland ? (mayEnter() ? Island : Door) : path === '/parents' ? Parents : path === '/privacy' ? Privacy : path === '/admin' ? Admin : Landing
/** The landing page keeps the title from index.html. */
export const title = onIsland ? 'SpellTune' : path === '/parents' ? 'For parents | SpellTune' : path === '/privacy' ? 'Privacy | SpellTune' : path === '/admin' ? 'Players | SpellTune' : null
