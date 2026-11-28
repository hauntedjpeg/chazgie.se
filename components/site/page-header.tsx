import { cn } from "@/lib/utils"

export function PageHeader({
  eyebrow,
  title,
  children,
  className,
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("flex max-w-3xl flex-col gap-4", className)}>
      {eyebrow ? (
        <p className="st-label-md-medium text-ink-brand">{eyebrow}</p>
      ) : null}
      <h1 className="font-heading st-display-lg text-balance text-ink">
        {title}
      </h1>
      {children ? (
        <div className="st-body-lg text-pretty text-ink-subtle">{children}</div>
      ) : null}
    </header>
  )
}
