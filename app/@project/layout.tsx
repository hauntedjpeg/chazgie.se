import { ProjectWindows } from "@/components/os/project-windows"
import { getProjects } from "@/lib/projects"

/**
 * Stays mounted while you move between case studies, so every case study you
 * open keeps a window of its own (see ProjectWindows).
 */
export default function ProjectSlotLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const projects = getProjects().map(({ slug, title }) => ({ slug, title }))
  return <ProjectWindows projects={projects}>{children}</ProjectWindows>
}
