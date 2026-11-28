"use client"

import { useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { SiBrightnessHigh, SiMonitor, SiMoonCrescent } from "stera-icons"

import { Button } from "@/components/ui/button"

const order = ["system", "light", "dark"] as const
type ThemeChoice = (typeof order)[number]

const labels: Record<ThemeChoice, string> = {
  system: "System theme",
  light: "Light theme",
  dark: "Dark theme",
}

const icons = {
  system: SiMonitor,
  light: SiBrightnessHigh,
  dark: SiMoonCrescent,
} satisfies Record<ThemeChoice, unknown>

const subscribe = () => () => {}

function isThemeChoice(value: string | undefined): value is ThemeChoice {
  return order.includes(value as ThemeChoice)
}

/** Cycles system → light → dark. Renders a stable placeholder until mounted. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  const current: ThemeChoice =
    mounted && isThemeChoice(theme) ? theme : "system"
  const next = order[(order.indexOf(current) + 1) % order.length] ?? "system"
  const Icon = icons[current]

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(next)}
      aria-label={`${labels[current]}. Switch to ${labels[next].toLowerCase()}`}
      title={labels[current]}
    >
      <Icon className="size-5" />
    </Button>
  )
}
