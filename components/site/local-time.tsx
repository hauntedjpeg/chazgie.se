"use client"

import { useEffect, useState, useSyncExternalStore } from "react"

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

/** What the server renders, and where the count-up starts. */
const PLACEHOLDER = "0:00 MM"
/** The count-up never takes longer than this… */
const MAX_DURATION = 900
/** …and never ticks slower than this. */
const MAX_TICK = 45

type Part = Intl.DateTimeFormatPart

const isLetter = (char: string) => /^[a-z]$/i.test(char)

/** Letters start at M and walk one step per tick toward their target. */
function letterAt(target: string, step: number) {
  if (!isLetter(target)) return target
  const from = (target === target.toLowerCase() ? "m" : "M").charCodeAt(0)
  const to = target.charCodeAt(0)
  return String.fromCharCode(
    from + Math.sign(to - from) * Math.min(step, Math.abs(to - from))
  )
}

const letterSteps = (target: string) =>
  isLetter(target)
    ? Math.abs(target.toLowerCase().charCodeAt(0) - "m".charCodeAt(0))
    : 0

/** The time as it reads `step` ticks into the count-up. */
function frame(parts: Part[], step: number) {
  return parts
    .map(({ type, value }) => {
      if (type === "hour" || type === "minute") {
        // Minutes are always two digits; hours only where the locale pads
        // them ("04"), so a 12 o'clock count-up reads 1, 2… not 01, 02….
        const pad = type === "minute" || value.startsWith("0")
        const count = String(Math.min(step, Number(value)))
        return pad ? count.padStart(value.length, "0") : count
      }
      if (type === "dayPeriod") {
        return [...value].map((char) => letterAt(char, step)).join("")
      }
      return value
    })
    .join("")
}

/** Ticks until every part has reached its target. */
function totalSteps(parts: Part[]) {
  let steps = 0
  for (const { type, value } of parts) {
    if (type === "hour" || type === "minute") {
      steps = Math.max(steps, Number(value) || 0)
    } else if (type === "dayPeriod") {
      for (const char of value) steps = Math.max(steps, letterSteps(char))
    }
  }
  return steps
}

/**
 * The visitor's current local time, from the browser. The server can't know
 * it, so instead of popping in after hydration it counts up from 0:00 MM:
 * each tick moves the hour, the minutes and the AM/PM letters one step.
 */
export function LocalTime({ className }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const ready = minute !== null
  /** Ticks into the count-up; null once it's done. */
  const [step, setStep] = useState<number | null>(0)

  useEffect(() => {
    if (!ready) return
    const total = totalSteps(formatter.formatToParts(new Date()))
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tick = Math.min(MAX_TICK, MAX_DURATION / Math.max(total, 1))
    let start: number | undefined
    let raf = requestAnimationFrame(function animate(now) {
      start ??= now
      const next = Math.floor((now - start) / tick)
      if (reduce || next >= total) {
        setStep(null)
        return
      }
      setStep(next)
      raf = requestAnimationFrame(animate)
    })
    return () => cancelAnimationFrame(raf)
  }, [ready])

  if (!ready) {
    return (
      <span aria-hidden className={cn("tabular-nums", className)}>
        {PLACEHOLDER}
      </span>
    )
  }

  const date = new Date(minute * MINUTE)
  const parts = formatter.formatToParts(date)
  const time = parts.map((part) => part.value).join("")
  return (
    <time
      dateTime={date.toISOString()}
      className={cn("grid justify-items-end tabular-nums", className)}
    >
      {/* Holds the final width, so the menubar doesn't shift while the
          digits count up, and gives screen readers the real time. */}
      <span className="col-start-1 row-start-1 opacity-0">{time}</span>
      <span aria-hidden className="col-start-1 row-start-1">
        {step === null ? time : frame(parts, step)}
      </span>
    </time>
  )
}
