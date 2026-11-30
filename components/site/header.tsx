import { getProjects } from "@/lib/projects"

import { Container } from "./container"
import { SiteNav } from "./site-nav"

export function Header() {
  return (
    // Fixed over the desktop; only the bar itself takes pointer events.
    <header className="@container pointer-events-none fixed inset-x-0 top-0 z-40 flex h-menubar pt-3">
      <Container className="pointer-events-auto flex items-start justify-center">
        <SiteNav
          projects={getProjects().map(({ slug, title }) => ({ slug, title }))}
        />
      </Container>
    </header>
  )
}
