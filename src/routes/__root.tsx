import { createRootRoute } from '@tanstack/react-router'
import { NotFound } from '../components/NotFound'
import { SiteShell } from '../components/SiteShell'

export const Route = createRootRoute({
  component: SiteShell,
  notFoundComponent: NotFound,
})

