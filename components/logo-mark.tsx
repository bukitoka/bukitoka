import { cn } from "@/lib/utils"

/** A K with a terminal cursor after it, on a round badge. Same as app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className={cn("size-10 shrink-0", className)}
    >
      <circle cx="50" cy="50" r="50" className="fill-primary" />
      <path
        d="M28 25h11v28l16-17h14L52 53l18 22H56L39 54v21H28Z"
        className="fill-primary-foreground"
      />
      <path d="M68 65h12v10H68Z" className="fill-action" />
    </svg>
  )
}
