import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { SiArrowLeft, SiArrowRight, SiArrowUpRight } from "stera-icons"

import { MdxBody } from "@/components/mdx/mdx-components"
import { Container } from "@/components/site/container"
import { Badge } from "@/components/ui/badge"
import { getAdjacentProjects, getProject, getProjects } from "@/lib/projects"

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
 * `params` is URL data, so it can't be part of the shared App Shell. The body
 * sits behind Suspense; links into case studies use prefetch={true}, so the
 * (fully static) page arrives before the click and the fallback rarely shows.
 */
export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<ProjectFallback />}>
      <Project params={params} />
    </Suspense>
  )
}

function ProjectFallback() {
  return (
    <div aria-busy="true" className="min-h-[80vh] pt-12 md:pt-20">
      <Container className="flex flex-col gap-6">
        <span className="sr-only">Loading case study…</span>
        <div className="h-5 w-24 rounded-md bg-surface-muted" />
        <div className="h-16 w-2/3 rounded-xl bg-surface-muted" />
        <div className="aspect-16/10 w-full rounded-3xl bg-surface-muted" />
      </Container>
    </div>
  )
}

async function Project({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const { prev, next } = getAdjacentProjects(project.slug)

  const meta = [
    { label: "Role", value: project.role.join(", ") },
    project.company ? { label: "Company", value: project.company } : null,
    { label: "Year", value: String(project.year) },
  ].filter((item) => item !== null)

  return (
    <article className="pt-12 md:pt-20">
      <Container className="flex flex-col gap-10">
        <Link
          href="/projects"
          className="inline-flex w-fit items-center gap-1.5 st-label-md-medium text-ink-subtler transition-colors hover:text-ink"
        >
          <SiArrowLeft className="size-4" />
          All projects
        </Link>

        <header className="flex flex-col gap-8">
          <div className="flex max-w-4xl flex-col gap-5">
            {project.draft ? (
              <Badge variant="warning" className="w-fit">
                Draft: hidden in production
              </Badge>
            ) : null}
            <h1 className="font-heading st-display-lg text-balance text-ink md:st-hero-sm">
              {project.title}
            </h1>
            <p className="st-heading-sm font-sans text-pretty text-ink-subtle">
              {project.summary}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-t border-border-subtle pt-6 sm:grid-cols-4">
            {meta.map((item) => (
              <div key={item.label} className="flex flex-col gap-1">
                <dt className="st-label-sm text-ink-subtler">{item.label}</dt>
                <dd className="st-label-md-medium text-ink">{item.value}</dd>
              </div>
            ))}
            {project.links?.length ? (
              <div className="flex flex-col gap-1">
                <dt className="st-label-sm text-ink-subtler">Links</dt>
                <dd>
                  <ul className="flex flex-col gap-1">
                    {project.links.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 st-label-md-medium text-ink underline decoration-border-bold underline-offset-3 hover:text-ink-brand"
                        >
                          {link.label}
                          <SiArrowUpRight className="size-3.5" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ) : null}
          </dl>

          {project.tags?.length ? (
            <ul className="flex flex-wrap gap-2" aria-label="Tags">
              {project.tags.map((tag) => (
                <li key={tag}>
                  <Badge variant="outline" size="lg">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </header>

        <Image
          src={project.cover}
          alt={project.coverAlt}
          width={project.coverSize.width}
          height={project.coverSize.height}
          sizes="(min-width: 72rem) 68rem, 100vw"
          preload
          className="h-auto w-full rounded-3xl bg-surface-muted"
        />
      </Container>

      <div className="mt-16 md:mt-24">
        <MdxBody code={project.mdx} />
      </div>

      {prev || next ? (
        <Container className="mt-24">
          <nav
            aria-label="More projects"
            className="grid gap-4 border-t border-border-subtle pt-10 sm:grid-cols-2"
          >
            {prev ? (
              <AdjacentLink
                href={`/projects/${prev.slug}`}
                direction="Previous"
                title={prev.title}
              />
            ) : (
              <span aria-hidden="true" />
            )}
            {next ? (
              <AdjacentLink
                href={`/projects/${next.slug}`}
                direction="Next"
                title={next.title}
              />
            ) : null}
          </nav>
        </Container>
      ) : null}
    </article>
  )
}

function AdjacentLink({
  href,
  direction,
  title,
}: {
  href: string
  direction: "Previous" | "Next"
  title: string
}) {
  const isNext = direction === "Next"
  return (
    <Link
      href={href}
      prefetch
      rel={isNext ? "next" : "prev"}
      className={`group/adjacent flex flex-col gap-1 rounded-2xl p-5 inset-ring inset-ring-border-subtle transition-colors hover:bg-surface-hover ${isNext ? "items-end text-right sm:col-start-2" : ""}`}
    >
      <span className="inline-flex items-center gap-1 st-label-sm text-ink-subtler">
        {isNext ? null : <SiArrowLeft className="size-3.5" />}
        {direction} project
        {isNext ? <SiArrowRight className="size-3.5" /> : null}
      </span>
      <span className="font-heading st-heading-sm text-ink group-hover/adjacent:text-ink-brand">
        {title}
      </span>
    </Link>
  )
}
