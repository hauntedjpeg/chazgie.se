import { SiArrowRight, SiMail } from "stera-icons"

import { Window } from "@/components/os/window"
import { ButtonLink } from "@/components/site/button-link"
import { Container } from "@/components/site/container"
import { ProjectGrid } from "@/components/site/project-card"
import { getFeaturedProjects } from "@/lib/projects"
import { site } from "@/lib/site"

/** The Welcome window: what used to be the home page. Opens at `/`. */
export default function WelcomeWindow() {
  const featured = getFeaturedProjects()

  return (
    <Window id="welcome" title="Welcome" href="/">
      <Container className="pt-12 pb-16 @3xl:pt-20 @3xl:pb-24">
        <h1 className="flex max-w-4xl flex-col gap-4">
          <span className="st-label-lg-medium text-ink-subtler">
            {site.name} · {site.location}
          </span>
          <span className="font-heading st-display-lg text-balance text-ink @3xl:st-hero-sm @5xl:st-hero-md">
            Product designer working at the seam of design and code.
          </span>
        </h1>
        <p className="mt-8 max-w-2xl st-body-lg text-pretty text-ink-subtle">
          {site.bio[0]}
        </p>
      </Container>

      <section aria-labelledby="featured-heading">
        <Container className="flex flex-col gap-10">
          <div className="flex items-end justify-between gap-4">
            <h2
              id="featured-heading"
              className="font-heading st-heading-lg text-ink"
            >
              Selected projects
            </h2>
            <ButtonLink href="/projects" variant="ghost" size="sm">
              All projects
              <SiArrowRight data-icon="inline-end" />
            </ButtonLink>
          </div>
          <ProjectGrid projects={featured} headingLevel="h3" />
        </Container>
      </section>

      <section
        aria-labelledby="contact-heading"
        className="mt-20 pb-12 @3xl:mt-28"
      >
        <Container>
          <div className="flex flex-col items-start gap-6 rounded-3xl bg-surface-subtle p-8 inset-ring inset-ring-border-subtle @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:p-12">
            <div className="flex flex-col gap-2">
              <h2
                id="contact-heading"
                className="font-heading st-heading-lg text-ink"
              >
                Let’s work together
              </h2>
              <p className="st-body-lg text-ink-subtle">
                Open to product design and design systems roles and projects.
              </p>
            </div>
            <ButtonLink href={`mailto:${site.email}`} variant="brand" size="lg">
              <SiMail data-icon="inline-start" />
              Get in touch
            </ButtonLink>
          </div>
        </Container>
      </section>
    </Window>
  )
}
