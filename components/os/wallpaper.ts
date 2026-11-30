"use client"

import { useSyncExternalStore } from "react"

/** Desktop wallpapers. The CSS for each lives in app/globals.css (.os-desktop). */
export const wallpapers = [
  { value: "dawn", label: "Dawn" },
  { value: "dusk", label: "Dusk" },
  { value: "grid", label: "Grid" },
  { value: "plain", label: "Plain" },
] as const

export type Wallpaper = (typeof wallpapers)[number]["value"]

export const defaultWallpaper: Wallpaper = "dawn"
const STORAGE_KEY = "os:wallpaper"

/**
 * Runs before first paint (see InlineScript) so a saved wallpaper never
 * flashes the default first.
 */
export const wallpaperScript = `try{var w=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});if(w)document.documentElement.dataset.wallpaper=w}catch(e){}`

const listeners = new Set<() => void>()

const read = (): Wallpaper => {
  const value = document.documentElement.dataset.wallpaper
  return wallpapers.some((w) => w.value === value)
    ? (value as Wallpaper)
    : defaultWallpaper
}

export function setWallpaper(value: Wallpaper) {
  document.documentElement.dataset.wallpaper = value
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Not persisted; still applies for this visit.
  }
  for (const listener of listeners) listener()
}

export function useWallpaper(): Wallpaper | undefined {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    read,
    // Only the browser knows the saved choice.
    () => undefined
  )
}
