import Link from "next/link"

import { site } from "@/lib/site"

import { Container } from "./container"
import { NavLink } from "./nav-link"
import { ThemeToggle } from "./theme-toggle"

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-app/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="rounded-lg st-label-lg-medium text-ink transition-colors hover:text-ink-brand"
        >
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <ul className="flex items-center gap-1">
            {site.nav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </nav>
      </Container>
    </header>
  )
}
