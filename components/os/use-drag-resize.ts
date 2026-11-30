"use client"

import { useCallback, type PointerEvent, type RefObject } from "react"

import type { Rect } from "./window-store"

export type ResizeEdge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"
type Mode = "move" | ResizeEdge

export const MIN_WIDTH = 320
export const MIN_HEIGHT = 220
/** How much of a window must stay on the desktop when dragged. */
const KEEP_VISIBLE = 96
const TITLE_BAR = 44

/** Gap a snapped window keeps from the desktop's edge. */
const SNAP_GAP = 4
/** How close (in px) an edge has to come to its snap position to snap. */
const SNAP_DISTANCE = 6

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

/**
 * Snaps a window's span along one axis to whichever desktop edge it's
 * nearest, SNAP_GAP in from it. Drag past the snap zone to move freely.
 */
function snap(start: number, size: number, limit: number) {
  const near = SNAP_GAP
  const far = limit - SNAP_GAP - size
  const toNear = Math.abs(start - near)
  const toFar = Math.abs(start - far)
  if (toNear <= SNAP_DISTANCE && toNear <= toFar) return near
  if (toFar <= SNAP_DISTANCE) return far
  return start
}

function nextRect(
  mode: Mode,
  start: Rect,
  dx: number,
  dy: number,
  bounds: { width: number; height: number }
): Rect {
  if (mode === "move") {
    return {
      ...start,
      x: clamp(
        snap(start.x + dx, start.width, bounds.width),
        KEEP_VISIBLE - start.width,
        bounds.width - KEEP_VISIBLE
      ),
      // Never under the menubar, never so low the title bar is lost.
      y: clamp(
        snap(start.y + dy, start.height, bounds.height),
        0,
        bounds.height - TITLE_BAR
      ),
    }
  }

  let { x, y, width, height } = start
  if (mode.includes("e")) {
    width = clamp(start.width + dx, MIN_WIDTH, bounds.width - start.x)
  }
  if (mode.includes("w")) {
    x = clamp(
      start.x + dx,
      Math.min(0, start.x),
      start.x + start.width - MIN_WIDTH
    )
    width = start.width + (start.x - x)
  }
  if (mode.includes("s")) {
    height = clamp(start.height + dy, MIN_HEIGHT, bounds.height - start.y)
  }
  if (mode.includes("n")) {
    y = clamp(start.y + dy, 0, start.y + start.height - MIN_HEIGHT)
    height = start.height + (start.y - y)
  }
  return { x, y, width, height }
}

/** Final geometry, as the CSS variables .os-window reads. */
function apply(el: HTMLElement, rect: Rect) {
  el.style.setProperty("--win-x", `${rect.x}px`)
  el.style.setProperty("--win-y", `${rect.y}px`)
  el.style.setProperty("--win-w", `${rect.width}px`)
  el.style.setProperty("--win-h", `${rect.height}px`)
}

/**
 * Mid-drag geometry. Position goes through `transform`, which the compositor
 * handles without layout or repaint; only a resize touches width/height.
 */
function preview(el: HTMLElement, start: Rect, rect: Rect) {
  el.style.transform = `translate3d(${rect.x - start.x}px, ${rect.y - start.y}px, 0)`
  if (rect.width !== start.width) el.style.width = `${rect.width}px`
  if (rect.height !== start.height) el.style.height = `${rect.height}px`
}

function clearPreview(el: HTMLElement) {
  el.style.transform = ""
  el.style.width = ""
  el.style.height = ""
  el.style.willChange = ""
}

const desktopOnly = () => window.matchMedia("(width >= 48rem)").matches

/**
 * Pointer-driven move and resize. While dragging it previews straight on the
 * element on every pointer move; React state only changes on release.
 */
export function useDragResize(
  ref: RefObject<HTMLElement | null>,
  { disabled, onCommit }: { disabled?: boolean; onCommit: (rect: Rect) => void }
) {
  return useCallback(
    (event: PointerEvent<HTMLElement>, mode: Mode) => {
      if (disabled || event.button !== 0 || !desktopOnly()) return
      const el = ref.current
      const desktop = el?.offsetParent
      if (!el || !(desktop instanceof HTMLElement)) return

      event.preventDefault()
      const handle = event.currentTarget
      try {
        handle.setPointerCapture(event.pointerId)
      } catch {
        // The pointer is already gone (e.g. a synthetic event); no drag.
        return
      }

      const start: Rect = {
        x: el.offsetLeft,
        y: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      }
      const bounds = {
        width: desktop.clientWidth,
        height: desktop.clientHeight,
      }
      const origin = { x: event.clientX, y: event.clientY }
      let rect = start

      document.documentElement.dataset.windowDragging = mode
      el.style.willChange =
        mode === "move" ? "transform" : "transform, width, height"

      // Apply every move immediately: browsers already deliver pointermove
      // once per frame, so deferring to requestAnimationFrame would only add
      // a frame of lag between the pointer and the window.
      const onMove = (move: globalThis.PointerEvent) => {
        rect = nextRect(
          mode,
          start,
          move.clientX - origin.x,
          move.clientY - origin.y,
          bounds
        )
        preview(el, start, rect)
      }
      const onEnd = () => {
        handle.removeEventListener("pointermove", onMove)
        handle.removeEventListener("pointerup", onEnd)
        handle.removeEventListener("pointercancel", onEnd)
        delete document.documentElement.dataset.windowDragging
        // Swap the preview for the real geometry in the same frame, so the
        // window doesn't jump back before React re-renders.
        apply(el, rect)
        clearPreview(el)
        if (rect !== start) onCommit(rect)
      }

      handle.addEventListener("pointermove", onMove)
      handle.addEventListener("pointerup", onEnd)
      handle.addEventListener("pointercancel", onEnd)
    },
    [disabled, onCommit, ref]
  )
}
