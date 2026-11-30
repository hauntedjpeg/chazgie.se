import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected product design and design systems case studies.",
  alternates: { canonical: "/projects" },
}

/** Owns the URL and metadata; the window renders in the @projects slot. */
export default function ProjectsRoute() {
  return null
}
