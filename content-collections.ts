import { defineCollection, defineConfig } from "@content-collections/core"
import { compileMDX } from "@content-collections/mdx"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"
import { z } from "zod"

import { getPublicImageDimensions } from "./lib/image-dimensions"

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const projects = defineCollection({
  name: "projects",
  directory: "content/projects",
  include: "*.mdx",
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1).max(300),
    role: z.array(z.string().min(1)).min(1),
    company: z.string().optional(),
    year: z.number().int().min(1990).max(2100),
    cover: z.string().startsWith("/"),
    coverAlt: z.string().min(1),
    featured: z.boolean().default(false),
    order: z.number(),
    tags: z.array(z.string()).optional(),
    links: z
      .array(z.object({ label: z.string().min(1), href: z.url() }))
      .optional(),
    draft: z.boolean().optional(),
    content: z.string(),
  }),
  transform: async (document, context) => {
    const slug = document._meta.path
    if (!slugPattern.test(slug)) {
      throw new Error(
        `Invalid project filename "${document._meta.filePath}". Use lowercase-kebab-case.mdx`
      )
    }

    const mdx = await compileMDX(context, document, {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [rehypeSlug],
    })

    const { content: _content, ...frontmatter } = document

    return {
      ...frontmatter,
      slug,
      draft: document.draft ?? false,
      coverSize: getPublicImageDimensions(document.cover),
      mdx,
    }
  },
})

export default defineConfig({
  content: [projects],
})
