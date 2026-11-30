"use client"

import { useEffect, useMemo, useSyncExternalStore } from "react"
import { usePathname, useRouter } from "next/navigation"

import { pathOf, specFor, windowIdForPath } from "./window-registry"
import { topId, visibleIds, windowStore, type Rect } from "./window-store"

export function useWindowState() {
  return useSyncExternalStore(
    windowStore.subscribe,
    windowStore.get,
    windowStore.getServer
  )
}

/**
 * The focused (top) window. Until any window has registered (on the server
 * and at first paint) it's the window the URL points at.
 */
export function useFocusedWindowId(): string | null {
  const state = useWindowState()
  const pathname = usePathname()
  return state.order.length ? topId(state) : windowIdForPath(pathname)
}

function desktopSize() {
  const el = document.getElementById("desktop")
  return el ? { width: el.clientWidth, height: el.clientHeight } : null
}

/**
 * Window actions. The URL always names the top window, so anything that
 * changes which window is on top also moves the URL there.
 */
export function useWindowActions() {
  const router = useRouter()
  const pathname = usePathname()

  return useMemo(() => {
    /** Point the URL at the top window if it changed. */
    const sync = (before: string | null) => {
      const state = windowStore.get()
      const top = topId(state)
      if (top === before) return
      if (top) {
        const href = state.entries[top]?.href
        if (href && pathOf(href) !== pathname) {
          router.replace(href, { scroll: false })
        }
      } else if (pathname !== "/") {
        // Nothing left open: show the bare desktop without reopening Welcome.
        windowStore.close("welcome")
        windowStore.suppress("/")
        router.replace("/", { scroll: false })
      }
    }

    const act = (change: () => void) => {
      const before = topId(windowStore.get())
      change()
      sync(before)
    }

    return {
      /** Open the window for an internal href and focus it. */
      open(href: string) {
        const path = pathOf(href)
        const id = windowIdForPath(path)
        const entry = windowStore.get().entries[id]
        windowStore.suppress(null)
        // Same content already loaded: show it now. Otherwise the route change
        // opens it once the new content renders, so stale content never shows.
        if (entry?.href === href || path === pathname) windowStore.open(id)
        if (path !== pathname) router.push(href, { scroll: false })
      },
      focus: (id: string) => act(() => windowStore.open(id)),
      close: (id: string) => act(() => windowStore.close(id)),
      minimize: (id: string) => act(() => windowStore.minimize(id)),
      toggleZoom: (id: string) => windowStore.toggleMaximized(id),
      cycle: () => act(() => windowStore.cycle()),
      closeAll: () =>
        act(() => {
          for (const id of visibleIds(windowStore.get())) windowStore.close(id)
        }),

      /** Stack visible windows from the top-left, keeping their order. */
      cascade() {
        const size = desktopSize()
        if (!size) return
        const ids = visibleIds(windowStore.get())
        const step = 32
        const rects: Record<string, Rect> = {}
        ids.forEach((id, index) => {
          const spec = specFor(id)
          const room = step * (ids.length - 1)
          rects[id] = {
            x: 24 + index * step,
            y: 8 + index * step,
            width: Math.min(spec.width, size.width - 48 - room),
            height: Math.min(spec.height, size.height - 24 - room),
          }
        })
        windowStore.setRects(rects)
      },

      /** Lay visible windows out in an even grid. */
      tile() {
        const size = desktopSize()
        if (!size) return
        const ids = visibleIds(windowStore.get())
        if (!ids.length) return
        const gap = 8
        const cols = Math.ceil(Math.sqrt(ids.length))
        const rows = Math.ceil(ids.length / cols)
        const width = (size.width - gap * (cols + 1)) / cols
        const height = (size.height - gap * rows) / rows
        const rects: Record<string, Rect> = {}
        ids.forEach((id, index) => {
          const col = index % cols
          const row = Math.floor(index / cols)
          rects[id] = {
            x: Math.round(gap + col * (width + gap)),
            y: Math.round(row * (height + gap)),
            width: Math.floor(width),
            height: Math.floor(height),
          }
        })
        windowStore.setRects(rects)
      },
    }
  }, [router, pathname])
}

export type WindowActions = ReturnType<typeof useWindowActions>

const keyCodes: Record<string, string> = {
  w: "KeyW",
  m: "KeyM",
  z: "KeyZ",
  "`": "Backquote",
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable='true']")

/**
 * Keeps the window stack in step with the URL, and owns the window keyboard
 * shortcuts. Browsers reserve ⌘W/⌘M, so these use ⌥ (Alt) instead.
 */
export function WindowManager() {
  const pathname = usePathname()
  const actions = useWindowActions()

  // Arriving at a URL (link, back/forward, typed) opens and raises its window.
  useEffect(() => {
    if (windowStore.consumeSuppressed(pathname)) return
    windowStore.open(windowIdForPath(pathname))
  }, [pathname])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.metaKey || event.ctrlKey) return
      if (event.defaultPrevented || isTyping(event.target)) return
      const top = topId(windowStore.get())
      // `code` is layout-independent (⌥ changes `key` on macOS); fall back to
      // `key` for synthetic events that leave `code` empty.
      switch (event.code || keyCodes[event.key.toLowerCase()]) {
        case "KeyW":
          if (top) actions.close(top)
          break
        case "KeyM":
          if (top) actions.minimize(top)
          break
        case "KeyZ":
          if (top) actions.toggleZoom(top)
          break
        case "Backquote":
          actions.cycle()
          break
        default:
          return
      }
      event.preventDefault()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [actions])

  return null
}

/** Labels for the shortcuts above, shown in menus. */
export const windowShortcuts = {
  close: "⌥W",
  minimize: "⌥M",
  zoom: "⌥Z",
  cycle: "⌥`",
} as const
