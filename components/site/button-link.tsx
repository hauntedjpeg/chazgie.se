"use client"

import Link from "next/link"
import type { VariantProps } from "class-variance-authority"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ButtonLinkProps = Omit<React.ComponentProps<"a">, "href"> &
  VariantProps<typeof buttonVariants> & { href: string }

/**
 * A link styled as a Stera button. Stays a real <a> (not role="button"),
 * using next/link for internal routes.
 */
export function ButtonLink({
  href,
  variant,
  size,
  className,
  ...props
}: ButtonLinkProps) {
  const classes = cn(buttonVariants({ variant, size }), className)

  if (href.startsWith("/")) {
    return <Link href={href} className={classes} {...props} />
  }

  const external = /^https?:\/\//.test(href)
  return (
    <a
      href={href}
      className={classes}
      rel={external ? "noopener noreferrer" : undefined}
      {...props}
    />
  )
}
