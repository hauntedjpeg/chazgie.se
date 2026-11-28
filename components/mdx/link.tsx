import NextLink from "next/link"

export function MdxLink({
  href = "",
  children,
  ...props
}: React.ComponentProps<"a">) {
  const className =
    "text-ink underline decoration-border-bold underline-offset-3 transition-colors hover:text-ink-brand hover:decoration-current"

  if (href.startsWith("/")) {
    return (
      <NextLink href={href} className={className} {...props}>
        {children}
      </NextLink>
    )
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} className={className} {...props}>
        {children}
      </a>
    )
  }

  return (
    <a href={href} className={className} rel="noopener noreferrer" {...props}>
      {children}
    </a>
  )
}
