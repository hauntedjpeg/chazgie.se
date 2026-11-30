"use client"

import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react"
import Link from "next/link"
import {
  SiBrowser,
  SiDocument,
  SiFolder,
  SiLink,
  SiMail,
  SiUserCircle,
} from "stera-icons"

import type { NavProject } from "@/components/site/site-nav"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

import { useFocusedWindowId, useWindowActions } from "./window-manager"

type Item = {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  kind: "window" | "external" | "mail"
}

function itemsFor(projects: readonly NavProject[]): Item[] {
  return [
    { label: "Welcome", href: "/", icon: SiBrowser, kind: "window" },
    { label: "About", href: "/about", icon: SiUserCircle, kind: "window" },
    { label: "Projects", href: "/projects", icon: SiFolder, kind: "window" },
    ...projects.map((project) => ({
      label: project.title,
      href: `/projects/${project.slug}`,
      icon: SiDocument,
      kind: "window" as const,
    })),
    {
      label: "Email",
      href: `mailto:${site.email}`,
      icon: SiMail,
      kind: "mail",
    },
    ...site.socials.map((social) => ({
      label: social.label,
      href: social.href,
      icon: SiLink,
      kind: "external" as const,
    })),
  ]
}

const isCoarsePointer = () => window.matchMedia("(pointer: coarse)").matches

/**
 * Desktop shortcuts. Real links (so they work without JS and can be
 * crawled); with a mouse, one click selects and a double-click opens, like a
 * desktop. Touch and keyboard (Enter) open straight away.
 */
export function DesktopIcons({
  projects,
}: {
  projects: readonly NavProject[]
}) {
  const items = itemsFor(projects)
  const actions = useWindowActions()
  const focusedId = useFocusedWindowId()
  const [selected, setSelected] = useState<number | null>(null)
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLAnchorElement | null)[]>([])

  const launch = (item: Item, event: MouseEvent) => {
    event.preventDefault()
    if (item.kind === "window") actions.open(item.href)
    else if (item.kind === "mail") window.location.assign(item.href)
    else window.open(item.href, "_blank", "noopener,noreferrer")
  }

  const onClick = (item: Item, index: number) => (event: MouseEvent) => {
    // Let modified clicks (new tab, etc.) through to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    setActive(index)
    // detail is 0 for keyboard-triggered clicks.
    if (event.detail === 0 || isCoarsePointer()) {
      launch(item, event)
      return
    }
    event.preventDefault()
    setSelected(index)
  }

  const move = (index: number) => {
    const next = (index + items.length) % items.length
    setActive(next)
    setSelected(next)
    refs.current[next]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: items.length - 1,
    }
    const target = keys[event.key]
    if (target === undefined) return
    event.preventDefault()
    move(target)
  }

  return (
    <ul
      aria-label="Desktop"
      // With no window open, the skip link lands here.
      id={focusedId ? undefined : "main"}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setSelected(null)
      }}
      className={cn(
        "absolute inset-x-3 top-3 grid grid-cols-[repeat(auto-fill,5.5rem)] justify-between gap-y-2 outline-none",
        "md:inset-x-auto md:right-3 md:bottom-3 md:flex md:flex-col md:flex-wrap-reverse md:content-start md:justify-start md:gap-1"
      )}
    >
      {items.map((item, index) => {
        const Icon = item.icon
        const props = {
          ref: (el: HTMLAnchorElement | null) => {
            refs.current[index] = el
          },
          tabIndex: index === active ? 0 : -1,
          "data-selected": selected === index || undefined,
          onClick: onClick(item, index),
          onDoubleClick: (event: MouseEvent) => launch(item, event),
          onFocus: () => setActive(index),
          className:
            "group/icon flex w-22 flex-col items-center gap-1.5 rounded-xl p-1.5 text-center outline-hidden select-none focus-visible:ring-3 focus-visible:ring-ring",
          children: (
            <>
              <span className="grid size-14 place-items-center rounded-2xl bg-surface/85 text-ink shadow-sm ring-1 ring-border forced-stroke backdrop-blur-sm group-data-selected/icon:ring-2 group-data-selected/icon:ring-border-brand">
                <Icon className="size-7" />
              </span>
              <span className="line-clamp-2 rounded-md bg-surface/75 px-1.5 py-0.5 st-label-sm text-ink backdrop-blur-sm group-data-selected/icon:bg-surface-brand group-data-selected/icon:text-ink-onbrand">
                {item.label}
              </span>
            </>
          ),
        }
        return (
          <li key={item.href}>
            {item.kind === "window" ? (
              <Link href={item.href} {...props} />
            ) : (
              <a
                href={item.href}
                {...(item.kind === "external"
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                {...props}
              />
            )}
          </li>
        )
      })}
    </ul>
  )
}
