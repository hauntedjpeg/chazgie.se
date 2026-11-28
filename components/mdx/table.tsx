/** GFM tables scroll horizontally on small screens; the wrapper is focusable for keyboard users. */
export function Table(props: React.ComponentProps<"table">) {
  return (
    <div
      role="region"
      aria-label="Table"
      tabIndex={0}
      className="overflow-x-auto rounded-xl inset-ring inset-ring-border-subtle focus-visible:ring-3 focus-visible:ring-ring-brand focus-visible:outline-none"
    >
      <table {...props} />
    </div>
  )
}
