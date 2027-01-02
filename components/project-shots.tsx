"use client"

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { useEffect, useState } from "react"
import { Devices } from "@/components/devices"
import { useScenePhase } from "@/components/stage"
import { useReducedMotion } from "@/lib/use-motion-preference"

type Shot = { src: string; alt: string; bar?: string }

const INTERVAL = 4500
const control =
  "grid size-11 place-items-center rounded-full text-muted-foreground hover:text-foreground"

/**
 * The linked device frames. With more than one screen the laptop slides through
 * them, waiting while it is pointed at, focused, paused or out of view.
 */
export function ProjectShots({
  name,
  href,
  shots,
  phone,
}: {
  name: string
  href: string
  shots: Shot[]
  phone?: Shot
}) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [mounted, setMounted] = useState(false)
  const reduce = useReducedMotion()
  const { enter, exit } = useScenePhase()
  const many = shots.length > 1
  const playing = many && !reduce && !paused && !held

  useEffect(() => setMounted(true), [])

  // Restarts after every change, so a picked screen gets its full time.
  useEffect(() => {
    if (!playing) return
    let timer = window.setTimeout(function advance() {
      if (enter.get() < 0.99 || exit.get() > 0.5)
        timer = window.setTimeout(advance, 500)
      else setActive((active + 1) % shots.length)
    }, INTERVAL)
    return () => window.clearTimeout(timer)
  }, [playing, active, shots.length, enter, exit])

  const step = (by: number) =>
    setActive((active + by + shots.length) % shots.length)

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only holds the slideshow still
    <div
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(event) => setHeld(event.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
    >
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Visit ${name}`}
        data-tone-art
        className="block"
      >
        <Devices shots={shots} active={active} phone={phone} />
      </a>
      {many && mounted && (
        <fieldset
          aria-label={`${name} screenshots`}
          className="mt-2 flex items-center justify-center"
        >
          <button
            type="button"
            aria-label="Previous screenshot"
            onClick={() => step(-1)}
            className={control}
          >
            <ChevronLeft size={18} />
          </button>
          {shots.map((shot, index) => (
            <button
              key={shot.src}
              type="button"
              aria-label={shot.alt}
              aria-current={index === active}
              onClick={() => setActive(index)}
              className="group/dot grid h-11 w-6 place-items-center"
            >
              <span className="size-2 rounded-full bg-muted-foreground/40 transition-all group-aria-[current=true]/dot:w-5 group-aria-[current=true]/dot:bg-(--tone)" />
            </button>
          ))}
          <button
            type="button"
            aria-label="Next screenshot"
            onClick={() => step(1)}
            className={control}
          >
            <ChevronRight size={18} />
          </button>
          {!reduce && (
            <button
              type="button"
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setPaused(!paused)}
              className={control}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}
        </fieldset>
      )}
    </div>
  )
}
