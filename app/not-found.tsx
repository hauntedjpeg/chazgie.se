import { SiArrowLeft } from "stera-icons"

import { Window } from "@/components/os/window"
import { ButtonLink } from "@/components/site/button-link"
import { Container } from "@/components/site/container"
import { PageHeader } from "@/components/site/page-header"

export default function NotFound() {
  return (
    <Window id="not-found" title="Not found" href="" forceOpen>
      <Container className="flex flex-col gap-8 pt-10 pb-12">
        <PageHeader eyebrow="404" title="This page doesn’t exist.">
          <p>It may have moved, or the link might be wrong.</p>
        </PageHeader>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/" variant="brand">
            <SiArrowLeft data-icon="inline-start" />
            Back home
          </ButtonLink>
          <ButtonLink href="/projects" variant="outline">
            See the projects
          </ButtonLink>
        </div>
      </Container>
    </Window>
  )
}
