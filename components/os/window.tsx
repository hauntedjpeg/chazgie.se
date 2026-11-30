"use client"

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type PointerEvent,
} from "react"
import { usePathname } from "next/navigation"
import { SiMaximize, SiMinus, SiX } from "stera-icons"

import { cn } from "@/lib/utils"

import { useDragResize, type ResizeEdge } from "./use-drag-resize"
import {
  useFocusedWindowId,
  useWindowActions,
  useWindowState,
  windowShortcuts,
} from "./window-manager"
import { specFor, windowIdForPath } from "./window-registry"
import { windowStore, type Rect } from "./window-store"

type WindowProps = {
  /** "welcome", "about", "projects", "not-found" or `project:<slug>`. */
  id: string
  title: string
  href: string
  /** Show even when the URL points at another window (used by 404). */
  forceOpen?: boolean
  /** Step in the default cascade; defaults to the window kind's. */
  cascade?: number
  children: React.ReactNode
}

/** Geometry as CSS variables; .os-window in globals.css turns them into layout. */
function geometry(
  id: string,
  cascade: number | undefined,
  rect: Rect | undefined
): CSSProperties {
  if (rect) {
    return {
      "--win-x": `${rect.x}px`,
      "--win-y": `${rect.y}px`,
      "--win-w": `${rect.width}px`,
      "--win-h": `${rect.height}px`,
    } as CSSProperties
  }
  // No saved geometry yet: a default the server can render too, centered in
  // the space left of the desktop icon column and cascaded per app.
  const spec = specFor(id)
  const offset = (cascade ?? spec.cascade) * 28
  const icons = "7rem"
  const width = `min(${spec.width}px, 100% - ${icons} - 2rem - ${offset}px)`
  return {
    "--win-w": width,
    "--win-h": `min(${spec.height}px, 100% - 1rem - ${offset}px)`,
    "--win-x": `calc((100% - ${icons} - ${width} + ${offset}px) / 2)`,
    "--win-y": `${8 + offset}px`,
  } as CSSProperties
}

const edges: [ResizeEdge, string][] = [
  ["n", "inset-x-3 -top-1 h-2 cursor-ns-resize"],
  ["s", "inset-x-3 -bottom-1 h-2 cursor-ns-resize"],
  ["e", "inset-y-3 -right-1 w-2 cursor-ew-resize"],
  ["w", "inset-y-3 -left-1 w-2 cursor-ew-resize"],
  ["nw", "-top-1 -left-1 size-4 cursor-nwse-resize"],
  ["se", "-right-1 -bottom-1 size-4 cursor-nwse-resize"],
  ["ne", "-top-1 -right-1 size-4 cursor-nesw-resize"],
  ["sw", "-bottom-1 -left-1 size-4 cursor-nesw-resize"],
]

/** Grey in background windows, colored when focused or hovered (like macOS). */
const lightColors = {
  danger:
    "group-data-focused/window:bg-surface-danger group-hover/lights:bg-surface-danger group-focus-within/lights:bg-surface-danger",
  warning:
    "group-data-focused/window:bg-surface-warning group-hover/lights:bg-surface-warning group-focus-within/lights:bg-surface-warning",
  success:
    "group-data-focused/window:bg-surface-success group-hover/lights:bg-surface-success group-focus-within/lights:bg-surface-success",
} as const

const onButton = (event: { target: EventTarget }) =>
  event.target instanceof Element && !!event.target.closest("button")

/**
 * A desktop window around one route's content. Hiding (close, minimize) uses
 * the `hidden` attribute, so the content keeps its state and scroll position.
 */
