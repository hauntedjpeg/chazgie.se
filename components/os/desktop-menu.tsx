"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import {
  SiImageLandscape,
  SiLayers,
  SiLayoutGrid,
  SiMonitor,
  SiBrowserX,
} from "stera-icons"

import { themeOptions } from "@/components/site/theme-options"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

import {
  setWallpaper,
  useWallpaper,
  wallpapers,
  type Wallpaper,
} from "./wallpaper"
import { useWindowActions, useWindowState } from "./window-manager"
import { visibleIds } from "./window-store"

const apps = [
  { href: "/", label: "Welcome" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
] as const

const subscribe = () => () => {}

/**
 * A right-click while the desktop menu is open gets the browser's own menu
 * instead, and closes ours. Listens on window in the capture phase so it runs
 * before Base UI (and React) can cancel the event. The open state is sampled on
 * pointerdown too, since a press outside the menu may close it before
 * `contextmenu` fires.
 */
function useNativeMenuOnSecondClick(open: boolean, close: () => void) {
  const openRef = useRef(open)
  const closeRef = useRef(close)
  const openAtPressRef = useRef(false)

  useEffect(() => {
    openRef.current = open
    closeRef.current = close
  })

  useEffect(() => {
    const controller = new AbortController()
    const options = { capture: true, signal: controller.signal }

    window.addEventListener(
      "pointerdown",
      (event) => {
        openAtPressRef.current = event.button === 2 && openRef.current
      },
      options
    )
    window.addEventListener(
      "contextmenu",
      (event) => {
        const wasOpen = openRef.current || openAtPressRef.current
        openAtPressRef.current = false
        if (!wasOpen) return
        event.stopImmediatePropagation()
        closeRef.current()
      },
      options
    )

    return () => controller.abort()
  }, [])
}

/** Right-click on the desktop background. */
export function DesktopMenu({ children }: { children: React.ReactNode }) {
  const actions = useWindowActions()
  const hasWindows = visibleIds(useWindowState()).length > 0
  const wallpaper = useWallpaper()
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const [open, setOpen] = useState(false)
  useNativeMenuOnSecondClick(open, () => setOpen(false))

  return (
    <ContextMenu open={open} onOpenChange={setOpen}>
      <ContextMenuTrigger className="absolute inset-0">
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Desktop">
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <SiMonitor />
            Open
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            {apps.map((app) => (
              <ContextMenuItem
                key={app.href}
                onClick={() => actions.open(app.href)}
              >
                {app.label}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem disabled={!hasWindows} onClick={actions.cascade}>
          <SiLayers />
          Cascade windows
        </ContextMenuItem>
        <ContextMenuItem disabled={!hasWindows} onClick={actions.tile}>
          <SiLayoutGrid />
          Tile windows
        </ContextMenuItem>
        <ContextMenuItem disabled={!hasWindows} onClick={actions.closeAll}>
          <SiBrowserX />
          Close all windows
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <SiImageLandscape />
            Wallpaper
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup
              value={wallpaper ?? null}
              onValueChange={(value) => setWallpaper(value as Wallpaper)}
            >
              {wallpapers.map((option) => (
                <ContextMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <SiMonitor />
            Theme
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup
              value={mounted ? (theme ?? "system") : null}
              onValueChange={(value) => setTheme(value as string)}
            >
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <ContextMenuRadioItem key={value} value={value}>
                  <Icon />
                  {label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  )
}
