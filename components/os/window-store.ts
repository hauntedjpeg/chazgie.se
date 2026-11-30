/**
 * Client-side window state, kept outside React so every part of the desktop
 * (windows, menubar, icons, search) reads the same snapshot through
 * useSyncExternalStore. Mutations only ever run in effects and event
 * handlers, so the module-level state never changes on the server.
 */

export type Rect = { x: number; y: number; width: number; height: number }

export type WindowEntry = {
  id: string
  title: string
  href: string
  /** A <Window> for this id is currently rendered by its route slot. */
  mounted: boolean
  open: boolean
  minimized: boolean
  maximized: boolean
}

export type WindowState = {
  entries: Readonly<Record<string, WindowEntry>>
  /** Stacking order, bottom to top. */
  order: readonly string[]
  rects: Readonly<Record<string, Rect>>
}

const RECTS_KEY = "os:window-rects"

/**
 * Runs before first paint (see InlineScript). Saved geometry lives in
 * localStorage, so the server renders every window at its default spot; this
 * pins each window to its saved one with an !important rule. A window stops
 * matching the rule once it renders from the browser's state (`data-placed`,
 * see Window), which already holds the same geometry, so nothing jumps.
 * Windows hydrate at different times (route slots stream), hence per window.
 */
export const windowRectsScript = `try{var r=JSON.parse(localStorage.getItem(${JSON.stringify(RECTS_KEY)})||"{}"),c="",k,v,n=function(x){return typeof x=="number"&&isFinite(x)};for(k in r){v=r[k];if(v&&n(v.x)&&n(v.y)&&n(v.width)&&n(v.height))c+='.os-window[data-window="'+CSS.escape(k)+'"]:not([data-placed]){--win-x:'+v.x+'px!important;--win-y:'+v.y+'px!important;--win-w:'+v.width+'px!important;--win-h:'+v.height+'px!important}'}if(c){var s=document.createElement("style");s.textContent=c;document.head.appendChild(s)}}catch(e){}`

const EMPTY: WindowState = { entries: {}, order: [], rects: {} }

function loadRects(): Record<string, Rect> {
  if (typeof window === "undefined") return {}
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(RECTS_KEY) ?? "{}"
    )
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, Rect>)
      : {}
  } catch {
    return {}
  }
}

function saveRects(rects: Record<string, Rect>) {
  try {
    window.localStorage.setItem(RECTS_KEY, JSON.stringify(rects))
  } catch {
    // Storage can be full or blocked; positions just won't persist.
  }
}

let state: WindowState = { ...EMPTY, rects: loadRects() }
/** A pathname whose next arrival should not auto-open its window. */
let suppressedPath: string | null = null
const listeners = new Set<() => void>()

function set(next: WindowState) {
  state = next
  for (const listener of listeners) listener()
}

function raise(order: readonly string[], id: string) {
  return [...order.filter((other) => other !== id), id]
}

function update(id: string, patch: Partial<WindowEntry>) {
  const entry = state.entries[id]
  if (!entry) return
  set({ ...state, entries: { ...state.entries, [id]: { ...entry, ...patch } } })
}

export const isVisible = (entry: WindowEntry | undefined) =>
  !!entry && entry.mounted && entry.open && !entry.minimized

/** Visible windows, bottom to top. */
export function visibleIds(s: WindowState): string[] {
  return s.order.filter((id) => isVisible(s.entries[id]))
}

/** The top visible window: the one the URL points at. */
export function topId(s: WindowState): string | null {
  return visibleIds(s).at(-1) ?? null
}

export const windowStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  get: () => state,
  getServer: () => EMPTY,

  /** A window's route slot rendered it. New windows open if `open`. */
  mount(id: string, meta: { title: string; href: string }, open: boolean) {
    const entry = state.entries[id]
    if (entry) {
      if (
        entry.mounted &&
        entry.title === meta.title &&
        entry.href === meta.href
      )
        return
      update(id, { ...meta, mounted: true })
      return
    }
    set({
      ...state,
      entries: {
        ...state.entries,
        [id]: {
          id,
          ...meta,
          mounted: true,
          open,
          minimized: false,
          maximized: false,
        },
      },
      order: open ? raise(state.order, id) : [id, ...state.order],
    })
  },

  unmount(id: string) {
    update(id, { mounted: false })
  },

  /** Open (or restore) a window and bring it to the front. */
  open(id: string) {
    const entry = state.entries[id]
    const top = state.order.at(-1) === id
    if (entry?.open && !entry.minimized && top) return
    set({
      ...state,
      entries: {
        ...state.entries,
        [id]: {
          id,
          title: entry?.title ?? "",
          href: entry?.href ?? "",
          mounted: entry?.mounted ?? false,
          open: true,
          minimized: false,
          maximized: entry?.maximized ?? false,
        },
      },
      order: raise(state.order, id),
    })
  },

  /** Close a window. Works before it mounts, so a route can arrive closed. */
  close(id: string) {
    const entry = state.entries[id]
    if (entry) {
      update(id, { open: false, minimized: false })
      return
    }
    set({
      ...state,
      entries: {
        ...state.entries,
        [id]: {
          id,
          title: "",
          href: "",
          mounted: false,
          open: false,
          minimized: false,
          maximized: false,
        },
      },
    })
  },

  minimize(id: string) {
    update(id, { minimized: true })
  },

  toggleMaximized(id: string) {
    const entry = state.entries[id]
    if (entry) update(id, { maximized: !entry.maximized })
  },

  /** Save new geometry for one or more windows. Un-maximizes them. */
  setRects(rects: Record<string, Rect>) {
    const entries = { ...state.entries }
    for (const id of Object.keys(rects)) {
      const entry = entries[id]
      if (entry?.maximized) entries[id] = { ...entry, maximized: false }
    }
    const next = { ...state.rects, ...rects }
    saveRects(next)
    set({ ...state, entries, rects: next })
  },

  /** Send the bottom visible window to the top. */
  cycle() {
    const [bottom] = visibleIds(state)
    if (bottom) set({ ...state, order: raise(state.order, bottom) })
  },

  suppress(path: string | null) {
    suppressedPath = path
  },

  /** True (once) when this pathname arrival should not open its window. */
  consumeSuppressed(path: string) {
    if (suppressedPath !== path) {
      suppressedPath = null
      return false
    }
    suppressedPath = null
    return true
  },
}
