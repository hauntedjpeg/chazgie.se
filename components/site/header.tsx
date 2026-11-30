import { getProjects } from "@/lib/projects"

import { Container } from "./container"
import { SiteNav } from "./site-nav"

export function Header() {
  return (
    <header className="sticky top-0 z-40 py-4">
      <Container>
        <SiteNav
          projects={getProjects().map(({ slug, title }) => ({ slug, title }))}
        />
      </Container>
    </header>
  )
}
