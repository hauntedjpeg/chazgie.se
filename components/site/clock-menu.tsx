"use client"

import { useEffect, useState, type ReactNode } from "react"

import { menubarTriggerClass } from "@/components/ui/menubar"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

import { LocalTime } from "./local-time"
import {
  distanceComparison,
  formatDistance,
  formatDuration,
  getSessionStats,
  ordinal,
  trackSession,
} from "./session-stats"

/** Where Chaz is, for the "my time vs. yours" line. */
const HOME_ZONE = "America/New_York"

/** The visitor's machine, in their own UI font. */
const systemType = "font-system tracking-normal"

/** Minutes east of UTC for a zone at a given moment. */
function zoneOffset(timeZone: string, date: Date) {
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "longOffset",
  })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value
  const match = name?.match(/GMT([+-])(\d{2}):?(\d{2})?/)
  if (!match) return 0
  const sign = match[1] === "-" ? -1 : 1
  return sign * (Number(match[2]) * 60 + Number(match[3] ?? 0))
}

function formatOffset(minutes: number) {
  const sign = minutes < 0 ? "−" : "+"
  const abs = Math.abs(minutes)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`
}

function describeGap(minutes: number) {
  if (minutes === 0) return "Same time as you"
  const abs = Math.abs(minutes)
  const h = abs / 60
  const amount = Number.isInteger(h)
    ? `${h} ${h === 1 ? "hour" : "hours"}`
    : `${Math.floor(h)}h ${abs % 60}m`
  return `${amount} ${minutes > 0 ? "ahead of" : "behind"} you`
}

function Row({
  label,
  value,
  note,
}: {
  label: string
  value: ReactNode
  note?: ReactNode
}) {
  return (
    <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 px-2 py-1.5">
      <dt className="st-label-md text-ink-subtler">{label}</dt>
      <dd
        className={cn("text-right st-label-md-medium tabular-nums", systemType)}
      >
        {value}
      </dd>
      {note ? (
        <dd className="col-span-2 text-right st-body-sm text-ink-subtlest">
          {note}
        </dd>
      ) : null}
    </div>
  )
}

/** Ticks every second while the popover is open (it unmounts on close). */
function ClockDetails() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const zoneName = new Intl.DateTimeFormat(undefined, {
    timeZoneName: "long",
  })
    .formatToParts(now)
    .find((part) => part.type === "timeZoneName")?.value
  const yourOffset = zoneOffset(zone, now)
  const homeOffset = zoneOffset(HOME_ZONE, now)
  const homeTime = new Intl.DateTimeFormat(undefined, {
    timeZone: HOME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(now)
  const { startedAt, visit, travelCm } = getSessionStats()
  const comparison = distanceComparison(travelCm)

  return (
    <div className="w-72">
      <div className="px-2 pt-2 pb-3">
        <PopoverTitle className="st-label-sm text-ink-subtler">
          {now.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </PopoverTitle>
        <p className={cn("text-3xl font-medium tabular-nums", systemType)}>
          {now.toLocaleTimeString(undefined, {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
          })}
        </p>
      </div>

      <dl className="border-t border-border py-1">
        <Row
          label="Time zone"
          value={zone.replaceAll("_", " ").split("/").pop()}
          note={[zoneName, formatOffset(yourOffset)]
            .filter(Boolean)
            .join(" · ")}
        />
        <Row
          label={`${site.name.split(" ")[0]} in ${site.location.split(",")[0]}`}
          value={homeTime}
          note={describeGap(homeOffset - yourOffset)}
        />
      </dl>

      <dl className="border-t border-border py-1">
        <Row
          label="Time on site"
          value={formatDuration(now.getTime() - startedAt)}
          note="This session"
        />
        <Row
          label="Cursor travel"
          value={formatDistance(travelCm)}
          note={comparison}
        />
        <Row
          label="Visit"
          value={ordinal(visit)}
          note={visit === 1 ? "First time here, welcome!" : "Welcome back"}
        />
      </dl>
    </div>
  )
}

/** The menubar clock; opens a popover with the visitor's time and stats. */
export function ClockMenu({ className }: { className?: string }) {
  useEffect(trackSession, [])

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          menubarTriggerClass,
          "text-ink-subtler hover:not-group-has-data-popup-open/menubar:text-ink data-popup-open:text-ink",
          className
        )}
      >
        <LocalTime className={cn("whitespace-nowrap", systemType)} />
        <span className="sr-only">, your local time and visit stats</span>
      </PopoverTrigger>
      <PopoverContent align="end" alignOffset={-4} sideOffset={8}>
        <ClockDetails />
      </PopoverContent>
    </Popover>
  )
}
