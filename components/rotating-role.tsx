"use client"

import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"
import { useReducedMotion } from "@/lib/use-motion-preference"

const roles = ["full-stack engineer", "frontend engineer", "backend engineer"]
// One pass, ending on the first role, in under five seconds.
const sequence = [...roles, roles[0]]

export function RotatingRole() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const role = reduce ? roles[0] : sequence[index]

  useEffect(() => {
    if (reduce || index === sequence.length - 1) return

    const timer = window.setTimeout(() => setIndex(index + 1), 1500)

    return () => window.clearTimeout(timer)
  }, [reduce, index])

  return (
    <div className="mb-5 flex min-w-0 items-center gap-1 text-lg tracking-tight md:mb-8 md:text-xl">
      <p className="sr-only">Hi, I’m Kusuma, a full-stack engineer.</p>
      <p
        aria-hidden="true"
        className="flex min-w-0 flex-wrap items-baseline gap-x-2"
      >
        <span className="shrink-0">Hi, I’m Kusuma, a</span>
        <span className="relative grid overflow-hidden font-medium text-foreground">
          {roles.map((item) => (
            <span
              key={item}
              className="invisible col-start-1 row-start-1 whitespace-nowrap"
            >
              {item}.
            </span>
          ))}
          <AnimatePresence initial={false} mode="sync">
            <motion.span
              key={role}
              className="absolute inset-0 whitespace-nowrap"
              initial={{ y: "40%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-40%", opacity: 0 }}
              transition={{
                duration: reduce ? 0 : 0.4,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              {role}.
            </motion.span>
          </AnimatePresence>
        </span>
      </p>
    </div>
  )
}
