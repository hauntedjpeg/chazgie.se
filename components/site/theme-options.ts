import { SiBrightnessHigh, SiMonitor, SiMoonCrescent } from "stera-icons"

/** Theme modes shared by the site options menu and the command palette. */
export const themeOptions = [
  { value: "system", label: "System", icon: SiMonitor },
  { value: "light", label: "Light", icon: SiBrightnessHigh },
  { value: "dark", label: "Dark", icon: SiMoonCrescent },
] as const

export type ThemeValue = (typeof themeOptions)[number]["value"]
