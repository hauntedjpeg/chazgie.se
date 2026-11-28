import { readFileSync } from "node:fs"
import path from "node:path"

import { imageSize } from "image-size"

export type ImageDimensions = { width: number; height: number }

const cache = new Map<string, ImageDimensions>()

/**
 * Reads the intrinsic size of an image served from /public, e.g. "/projects/foo/cover.png".
 * Runs at build time only (static pages), so a missing file fails the build loudly.
 */
export function getPublicImageDimensions(src: string): ImageDimensions {
  const cached = cache.get(src)
  if (cached) return cached

  if (!src.startsWith("/")) {
    throw new Error(`Image src must be a path inside /public, got "${src}"`)
  }

  const filePath = path.join(process.cwd(), "public", src)
  let result: ReturnType<typeof imageSize>
  try {
    result = imageSize(readFileSync(filePath))
  } catch (error) {
    throw new Error(`Could not read image "${src}" (looked in ${filePath})`, {
      cause: error,
    })
  }

  if (!result.width || !result.height) {
    throw new Error(`Could not determine dimensions for "${src}"`)
  }

  const dimensions = { width: result.width, height: result.height }
  cache.set(src, dimensions)
  return dimensions
}
