import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { getProject, getProjects } from "@/lib/projects"

export const ensureStatic = "navigation"

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  const url = `/projects/${project.slug}`
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
    },
    robots: project.draft ? { index: false, follow: false } : undefined,
  }
}

/**
 * The URL's owner: metadata, the OG image beside this file, and a real 404 for
 * unknown slugs. The window itself renders in the @project slot.
 */
export default function ProjectRoute({
  params,
}: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={null}>
      <ProjectExists params={params} />
    </Suspense>
  )
}

async function ProjectExists({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (!getProject(slug)) notFound()
  return null
}
