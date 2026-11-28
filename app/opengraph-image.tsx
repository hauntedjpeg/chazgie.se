import { ImageResponse } from "next/og"

import { OgFrame, ogSize } from "@/lib/og"
import { site } from "@/lib/site"

export const alt = site.title
export const size = ogSize
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    <OgFrame
      eyebrow={site.location}
      title={site.tagline}
      footer={`${site.name} · ${new URL(site.url).host}`}
    />,
    size
  )
}
