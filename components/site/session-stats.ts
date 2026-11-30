/**
 * Small, private, browser-only stats about the current visit, shown in the
 * clock popover. Nothing leaves the visitor's machine.
 *
 * - The session lives in sessionStorage, so it survives reloads in the same
 *   tab and starts over in a new one.
 * - The visit count lives in localStorage and goes up once per session.
 */

const SESSION_START = "chazgiese:session-start"
const SESSION_TRAVEL = "chazgiese:cursor-travel"
const VISITS = "chazgiese:visits"

/** CSS pixels are 1/96 of an inch. */
const CM_PER_PX = 2.54 / 96

type Stats = { startedAt: number; visit: number; travelPx: number }

let stats: Stats | null = null
let last: { x: number; y: number } | null = null

function read(storage: Storage, key: string) {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

function write(storage: Storage, key: string, value: string) {
  try {
    storage.setItem(key, value)
  } catch {
    // Private mode or storage disabled; stats just won't persist.
  }
}

function load(): Stats {
  const storedStart = Number(read(sessionStorage, SESSION_START))
  const isNewSession = !storedStart
  const startedAt = storedStart || Date.now()
  let visit = Number(read(localStorage, VISITS)) || 0

  if (isNewSession) {
    visit += 1
    write(sessionStorage, SESSION_START, String(startedAt))
    write(localStorage, VISITS, String(visit))
  }

  return {
    startedAt,
    visit: Math.max(visit, 1),
    travelPx: Number(read(sessionStorage, SESSION_TRAVEL)) || 0,
  }
}

const save = () => {
  if (stats) write(sessionStorage, SESSION_TRAVEL, String(stats.travelPx))
}

function onPointerMove(event: PointerEvent) {
  if (!stats || event.pointerType !== "mouse") return
  if (last)
    stats.travelPx += Math.hypot(event.clientX - last.x, event.clientY - last.y)
  last = { x: event.clientX, y: event.clientY }
}

// Leaving the window breaks the path; don't draw a line across the gap.
const onPointerLeave = () => {
  last = null
}

const onVisibilityChange = () => {
  if (document.visibilityState === "hidden") save()
}

let listeners = 0

/** Starts tracking for the life of the page. Returns a cleanup. */
export function trackSession() {
  stats ??= load()
  if (listeners++ === 0) {
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onPointerLeave)
    document.addEventListener("visibilitychange", onVisibilityChange)
    window.addEventListener("pagehide", save)
  }
  return () => {
    if (--listeners > 0) return
    save()
    window.removeEventListener("pointermove", onPointerMove)
    document.documentElement.removeEventListener("pointerleave", onPointerLeave)
    document.removeEventListener("visibilitychange", onVisibilityChange)
    window.removeEventListener("pagehide", save)
  }
}

export function getSessionStats() {
  stats ??= load()
  return {
    startedAt: stats.startedAt,
    visit: stats.visit,
    travelCm: stats.travelPx * CM_PER_PX,
  }
}

/* Formatting */

export function formatDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h) return `${h}h ${m}m`
  if (m) return `${m}m ${s}s`
  return `${s}s`
}

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 })

export function formatDistance(cm: number) {
  if (cm < 100) return `${Math.round(cm)} cm`
  if (cm < 100_000) return `${number.format(cm / 100)} m`
  return `${number.format(cm / 100_000)} km`
}

/** A sense of scale for the cursor's trip. */
export function distanceComparison(cm: number) {
  const scales = [
    { label: "Brooklyn Bridges", size: 182_500 },
    { label: "subway cars", size: 1_830 },
    { label: "bananas", size: 18 },
  ]
  // The largest unit the cursor has covered at least once.
  const scale = scales.find((s) => cm >= s.size * 1.5)
  if (!scale) return null
  return `≈ ${number.format(cm / scale.size)} ${scale.label}`
}

const ordinals = new Intl.PluralRules("en-US", { type: "ordinal" })
const suffixes = { one: "st", two: "nd", few: "rd", other: "th" } as Record<
  string,
  string
>

export const ordinal = (n: number) => `${n}${suffixes[ordinals.select(n)]}`
