import { ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import { EmailLink } from "@/components/contact"
import { ThemePicker } from "@/components/theme-picker"
import { Button } from "@/components/ui/button"

export function StatusPage({
  code,
  title,
  description,
  action,
}: {
  code: "404" | "500"
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5 md:px-12">
        <a
          href="/"
          aria-label="Kusuma home"
          className="flex items-center gap-3"
        >
          <span
            aria-hidden="true"
            className="grid size-10 place-items-center bg-primary font-heading text-2xl text-primary-foreground"
          >
            k.
          </span>
          <span className="font-heading text-2xl tracking-tight sm:text-3xl">
            Kusuma
          </span>
        </a>
        <ThemePicker />
      </header>
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-10 sm:px-6 md:px-12">
        <p className="mb-5 font-mono text-xs tracking-widest text-muted-foreground">
          {code} / {code === "404" ? "PAGE NOT FOUND" : "SOMETHING WENT WRONG"}
        </p>
        <h1 className="max-w-3xl font-heading text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-8xl">
          {title}
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {action}
          <Button asChild variant={action ? "outline" : "default"}>
            <a href="/">
              Back to home <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </Button>
          {!action && (
            <Button asChild variant="outline">
              <a href="/#work">
                See selected work <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </Button>
          )}
        </div>
      </main>
      {/* The same hill as the home page, with a flag where the trail gives out. */}
      <div aria-hidden="true" className="relative h-[22svh] min-h-32">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <path
            d="M0 58 L17 34 L29 48 L47 16 L63 44 L79 26 L100 46 V100 H0Z"
            className="fill-brand-100 dark:fill-brand-800/50"
          />
          <path
            d="M0 76 L22 56 L40 70 L58 46 L74 60 L90 44 L100 52 V100 H0Z"
            className="fill-brand-200/70 dark:fill-brand-800"
          />
          <path
            d="M0 92 L18 80 L36 84 L58 46"
            fill="none"
            strokeWidth="2"
            strokeDasharray="2 7"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-brand-500 dark:stroke-brand-400"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 40"
          className="absolute bottom-[54%] left-[calc(58%-2px)] h-10 w-6"
        >
          <path
            d="M2 40V2"
            strokeWidth="2.5"
            className="stroke-brand-600 dark:stroke-brand-200"
          />
          <path d="M3 3H22L17 9L22 15H3Z" className="fill-action" />
        </svg>
      </div>
      <footer className="bg-brand-200/70 dark:bg-brand-800">
        <div className="mx-auto max-w-[1440px] px-4 py-3 text-sm sm:px-6 md:px-12">
          <EmailLink className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            Need a hand? Email Kusuma.
          </EmailLink>
        </div>
      </footer>
    </div>
  )
}
