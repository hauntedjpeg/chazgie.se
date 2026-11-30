import { Window } from "@/components/os/window"
import { Container } from "@/components/site/container"
import { PageHeader } from "@/components/site/page-header"
import { ProjectGrid } from "@/components/site/project-card"
import { getProjects } from "@/lib/projects"

export default function ProjectsWindow() {
  const projects = getProjects()

  return (
    <Window id="projects" title="Projects" href="/projects">
      <Container className="flex flex-col gap-16 pt-10 pb-16 @3xl:pt-16">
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
    </Window>
  )
}
