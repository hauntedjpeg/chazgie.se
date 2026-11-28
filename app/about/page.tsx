import type { Metadata } from "next"
import { SiArrowUpRight, SiMail } from "stera-icons"

import { ButtonLink } from "@/components/site/button-link"
import { Container } from "@/components/site/container"
import { PageHeader } from "@/components/site/page-header"
import { Separator } from "@/components/ui/separator"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name}, a product designer in ${site.location}.`,
  alternates: { canonical: "/about" },
}

export default function AboutPage() {
  return (
    <Container className="flex flex-col gap-16 pt-16 md:pt-24">
      <PageHeader eyebrow="About" title={`Hi, I’m ${site.name.split(" ")[0]}.`}>
        <div className="flex flex-col gap-4">
          {site.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </PageHeader>

      <section
        aria-labelledby="experience-heading"
        className="flex max-w-3xl flex-col gap-6"
      >
        <h2
          id="experience-heading"
          className="font-heading st-heading-md text-ink"
        >
          Experience
        </h2>
        <ol className="flex flex-col">
          {site.experience.map((item, index) => (
            <li key={`${item.company}-${item.period}`}>
              {index > 0 ? <Separator className="my-5" /> : null}
              <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-x-6">
                <h3 className="st-label-lg-medium text-ink">
                  {item.role}, {item.company}
                </h3>
                <p className="st-mono-sm text-ink-subtlest sm:row-span-2 sm:text-right">
                  {item.period}
                </p>
                <p className="st-body-md text-ink-subtler">{item.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="contact-heading"
        className="flex max-w-3xl flex-col gap-6"
      >
        <h2
          id="contact-heading"
          className="font-heading st-heading-md text-ink"
        >
          Contact
        </h2>
        <ul className="flex flex-wrap gap-3">
          <li>
            <ButtonLink href={`mailto:${site.email}`} variant="brand">
              <SiMail data-icon="inline-start" />
              {site.email}
            </ButtonLink>
          </li>
          {site.socials.map((social) => (
            <li key={social.href}>
              <ButtonLink href={social.href} variant="outline">
                {social.label}
                <SiArrowUpRight data-icon="inline-end" />
              </ButtonLink>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  )
}
