import Image from "next/image"
import Link from "next/link"

import type { Project } from "@/lib/projects"
import { cn } from "@/lib/utils"

type ProjectCardProps = {
  project: Project
  /** Heading level for the card title, to keep page outlines correct. */
  headingLevel?: "h2" | "h3"
  preload?: boolean
  className?: string
}

/** The whole card is one link; the title is its accessible name. */
export function ProjectCard({
  project,
  headingLevel: Heading = "h3",
  preload = false,
  className,
}: ProjectCardProps) {
  return (
    <article
      className={cn("group/card relative flex flex-col gap-4", className)}
    >
      <div className="overflow-hidden rounded-2xl bg-surface-muted inset-ring inset-ring-border-subtle">
        <Image
          src={project.cover}
          alt={project.coverAlt}
          width={project.coverSize.width}
          height={project.coverSize.height}
          sizes="(min-width: 64rem) 34rem, (min-width: 48rem) 50vw, 100vw"
          preload={preload}
          className="aspect-[16/10] h-auto w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <Heading className="font-heading st-heading-sm text-ink">
            <Link
              href={`/projects/${project.slug}`}
              prefetch
              className="rounded-sm transition-colors group-hover/card:text-ink-brand after:absolute after:inset-0 after:rounded-2xl focus-visible:ring-0 focus-visible:after:ring-3 focus-visible:after:ring-ring-brand"
            >
              {project.title}
            </Link>
          </Heading>
          <span className="shrink-0 st-mono-sm text-ink-subtler">
            {project.year}
          </span>
        </div>
        <p className="st-body-md text-pretty text-ink-subtler">
          {project.summary}
        </p>
        <p className="st-label-sm text-ink-subtler">
          {project.role.join(" · ")}
          {project.draft ? " · Draft" : null}
        </p>
      </div>
    </article>
  )
}

export function ProjectGrid({
  projects,
  headingLevel,
}: {
  projects: readonly Project[]
  headingLevel?: "h2" | "h3"
}) {
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-14 @3xl:grid-cols-2">
      {projects.map((project, index) => (
        <li key={project.slug}>
          <ProjectCard
            project={project}
            headingLevel={headingLevel}
            preload={index < 2}
          />
        </li>
      ))}
    </ul>
  )
}
