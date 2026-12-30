"use client"

import { useReducedMotion } from "@/lib/use-motion-preference"

// Contour lines, as on a walking map, alive like amoebae: each set keeps bulging
// out, drawing back and creeping. morph and creep are seconds for one round.
const summits = [
  { x: 150, y: 130, turn: 0.4, morph: 14, creep: 34 },
  { x: 1330, y: 300, turn: 2.1, morph: 18, creep: 41 },
  { x: 560, y: 880, turn: 4.3, morph: 16, creep: 37 },
]
const rings = Array.from({ length: 9 }, (_, index) => index)

/** One closed line round a summit, its arms reaching as the phase says. */
function ring(x: number, y: number, phase: number, index: number) {
  const radius = 36 + index * 34
  const points = Array.from({ length: 64 }, (_, step) => {
    const angle = (step / 64) * Math.PI * 2
    // Neighbouring rings are nearly in step, so the lines never tangle.
    const reach =
      radius *
      (1 +
        0.15 * Math.sin(2 * angle + phase + index * 0.13) +
        0.1 * Math.sin(3 * angle - phase * 1.7 + index * 0.21) +
        0.05 * Math.sin(5 * angle + phase * 2.3 - index * 0.3))
    return `${(x + Math.cos(angle) * reach).toFixed(1)} ${(y + Math.sin(angle) * reach).toFixed(1)}`
  })
  return `M${points.join("L")}Z`
}

export function ContourBackground() {
  const reduce = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      data-contour-background
      className="pointer-events-none fixed inset-0 -z-10 select-none overflow-hidden text-brand-500/18 dark:text-brand-300/10"
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="currentColor"
      >
        {summits.map((summit) => (
          <g
            key={summit.turn}
            data-contour
            className="motion-safe:animate-creep"
            style={{
              animationDuration: `${summit.creep}s`,
              animationDelay: `${-summit.turn * 5}s`,
            }}
          >
            {rings.map((index) => {
              // A round of shapes that ends where it began.
              const shapes = [0, 2.1, 4.2, 0].map((turn) =>
                ring(summit.x, summit.y, summit.turn + turn, index),
              )
              return (
                <path
                  key={index}
                  d={shapes[0]}
                  // Every fourth line is heavier, as on a printed map.
                  strokeWidth={index % 4 === 3 ? 1.8 : 0.9}
                >
                  {!reduce && (
                    <animate
                      attributeName="d"
                      values={shapes.join(";")}
                      dur={`${summit.morph}s`}
                      repeatCount="indefinite"
                    />
                  )}
                </path>
              )
            })}
          </g>
        ))}
      </svg>
    </div>
  )
}
