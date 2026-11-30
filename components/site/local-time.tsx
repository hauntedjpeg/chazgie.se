"use client"

import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

const MINUTE = 60_000

/** Re-renders on each minute boundary. */
function subscribe(onChange: () => void) {
  let interval: ReturnType<typeof setInterval> | undefined
  const timeout = setTimeout(
    () => {
      onChange()
      interval = setInterval(onChange, MINUTE)
    },
    MINUTE - (Date.now() % MINUTE)
  )

  return () => {
    clearTimeout(timeout)
    clearInterval(interval)
  }
}

// Snapshot is the current minute, so it stays stable between ticks.
const getSnapshot = () => Math.floor(Date.now() / MINUTE)
// The visitor's clock is only known in the browser.
const getServerSnapshot = () => null

const formatter = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
})

/** The visitor's current local time, from the browser. */
export function LocalTime({ className }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  if (minute === null) {
    // Reserve space so the bar doesn't shift on hydration.
    return (
      <span aria-hidden className={cn("invisible", className)}>
        0:00 AM
      </span>
    )
  }

  const date = new Date(minute * MINUTE)
  return (
    <time
      dateTime={date.toISOString()}
      className={cn("tabular-nums", className)}
    >
      {formatter.format(date)}
    </time>
  )
}
