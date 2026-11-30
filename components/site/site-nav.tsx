"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { SiOverlappingCircles } from "stera-icons"

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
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

export function SiteNav({ projects }: { projects: readonly NavProject[] }) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  // The stored theme is only known in the browser.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const currentTheme = mounted ? theme : undefined

  const inSection = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  const pageLink = (href: string, label: string) => (
    <MenubarItem
      key={href}
      className={linkClass}
      aria-current={pathname === href ? "page" : undefined}
      render={<Link href={href} />}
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
        className="w-auto rounded-none bg-transparent p-0 shadow-none ring-0"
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
            {pageLink("/", "Home")}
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
      </Menubar>

      {/* 4–5. Right side: search + visitor's local time */}
      <div className="ml-auto flex items-center gap-1">
        <SiteSearch
          projects={projects}
          className="flex items-center rounded-full p-2 text-ink-subtler outline-hidden hover:bg-alpha-3 hover:text-ink focus-visible:ring-3 focus-visible:ring-ring"
        />
        <LocalTime className="px-2.5 st-label-md-medium text-ink-subtler" />
      </div>
    </nav>
  )
}
