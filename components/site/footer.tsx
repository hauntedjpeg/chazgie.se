import { site } from "@/lib/site"

import { Container } from "./container"

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border-subtle">
      <Container className="flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="st-body-md text-ink-subtler">
          {site.name} · {site.location}
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Contact">
          <li>
            <a
              href={`mailto:${site.email}`}
              className="st-label-md text-ink-subtle transition-colors hover:text-ink-brand"
            >
              Email
            </a>
          </li>
          {site.socials.map((social) => (
            <li key={social.href}>
              <a
                href={social.href}
                className="st-label-md text-ink-subtle transition-colors hover:text-ink-brand"
                rel="noopener noreferrer"
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </footer>
  )
}
