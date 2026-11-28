import type { MetadataRoute } from "next"

import { getProjects } from "@/lib/projects"
import { site } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/work`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.url}/about`, changeFrequency: "yearly", priority: 0.6 },
  ]

  const projects: MetadataRoute.Sitemap = getProjects().map((project) => ({
    url: `${site.url}/work/${project.slug}`,
    changeFrequency: "yearly",
    priority: 0.8,
  }))

  return [...pages, ...projects]
}
