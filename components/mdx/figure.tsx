import { cn } from "@/lib/utils"

type FigureProps = {
  caption?: React.ReactNode
  children: React.ReactNode
  /** Width within the article grid. */
  width?: "content" | "wide" | "full"
  className?: string
}

/** A captioned wrapper for any media. */
export function Figure({
  caption,
  children,
  width = "content",
  className,
}: FigureProps) {
  return (
    <figure
      data-width={width === "content" ? undefined : width}
      className={cn("flex flex-col gap-3", className)}
    >
      {children}
      {caption ? (
        <figcaption className="st-body-sm text-ink-subtler">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}

const columns = {
  1: "@2xl:grid-cols-1",
  2: "@2xl:grid-cols-2",
  3: "@2xl:grid-cols-3",
} as const

/** A responsive grid of <Image> children, wider than the text column. */
export function Gallery({
  caption,
  children,
  cols = 2,
  className,
}: {
  caption?: React.ReactNode
  children: React.ReactNode
  cols?: keyof typeof columns
  className?: string
}) {
  return (
    <Figure caption={caption} width="wide" className={className}>
      <div className={cn("grid grid-cols-1 gap-4", columns[cols])}>
        {children}
      </div>
    </Figure>
  )
}
