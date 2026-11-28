import { SiHash } from "stera-icons"

import { cn } from "@/lib/utils"

import { textContent } from "./text-content"

const styles = {
  h2: "st-heading-lg mt-14",
  h3: "st-heading-md mt-10",
  h4: "st-heading-sm mt-8",
} as const

type HeadingProps = React.ComponentProps<"h2"> & { as: keyof typeof styles }

/** A heading with a hover/focus-revealed anchor link (ids come from rehype-slug). */
export function Heading({
  as: Tag,
  id,
  children,
  className,
  ...props
}: HeadingProps) {
  return (
    <Tag
      id={id}
      className={cn(
        "group/heading font-heading relative scroll-mt-24 text-ink",
        styles[Tag],
        className
      )}
      {...props}
    >
      {children}
      {id ? (
        <a
          href={`#${id}`}
          aria-label={`Link to section: ${textContent(children)}`}
          className="ml-2 inline-flex translate-y-0.5 items-center align-middle text-ink-subtlest opacity-0 transition-opacity group-hover/heading:opacity-100 hover:text-ink-brand focus-visible:opacity-100"
        >
          <SiHash className="size-[0.7em]" />
        </a>
      ) : null}
    </Tag>
  )
}
