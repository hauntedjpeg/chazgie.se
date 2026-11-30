/**
 * Every kind of window. Welcome, About, Projects and Not found have one window
 * each; every case study opens its own window, with the id `project:<slug>`.
 */
export type WindowKind =
  "welcome" | "about" | "projects" | "project" | "not-found"

export type WindowSpec = {
  id: WindowKind
  /** Fallback title, until the window mounts and reports its own. */
  title: string
  /** Default size in px, clamped to the desktop. */
  width: number
  height: number
  /** Step in the default cascade, so first-open windows don't stack exactly. */
  cascade: number
}

export const windowSpecs: Record<WindowKind, WindowSpec> = {
  welcome: {
    id: "welcome",
    title: "Welcome",
    width: 920,
    height: 720,
    cascade: 0,
  },
  about: { id: "about", title: "About", width: 760, height: 760, cascade: 1 },
  projects: {
    id: "projects",
    title: "Projects",
    width: 1040,
    height: 760,
    cascade: 2,
  },
  project: {
    id: "project",
    title: "Case study",
    width: 1120,
    height: 820,
    cascade: 3,
  },
  "not-found": {
    id: "not-found",
    title: "Not found",
    width: 600,
    height: 440,
    cascade: 4,
  },
}

/** The window id for a case study. */
export const projectWindowId = (slug: string) => `project:${slug}`

/** The case-study slug in a pathname, if it is one. */
export function projectSlugFromPath(pathname: string): string | null {
  return /^\/projects\/([^/]+)\/?$/.exec(pathname)?.[1] ?? null
}

/** Which window a URL belongs to. */
export function windowIdForPath(pathname: string): string {
  const path = pathname.replace(/\/+$/, "") || "/"
  if (path === "/") return "welcome"
  if (path === "/about") return "about"
  if (path === "/projects") return "projects"
  const slug = projectSlugFromPath(path)
  if (slug) return projectWindowId(slug)
  return "not-found"
}

/** Size and cascade defaults for a window id. */
export function specFor(id: string): WindowSpec {
  if (id.startsWith("project:")) return windowSpecs.project
  return windowSpecs[id as WindowKind] ?? windowSpecs.welcome
}

/** The pathname part of an internal href. */
export function pathOf(href: string): string {
  return href.split(/[?#]/)[0] || "/"
}
