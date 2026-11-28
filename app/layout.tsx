import type { Metadata, Viewport } from "next"
import {
  Geist_Mono,
  Zalando_Sans,
  Zalando_Sans_SemiExpanded,
} from "next/font/google"

import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { ThemeProvider } from "@/components/theme-provider"
import { site } from "@/lib/site"

import "./globals.css"

const zalandoSansSemiexpanded = Zalando_Sans_SemiExpanded({
  variable: "--font-zalando-sans-semiexpanded",
  subsets: ["latin"],
  fallback: ["sans-serif"],
  adjustFontFallback: false,
})

const zalandoSans = Zalando_Sans({
  variable: "--font-zalando-sans",
  subsets: ["latin"],
  fallback: ["sans-serif"],
  adjustFontFallback: false,
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${zalandoSansSemiexpanded.variable} ${zalandoSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider storageKey="theme">
          <a
            href="#main"
            className="fixed top-3 left-3 z-50 -translate-y-20 rounded-lg bg-surface-inverse px-4 py-2 st-label-md-medium text-ink-oninverse shadow-lg transition-transform focus:translate-y-0"
          >
            Skip to content
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
