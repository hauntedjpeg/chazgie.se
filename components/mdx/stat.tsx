import { cn } from "@/lib/utils"

/** A row of outcome metrics. Renders a description list. */
export function StatGrid({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <dl
      data-width="wide"
      className={cn(
        "grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-border-subtle inset-ring inset-ring-border-subtle @2xl:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]",
        className
      )}
    >
      {children}
    </dl>
  )
}

/** A big number with a label. Use inside <StatGrid>. */
export function Stat({
  value,
  label,
  className,
}: {
  value: React.ReactNode
  label: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse justify-end gap-2 bg-surface p-6",
        className
      )}
    >
      <dt className="st-body-md text-ink-subtler">{label}</dt>
      <dd className="font-heading st-display-md text-ink tabular-nums">
        {value}
      </dd>
    </div>
  )
}
