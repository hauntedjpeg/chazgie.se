import { getPublicImageDimensions } from "@/lib/image-dimensions"

import { BeforeAfterSlider } from "./before-after-slider"
import { sizes } from "./image"

type BeforeAfterProps = {
  before: string
  beforeAlt: string
  after: string
  afterAlt: string
  caption?: React.ReactNode
  /** Accessible name for the slider. */
  label?: string
}

/** Server wrapper: resolves image dimensions at build time for the client slider. */
export function BeforeAfter({
  before,
  beforeAlt,
  after,
  afterAlt,
  caption,
  label = "Comparison: drag or use arrow keys to reveal before and after",
}: BeforeAfterProps) {
  const { width, height } = getPublicImageDimensions(after)

  return (
    <figure data-width="wide" className="flex flex-col gap-3">
      <BeforeAfterSlider
        before={before}
        beforeAlt={beforeAlt}
        after={after}
        afterAlt={afterAlt}
        width={width}
        height={height}
        sizes={sizes.wide}
        label={label}
      />
      {caption ? (
        <figcaption className="st-body-sm text-ink-subtler">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
