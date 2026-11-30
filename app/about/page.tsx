import type { Metadata } from "next"

import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name}, a product designer in ${site.location}.`,
  alternates: { canonical: "/about" },
}

/** Owns the URL and metadata; the window renders in the @about slot. */
export default function AboutRoute() {
  return null
}
