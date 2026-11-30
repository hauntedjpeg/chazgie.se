import type { Metadata } from "next"

import { Container } from "@/components/site/container"
import { PageHeader } from "@/components/site/page-header"
import { ProjectGrid } from "@/components/site/project-card"
import { getProjects } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected product design and design systems case studies.",
  alternates: { canonical: "/projects" },
}

export default function ProjectsPage() {
  const projects = getProjects()

  return (
    <Container className="flex flex-col gap-16 pt-16 md:pt-24">
      <PageHeader title="Projects">
        <p>Case studies in product design, design systems and front-end.</p>
      </PageHeader>
      {projects.length > 0 ? (
        <ProjectGrid projects={projects} headingLevel="h2" />
      ) : (
        <p className="st-body-lg text-ink-subtler">
          Case studies are on the way.
        </p>
      )}
    </Container>
  )
}
