import NextImage from "next/image"

import { getPublicImageDimensions } from "@/lib/image-dimensions"
import { cn } from "@/lib/utils"

export type MdxImageProps = {
  src: string
  alt: string
  caption?: React.ReactNode
  /** Break out of the text column to the full viewport width. */
  fullBleed?: boolean
  width?: number
  height?: number
  preload?: boolean
  className?: string
}

/** Rendered size hints for next/image, matching the prose grid columns. */
export const sizes = {
  content: "(min-width: 48rem) 42rem, 100vw",
  wide: "(min-width: 64rem) 56rem, 100vw",
  full: "100vw",
} as const

export function Image({
  src,
  alt,
  caption,
  fullBleed = false,
  width,
  height,
  preload,
  className,
}: MdxImageProps) {
  const dimensions =
    width && height ? { width, height } : getPublicImageDimensions(src)

  return (
    <figure
      data-width={fullBleed ? "full" : undefined}
      className={cn("flex flex-col gap-3", className)}
    >
      <NextImage
        src={src}
        alt={alt}
        width={dimensions.width}
        height={dimensions.height}
        sizes={fullBleed ? sizes.full : sizes.content}
        preload={preload}
        className={cn(
          "h-auto w-full bg-surface-muted",
          fullBleed ? "rounded-none" : "rounded-2xl"
        )}
      />
      {caption ? (
        <figcaption
          className={cn(
            "st-body-sm text-ink-subtler",
            fullBleed && "container-site"
          )}
        >
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}

/** Markdown `![alt](src)` images. Rendered inline, so no <figure>. */
export function MarkdownImage({ src, alt }: React.ComponentProps<"img">) {
  if (typeof src !== "string") return null
  const { width, height } = getPublicImageDimensions(src)
  return (
    <NextImage
      src={src}
      alt={alt ?? ""}
      width={width}
      height={height}
      sizes={sizes.content}
      className="h-auto w-full rounded-2xl bg-surface-muted"
    />
  )
}
