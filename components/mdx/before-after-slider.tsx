"use client"

import { useState } from "react"
import NextImage from "next/image"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { SiChevronLeft, SiChevronRight } from "stera-icons"

type BeforeAfterSliderProps = {
  before: string
  beforeAlt: string
  after: string
  afterAlt: string
  width: number
  height: number
  sizes: string
  label: string
}

/**
 * Comparison slider. The "before" image sits on top and is clipped from the right.
 * Built on the Base UI slider primitive (same as Stera's Slider) so it gets
 * pointer dragging anywhere on the image plus arrow/Home/End/PageUp keys.
 */
export function BeforeAfterSlider({
  before,
  beforeAlt,
  after,
  afterAlt,
  width,
  height,
  sizes,
  label,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50)

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-surface-muted select-none"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <NextImage
        src={after}
        alt={afterAlt}
        fill
        sizes={sizes}
        className="object-cover"
        draggable={false}
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <NextImage
          src={before}
          alt={beforeAlt}
          fill
          sizes={sizes}
          className="object-cover"
          draggable={false}
        />
      </div>

      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-surface-inverse/80 px-2.5 py-1 st-label-sm-medium text-ink-oninverse">
        Before
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-surface-inverse/80 px-2.5 py-1 st-label-sm-medium text-ink-oninverse">
        After
      </span>

      <SliderPrimitive.Root
        value={position}
        onValueChange={(value) => setPosition(value)}
        min={0}
        max={100}
        step={1}
        largeStep={10}
        className="absolute inset-0"
      >
        <SliderPrimitive.Control className="relative h-full w-full cursor-ew-resize touch-none">
          <SliderPrimitive.Track className="relative h-full w-full">
            <SliderPrimitive.Thumb
              aria-label={label}
              getAriaValueText={(_formatted, value) =>
                `${Math.round(value)}% before, ${Math.round(100 - value)}% after`
              }
              className="group/thumb top-0 flex h-full w-10 items-center justify-center outline-none"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.15)]"
              />
              <span
                aria-hidden="true"
                className="relative flex size-10 items-center justify-center rounded-full bg-white text-neutral-900 shadow-lg ring-1 ring-black/10 transition-shadow group-has-focus-visible/thumb:ring-3 group-has-focus-visible/thumb:ring-ring-brand group-data-dragging/thumb:shadow-xl"
              >
                <SiChevronLeft className="size-3.5" />
                <SiChevronRight className="size-3.5" />
              </span>
            </SliderPrimitive.Thumb>
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    </div>
  )
}
