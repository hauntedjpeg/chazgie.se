import { readFileSync } from "node:fs"
import path from "node:path"

export const ogSize = { width: 1200, height: 630 }

/**
 * Reads an image from /public as a data URL for use inside ImageResponse.
 * Synchronous on purpose: async fs access would stop the route from prerendering.
 */
export function publicImageDataUrl(src: string): string {
  const ext = path.extname(src).slice(1).toLowerCase()
  const mime = ext === "jpg" ? "image/jpeg" : `image/${ext}`
  const data = readFileSync(path.join(process.cwd(), "public", src), "base64")
  return `data:${mime};base64,${data}`
}

export function OgFrame({
  eyebrow,
  title,
  footer,
  background,
}: {
  eyebrow: string
  title: string
  footer: string
  background?: string
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: "#121212",
        color: "#fafafa",
      }}
    >
      {background ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={background}
          alt=""
          width={ogSize.width}
          height={ogSize.height}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          ...(background
            ? {
                backgroundImage:
                  "linear-gradient(90deg, rgba(10,10,10,0.92) 0%, rgba(10,10,10,0.75) 55%, rgba(10,10,10,0.2) 100%)",
              }
            : {}),
        }}
      >
        <div style={{ display: "flex", fontSize: 28, opacity: 0.7 }}>
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 820,
            fontSize: 76,
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 28, opacity: 0.7 }}>
          {footer}
        </div>
      </div>
    </div>
  )
}