export function Window({
  id,
  title,
  href,
  forceOpen,
  cascade,
  children,
}: WindowProps) {
  const pathname = usePathname()
  const state = useWindowState()
  const focusedId = useFocusedWindowId()
  const actions = useWindowActions()
  const titleId = useId()
  const frameRef = useRef<HTMLElement>(null)

  const entry = state.entries[id]
  const defaultOpen = !!forceOpen || windowIdForPath(pathname) === id
  const visible = entry ? entry.open && !entry.minimized : defaultOpen
  const focused = visible && focusedId === id
  const maximized = !!entry?.maximized
  // Rendering from the browser's state (saved geometry included), not the
  // server snapshot used while hydrating. Releases windowRectsScript's rule.
  const placed = state !== windowStore.getServer()
  const z = Math.max(state.order.indexOf(id), 0)

  useEffect(() => {
    windowStore.mount(id, { title, href }, defaultOpen)
  }, [id, title, href, defaultOpen])
  useEffect(() => () => windowStore.unmount(id), [id])

  // Move keyboard focus into a window when it comes to the front, unless the
  // user already put it there (e.g. by clicking inside).
  const wasFocused = useRef(focused)
  useEffect(() => {
    const el = frameRef.current
    if (focused && !wasFocused.current && el) {
      if (!el.contains(document.activeElement))
        el.focus({ preventScroll: true })
    }
    wasFocused.current = focused
  }, [focused])

  const commit = useCallback(
    (rect: Rect) => windowStore.setRects({ [id]: rect }),
    [id]
  )
  const begin = useDragResize(frameRef, {
    disabled: maximized,
    onCommit: commit,
  })

  const onTitlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!onButton(event)) begin(event, "move")
  }

  return (
    <section
      ref={frameRef}
      aria-labelledby={titleId}
      tabIndex={-1}
      hidden={!visible}
      data-window={id}
      data-focused={focused || undefined}
      data-maximized={maximized || undefined}
      data-placed={placed || undefined}
      style={{
        ...geometry(
          id,
          cascade,
          entry?.maximized ? undefined : state.rects[id]
        ),
        zIndex: 10 + z,
      }}
      onPointerDownCapture={() => {
        if (!focused) actions.focus(id)
      }}
      className={cn(
        "os-window group/window flex flex-col bg-surface text-ink outline-none",
        "shadow-lg ring-1 ring-border forced-stroke data-focused:shadow-2xl md:rounded-2xl",
        "animate-in fade-in-0 zoom-in-[0.98]"
      )}
    >
      <div
        onPointerDown={onTitlePointerDown}
        onDoubleClick={(event) => {
          if (!onButton(event)) actions.toggleZoom(id)
        }}
        className="relative flex h-11 shrink-0 touch-none items-center border-b border-border-subtle px-2 select-none md:cursor-default"
      >
        <div className="group/lights relative z-10 flex items-center">
          <Light
            label={`Close ${title}`}
            shortcut={windowShortcuts.close}
            color={lightColors.danger}
            icon={SiX}
            onClick={() => actions.close(id)}
          />
          <Light
            label={`Minimize ${title}`}
            shortcut={windowShortcuts.minimize}
            color={lightColors.warning}
            icon={SiMinus}
            onClick={() => actions.minimize(id)}
            className="max-md:hidden"
          />
          <Light
            label={maximized ? `Restore ${title}` : `Zoom ${title}`}
            shortcut={windowShortcuts.zoom}
            color={lightColors.success}
            icon={SiMaximize}
            onClick={() => actions.toggleZoom(id)}
            className="max-md:hidden"
          />
        </div>
        <span
          id={titleId}
          className="pointer-events-none absolute inset-x-24 truncate text-center st-label-md-medium text-ink-subtler group-data-focused/window:text-ink"
        >
          {title}
        </span>
      </div>

      <div
        id={focused ? "main" : undefined}
        tabIndex={-1}
        className="@container min-h-0 flex-1 scroll-pt-6 overflow-auto overscroll-contain rounded-b-[inherit] outline-none"
      >
        {children}
      </div>

      {maximized
        ? null
        : edges.map(([edge, position]) => (
            <div
              key={edge}
              aria-hidden
              onPointerDown={(event) => begin(event, edge)}
              className={cn("absolute z-10 touch-none max-md:hidden", position)}
            />
          ))}
    </section>
  )
}

function Light({
  label,
  shortcut,
  color,
  icon: Icon,
  onClick,
  className,
}: {
  label: string
  shortcut: string
  color: string
  icon: React.ComponentType<{ className?: string }>
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-keyshortcuts={shortcut.replace("⌥", "Alt+")}
      title={`${label} (${shortcut})`}
      onClick={onClick}
      className={cn(
        "grid size-6 place-items-center rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
        className
      )}
    >
      <span
        className={cn(
          "grid size-3 place-items-center rounded-full bg-alpha-5 inset-ring inset-ring-alpha-3 forced-stroke",
          color
        )}
      >
        <Icon className="size-2 text-black/60 opacity-0 group-focus-within/lights:opacity-100 group-hover/lights:opacity-100 max-md:opacity-100" />
      </span>
    </button>
  )
}
