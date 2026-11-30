"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { SiSearch } from "stera-icons"

import {
  Command,
  CommandDialog,
  CommandDialogPopup,
  CommandDialogTrigger,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import { site } from "@/lib/site"

import type { NavProject } from "./site-nav"
import { themeOptions } from "./theme-options"

const pages = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
] as const

export function SiteSearch({
  projects,
  className,
}: {
  projects: readonly NavProject[]
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { theme, setTheme } = useTheme()

  // ⌘K / Ctrl+K toggles the palette from anywhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  /** Close the palette, then run the action. */
  const run = (action: () => void) => () => {
    setOpen(false)
    action()
  }
  const go = (href: string) => run(() => router.push(href))
  const visit = (href: string) =>
    run(() => window.open(href, "_blank", "noopener,noreferrer"))

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandDialogTrigger
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        className={className}
      >
        <SiSearch className="size-4" />
      </CommandDialogTrigger>
      <CommandDialogPopup
        title="Search"
        description="Jump to a page, project, or action"
      >
        <Command loop>
          <CommandInput placeholder="Search pages, projects, links…" />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>

            <CommandGroup heading="Pages">
              {pages.map((page) => (
                <CommandItem
                  key={page.href}
                  value={`page ${page.label}`}
                  onSelect={go(page.href)}
                >
                  {page.label}
                </CommandItem>
              ))}
            </CommandGroup>

            {projects.length > 0 && (
              <CommandGroup heading="Projects">
                {projects.map((project) => (
                  <CommandItem
                    key={project.slug}
                    value={`project ${project.title}`}
                    onSelect={go(`/projects/${project.slug}`)}
                  >
                    {project.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            <CommandGroup heading="Contact">
              <CommandItem
                value="email contact mail"
                onSelect={run(() =>
                  window.location.assign(`mailto:${site.email}`)
                )}
              >
                Email
              </CommandItem>
              <CommandItem
                value="copy email address"
                onSelect={run(() => navigator.clipboard.writeText(site.email))}
              >
                Copy email address
              </CommandItem>
              {site.socials.map((social) => (
                <CommandItem
                  key={social.href}
                  value={`social ${social.label}`}
                  onSelect={visit(social.href)}
                >
                  {social.label}
                  <CommandShortcut>↗</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandGroup heading="Theme">
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <CommandItem
                  key={value}
                  value={`theme ${label}`}
                  checked={theme === value}
                  onSelect={run(() => setTheme(value))}
                >
                  <Icon />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  )
}
