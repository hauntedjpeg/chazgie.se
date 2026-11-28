import { ImageResponse } from "next/og"

import { getProject, getProjects } from "@/lib/projects"
import { OgFrame, ogSize, publicImageDataUrl } from "@/lib/og"
import { site } from "@/lib/site"

export const alt = "Case study title card by Chaz Giese"
export const size = ogSize
export const contentType = "image/png"

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }))
}

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) {
    return new ImageResponse(
      <OgFrame eyebrow={site.name} title="Not found" footer={site.url} />,
      size
    )
  }

  return new ImageResponse(
    <OgFrame
      eyebrow={[project.company, String(project.year)]
        .filter(Boolean)
        .join(" · ")}
      title={project.title}
      footer={`${site.name} · ${project.role.join(", ")}`}
      background={publicImageDataUrl(project.cover)}
    />,
    size
  )
}
