"use client"

import { useSyncExternalStore, type MouseEvent } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { SiOverlappingCircles } from "stera-icons"

import {
  useFocusedWindowId,
  useWindowActions,
  useWindowState,
  windowShortcuts,
} from "@/components/os/window-manager"
import { visibleIds } from "@/components/os/window-store"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

import { LocalTime } from "./local-time"
import { SiteSearch } from "./site-search"
import { themeOptions } from "./theme-options"

export type NavProject = { slug: string; title: string }

const triggerClass =
  "text-ink-subtler data-active:text-ink data-popup-open:text-ink"
const linkClass = "cursor-pointer aria-[current=page]:bg-surface-muted"

const subscribe = () => () => {}

const isModified = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

export function SiteNav({ projects }: { projects: readonly NavProject[] }) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const windows = useWindowState()
  const focusedId = useFocusedWindowId()
  const actions = useWindowActions()
  // The stored theme is only known in the browser.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const currentTheme = mounted ? theme : undefined

  const focused = focusedId ? windows.entries[focusedId] : undefined
  // Open windows for the Window menu, minimized ones included.
  const openWindows = windows.order
    .map((id) => windows.entries[id])
    .filter((entry) => entry?.mounted && entry.open)
    .toReversed()
  const hasWindows = visibleIds(windows).length > 0

  const inSection = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  // Real links (middle-click and ⌘-click still work), opened as windows.
  const pageLink = (href: string, label: string) => (
    <MenubarItem
      key={href}
      className={linkClass}
      aria-current={pathname === href ? "page" : undefined}
      render={<Link href={href} />}
      onClick={(event) => {
        if (isModified(event)) return
        event.preventDefault()
        actions.open(href)
      }}
    >
      {label}
    </MenubarItem>
  )

  return (
    <nav
      aria-label="Main"
      className="flex w-full items-center gap-1 rounded-full bg-surface px-2 py-1 shadow-xs ring-1 ring-border forced-stroke"
    >
      <Menubar
        aria-label="Main"
        className="w-auto min-w-0 rounded-none bg-transparent p-0 shadow-none ring-0"
      >
        {/* 1. Site options */}
        <MenubarMenu>
          <MenubarTrigger
            className={cn(triggerClass, "px-2")}
            aria-label="Site options"
          >
            <SiOverlappingCircles className="size-5" />
          </MenubarTrigger>
          <MenubarContent>
            {/* Base UI ties the label to its group, so it sits inside it. */}
            <MenubarRadioGroup
              value={currentTheme ?? "system"}
              onValueChange={setTheme}
            >
              <MenubarLabel>Theme</MenubarLabel>
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <MenubarRadioItem key={value} value={value} closeOnClick>
                  <Icon />
                  {label}
                </MenubarRadioItem>
              ))}
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>

        {/* 2. About me */}
        <MenubarMenu>
          <MenubarTrigger
            className={triggerClass}
            data-active={inSection("/about") || undefined}
          >
            {site.name.split(" ")[0]}
          </MenubarTrigger>
          <MenubarContent>
            {pageLink("/", "Welcome")}
            {pageLink("/about", "About me")}
            <MenubarSeparator />
            <MenubarItem
              className={linkClass}
              render={<a href={`mailto:${site.email}`} />}
            >
              Email
            </MenubarItem>
            {site.socials.map((social) => (
              <MenubarItem
                key={social.href}
                className={linkClass}
                render={<a href={social.href} rel="noopener noreferrer" />}
              >
                {social.label}
              </MenubarItem>
            ))}
          </MenubarContent>
        </MenubarMenu>

        {/* 3. Projects */}
        <MenubarMenu>
          <MenubarTrigger
            className={triggerClass}
            data-active={inSection("/projects") || undefined}
          >
            Projects
          </MenubarTrigger>
          <MenubarContent>
            {pageLink("/projects", "All projects")}
            {projects.length > 0 && <MenubarSeparator />}
            {projects.map((project) =>
              pageLink(`/projects/${project.slug}`, project.title)
            )}
          </MenubarContent>
        </MenubarMenu>

        {/* 4. Window */}
        <MenubarMenu>
          {/* Phones show one full-screen window at a time; no window management. */}
          <MenubarTrigger className={cn(triggerClass, "max-sm:hidden")}>
            Window
          </MenubarTrigger>
          <MenubarContent className="max-w-72">
            <MenubarItem
              disabled={!focusedId}
              onClick={() => focusedId && actions.minimize(focusedId)}
            >
              Minimize
              <MenubarShortcut>{windowShortcuts.minimize}</MenubarShortcut>
            </MenubarItem>
            <MenubarItem
              disabled={!focusedId}
              onClick={() => focusedId && actions.toggleZoom(focusedId)}
            >
              {focused?.maximized ? "Restore" : "Zoom"}
              <MenubarShortcut>{windowShortcuts.zoom}</MenubarShortcut>
            </MenubarItem>
            <MenubarItem
              disabled={!focusedId}
              onClick={() => focusedId && actions.close(focusedId)}
            >
              Close
              <MenubarShortcut>{windowShortcuts.close}</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem disabled={!hasWindows} onClick={actions.cycle}>
              Next window
              <MenubarShortcut>{windowShortcuts.cycle}</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled={!hasWindows} onClick={actions.cascade}>
              Cascade
            </MenubarItem>
            <MenubarItem disabled={!hasWindows} onClick={actions.tile}>
              Tile
            </MenubarItem>
            <MenubarItem disabled={!hasWindows} onClick={actions.closeAll}>
              Close all
            </MenubarItem>
            {openWindows.length > 0 && (
              <>
                <MenubarSeparator />
                <MenubarRadioGroup
                  value={focusedId}
                  onValueChange={(id) => actions.focus(id as string)}
                >
                  <MenubarLabel>Open windows</MenubarLabel>
                  {openWindows.map((entry) =>
                    entry ? (
                      <MenubarRadioItem
                        key={entry.id}
                        value={entry.id}
                        closeOnClick
                      >
                        <span className="truncate">{entry.title}</span>
                        {entry.minimized ? (
                          <MenubarShortcut>Minimized</MenubarShortcut>
                        ) : null}
                      </MenubarRadioItem>
                    ) : null
                  )}
                </MenubarRadioGroup>
              </>
            )}
          </MenubarContent>
        </MenubarMenu>
      </Menubar>

      {/* Right side: search + visitor's local time */}
      <div className="ml-auto flex items-center gap-1">
        <SiteSearch
          projects={projects}
          className="flex items-center rounded-full p-2 text-ink-subtler outline-hidden hover:bg-alpha-3 hover:text-ink focus-visible:ring-3 focus-visible:ring-ring"
        />
        <LocalTime className="px-2.5 st-label-md-medium whitespace-nowrap text-ink-subtler" />
      </div>
    </nav>
  )
}
