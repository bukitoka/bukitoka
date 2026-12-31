"use client"

import { ArrowDownRight } from "lucide-react"

export function HeroTitle() {
  return (
    <h1 className="font-heading text-[clamp(2.5rem,7.3vw,7rem)] leading-[0.94] tracking-[-0.035em]">
      <span className="block">It started</span>
      <span className="flex items-center gap-5 text-brand-400">
        with paperwork.
        <ArrowDownRight
          aria-hidden="true"
          className="hidden size-12 shrink-0 text-brand-400 xl:block"
          strokeWidth={1}
        />
      </span>
    </h1>
  )
}
