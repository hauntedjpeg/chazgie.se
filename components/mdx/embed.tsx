import { AspectRatio } from "@/components/ui/aspect-ratio"
import { cn } from "@/lib/utils"

type EmbedProps = {
  /** An https URL (YouTube, Vimeo, Figma, Loom, …) or a file in /public. */
  src: string
  /** Required: names the frame for assistive tech. */
  title: string
  /** Width / height. Defaults to 16:9. */
  ratio?: number
  caption?: React.ReactNode
  wide?: boolean
}

export function Embed({
  src,
  title,
  ratio = 16 / 9,
  caption,
  wide = false,
}: EmbedProps) {
  if (!src.startsWith("https://") && !src.startsWith("/")) {
    throw new Error(
      `<Embed> src must be https:// or a /public path, got "${src}"`
    )
  }

  return (
    <figure
      data-width={wide ? "wide" : undefined}
      className="flex flex-col gap-3"
    >
      <AspectRatio
        ratio={ratio}
        className="overflow-hidden rounded-2xl bg-surface-muted inset-ring inset-ring-border-subtle"
      >
        <iframe
          src={src}
          title={title}
          loading="lazy"
          allow="fullscreen; picture-in-picture; clipboard-write; encrypted-media"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className={cn("absolute inset-0 size-full border-0")}
        />
      </AspectRatio>
      {caption ? (
        <figcaption className="st-body-sm text-ink-subtler">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
