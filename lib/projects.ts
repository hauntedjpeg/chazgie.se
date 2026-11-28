import { allProjects, type Project } from "content-collections"

export type { Project }

/** Drafts are visible in `next dev` only; every production build hides them. */
const showDrafts = process.env.NODE_ENV !== "production"

const byOrder = (a: Project, b: Project) =>
  a.order - b.order || b.year - a.year || a.title.localeCompare(b.title)

const published: readonly Project[] = allProjects
  .filter((project) => showDrafts || !project.draft)
  .toSorted(byOrder)

export function getProjects(): readonly Project[] {
  return published
}

export function getFeaturedProjects(): readonly Project[] {
  return published.filter((project) => project.featured)
}

export function getProject(slug: string): Project | undefined {
  return published.find((project) => project.slug === slug)
}

export function getAdjacentProjects(slug: string): {
  prev: Project | undefined
  next: Project | undefined
} {
  const index = published.findIndex((project) => project.slug === slug)
  if (index === -1) return { prev: undefined, next: undefined }
  return { prev: published[index - 1], next: published[index + 1] }
}
