import { getProjects } from "@/lib/projects"

import { Container } from "./container"
import { SiteNav } from "./site-nav"

export function Header() {
  return (
    // Fixed over the desktop; only the nav pill takes pointer events, so the
    // space around it right-clicks through to the desktop menu.
    <header className="@container pointer-events-none fixed inset-x-0 top-0 z-40 flex h-menubar pt-3">
      <Container className="flex items-start justify-center *:pointer-events-auto">
        <SiteNav
          projects={getProjects().map(({ slug, title }) => ({ slug, title }))}
        />
      </Container>
    </header>
  )
}
