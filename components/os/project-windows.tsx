"use client"

import { useLayoutEffect, useSyncExternalStore, type ReactNode } from "react"
import { usePathname } from "next/navigation"

import { Window } from "./window"
import { projectSlugFromPath, projectWindowId } from "./window-registry"

/**
 * Rendered case-study content, by slug. The @project route slot only ever
 * holds one page, so each case study's content is kept here once it loads,
 * and every opened case study gets a window of its own.
 */
let content: ReadonlyMap<string, ReactNode> = new Map()
const EMPTY: ReadonlyMap<string, ReactNode> = new Map()
const listeners = new Set<() => void>()

const contentStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  get: () => content,
  getServer: () => EMPTY,
  set(slug: string, node: ReactNode) {
    if (content.get(slug) === node) return
    content = new Map(content).set(slug, node)
    for (const listener of listeners) listener()
  },
}

/**
 * Wraps a case study's content in the @project page. It renders the content
 * in place until it's been saved, which covers server rendering and the
 * first paint; from then on ProjectWindows renders the saved copy.
 */
export function ProjectContent({
  slug,
  children,
}: {
  slug: string
  children: ReactNode
}) {
  // Layout effect: the swap to the saved copy happens before paint.
  useLayoutEffect(() => {
    contentStore.set(slug, children)
  }, [slug, children])
  return children
}

export type ProjectMeta = { slug: string; title: string }

/**
 * One window per case study opened this visit. The window for the URL's case
 * study shows the route slot (`children`) until its content is saved; every
 * other window shows saved content, so switching between case-study windows
 * never remounts one and each keeps its scroll position and state.
 */
export function ProjectWindows({
  projects,
  children,
}: {
  projects: readonly ProjectMeta[]
  children: ReactNode
}) {
  const pathname = usePathname()
  const saved = useSyncExternalStore(
    contentStore.subscribe,
    contentStore.get,
    contentStore.getServer
  )

  const titles = new Map(
    projects.map((project) => [project.slug, project.title])
  )
  const current = projectSlugFromPath(pathname)
  const slugs = [...saved.keys()]
  if (current && titles.has(current) && !saved.has(current)) slugs.push(current)

  return slugs.map((slug, index) => (
    <Window
      key={slug}
      id={projectWindowId(slug)}
      title={titles.get(slug) ?? "Case study"}
      href={`/projects/${slug}`}
      cascade={3 + index}
    >
      {saved.has(slug) ? saved.get(slug) : children}
    </Window>
  ))
}
