"use client"

import { motion, useTransform } from "motion/react"
import type { ReactNode } from "react"
import { useScenePhase } from "@/components/stage"
import { useReducedMotion } from "@/lib/use-motion-preference"

export function ExperienceStep({
  children,
  index,
}: {
  children: ReactNode
  index: number
}) {
  const reduce = useReducedMotion()
  const { enter, exit } = useScenePhase()
  // The line belongs to entries at rest: each stretch appears as its entry lands,
  // and it is gone before the entries start to fly off.
  const start = 0.7 + index * 0.05
  const progress = useTransform(enter, [start, start + 0.15], [0, 1])
  const landed = useTransform(enter, [start, start + 0.1], [0, 1])
  const staying = useTransform(exit, [0, 0.08], [1, 0])
  const opacity = useTransform(() => landed.get() * staying.get())
  const rotate = useTransform(progress, [0, 1], [-90, 0])

  return (
    <div className="relative pl-9 sm:pl-12">
      <motion.div
        aria-hidden="true"
        className="absolute inset-y-0 left-2 w-px bg-border"
        style={{ opacity: reduce ? 1 : opacity }}
      >
        <motion.div
          data-experience-progress
          className="absolute inset-0 origin-top bg-brand-400"
          style={{ scaleY: reduce ? 1 : progress }}
        />
      </motion.div>
      <motion.span
        aria-hidden="true"
        className={`absolute left-0 top-7 size-[17px] border-[3px] border-background ${index % 2 === 0 ? "bg-action" : "rounded-full bg-brand-300"}`}
        style={{
          rotate: reduce ? 0 : rotate,
          opacity: reduce ? 1 : opacity,
        }}
      />
      <div data-experience-entry data-layer>
        {children}
      </div>
    </div>
  )
}
