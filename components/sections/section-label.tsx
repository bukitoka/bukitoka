import type { ReactNode } from "react"

export function SectionLabel({
  number,
  children,
}: {
  number: string
  children: ReactNode
}) {
  return (
    <div
      data-label
      data-layer
      className="mb-6 flex items-start gap-3 md:mb-10 font-mono text-[11px] uppercase tracking-[0.12em] sm:text-xs sm:tracking-[0.16em]"
    >
      <span className="text-muted-foreground">{number}</span>
      <span>{children}</span>
    </div>
  )
}
