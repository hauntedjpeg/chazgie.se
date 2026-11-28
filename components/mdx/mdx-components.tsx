import { MDXContent } from "@content-collections/mdx/react"
import type { MDXComponents } from "mdx/types"

import { BeforeAfter } from "./before-after"
import { Callout } from "./callout"
import { Embed } from "./embed"
import { Figure, Gallery } from "./figure"
import { Heading } from "./heading"
import { Image, MarkdownImage } from "./image"
import { MdxLink } from "./link"
import { Stat, StatGrid } from "./stat"
import { Table } from "./table"

/**
 * Every component available inside content/projects/*.mdx without imports.
 * Element overrides (h2, a, img, table) are styled here; body text, lists,
 * quotes and code are styled by `.prose-mdx` in app/globals.css.
 */
export const mdxComponents = {
  // Custom components
  Image,
  Figure,
  Gallery,
  Callout,
  BeforeAfter,
  Stat,
  StatGrid,
  Embed,

  // Element overrides
  h2: (props) => <Heading as="h2" {...props} />,
  h3: (props) => <Heading as="h3" {...props} />,
  h4: (props) => <Heading as="h4" {...props} />,
  a: MdxLink,
  img: MarkdownImage,
  table: Table,
} satisfies MDXComponents

/** Renders a compiled project body with the global component map and prose styles. */
export function MdxBody({ code }: { code: string }) {
  return (
    <div className="prose-mdx">
      <MDXContent code={code} components={mdxComponents} />
    </div>
  )
}
