"use client"

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"
import { useCallback, useEffect, useRef, useState } from "react"
import { useReducedMotion } from "@/lib/use-motion-preference"

// One stop for each section, trailhead to summit, as [x, y] percentages of the
// trail area.
const trail = [
  [7, 72],
  [21, 62],
  [35, 66],
  [49, 50],
  [63, 54],
  [77, 42],
  [90, 36],
]
// The trail stops short of the chat button on smaller screens.
const area = "absolute inset-y-0 left-0 right-16 lg:right-0"
const indexes = trail.map((_, index) => index)
const trailLine = `M${trail.map((point) => point.join(" ")).join(" L")}`
const summitIndex = trail.length - 1
// The arm that holds the pole, reaches down for the flag, then holds it high.
const arm = {
  walking: "M22 19L27 26L31 27",
  reaching: "M22 19L28 27L31 35",
  raised: "M22 19L29 16L31 9",
}
type Flag = "planted" | "held" | "putting"

const PUT_BACK = 0.9
// Picking up: bend, take the flag, raise it. Putting back is the reverse.
const poses = {
  planted: {
    bend: 0,
    arm: arm.walking,
    height: 0,
    transition: { duration: 0.2 },
  },
  held: {
    bend: [null, 32, 0],
    arm: [arm.walking, arm.reaching, arm.raised],
    height: [null, 0, -28],
    transition: {
      duration: 1.1,
      times: [0, 0.4, 1],
      ease: "easeInOut" as const,
    },
  },
  putting: {
    bend: [null, 32, 0],
    arm: [arm.raised, arm.reaching, arm.walking],
    height: [null, 0, 0],
    transition: {
      duration: PUT_BACK,
      times: [0, 0.6, 1],
      ease: "easeInOut" as const,
    },
  },
}

type Stop = { name: string; from: number; to: number }

/** Where the reader is along the stops, 0 for the first section and so on. */
function placeOf(y: number, stops: Stop[]) {
  for (let index = stops.length - 1; index >= 0; index--) {
    const { from, to } = stops[index]
    if (y < from) continue
    // Reading a tall section walks a little; the hand-over walks the rest.
    if (y <= to)
      return index + (to > from ? ((y - from) / (to - from)) * 0.3 : 0)
    const next = stops[index + 1]
    if (!next) return index
    const gone = to > from ? 0.3 : 0
    return index + gone + ((y - to) / (next.from - to)) * (1 - gone)
  }
  return 0
}

/**
 * The hill behind every section, and the way to see how far along you are.
 * Scrolling down climbs it; each stop jumps to its section.
 */
export function Hill() {
  const reduce = useReducedMotion()
  const { scrollY, scrollYProgress } = useScroll()
  const [stops, setStops] = useState<Stop[]>([])
  const [current, setCurrent] = useState(0)
  const [downhill, setDownhill] = useState(false)
  const [flag, setFlag] = useState<Flag>("planted")
  const flagNow = useRef<Flag>("planted")
  const target = useRef(0)
  const measured = useRef(false)

  const place = useMotionValue(0)
  const walk = useSpring(place, { stiffness: 140, damping: 26, mass: 0.6 })
  const speed = useVelocity(walk)
  const holding = flag !== "planted"
  const pose = poses[flag]

  const changeFlag = useCallback((next: Flag) => {
    flagNow.current = next
    setFlag(next)
  }, [])
  // The hiker does not walk off with the flag: it goes back in the ground first.
  const head = useCallback(
    (at: number) => {
      target.current = at
      if (flagNow.current !== "planted") {
        if (at < summitIndex - 0.1) {
          if (flagNow.current === "held") changeFlag("putting")
          return
        }
        if (flagNow.current === "putting") changeFlag("held")
        if (at < summitIndex - 0.03) return
      }
      place.set(at)
    },
    [place, changeFlag],
  )

  useEffect(() => {
    if (flag !== "putting") return
    const timer = window.setTimeout(() => {
      changeFlag("planted")
      place.set(target.current)
    }, PUT_BACK * 1000)
    return () => window.clearTimeout(timer)
  }, [flag, place, changeFlag])

  useEffect(() => {
    if (reduce) return
    function measure() {
      const found = [
        ...document.querySelectorAll<HTMLElement>("[data-scene]"),
      ].map((scene) => {
        const from = scene.offsetTop + Number(scene.dataset.rest ?? 0)
        const pan =
          Number.parseFloat(scene.style.getPropertyValue("--pan")) || 0
        const name =
          scene.querySelector<HTMLElement>("[data-waypoint]")?.dataset
            .waypoint ?? ""
        return { name, from, to: from + pan }
      })
      setStops(found)
    }
    // Scenes size themselves after mounting, which resizes the page.
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    return () => {
      observer.disconnect()
      measured.current = false
    }
  }, [reduce])

  useEffect(() => {
    if (!stops.length) return
    const at = placeOf(window.scrollY, stops)
    head(at)
    setCurrent(Math.round(at))
    // Arriving on a shared link should not replay the whole climb.
    if (!measured.current) walk.jump(at)
    measured.current = stops.some((stop) => stop.from > 0)
  }, [stops, walk, head])

  useMotionValueEvent(scrollY, "change", (y) => {
    if (!stops.length) return
    const at = placeOf(y, stops)
    head(at)
    setCurrent(Math.round(at))
  })
  useMotionValueEvent(walk, "change", (at) => {
    const top = summitIndex - 0.03
    if (flagNow.current === "planted" && at >= top && place.get() >= top)
      changeFlag("held")
  })
  useMotionValueEvent(speed, "change", (value) => {
    if (Math.abs(value) > 0.08) setDownhill(value < 0)
  })

  const x = useTransform(
    walk,
    indexes,
    trail.map(([value]) => value),
  )
  const y = useTransform(
    walk,
    indexes,
    trail.map(([, value]) => value),
  )
  const left = useTransform(x, (value) => `${value}%`)
  const top = useTransform(y, (value) => `${value}%`)
  const walked = useTransform(
    x,
    (value) => `inset(-20% ${100 - value}% -20% 0)`,
  )
  // Legs swing only while moving, and come to rest with the hiker.
  const stride = useTransform(() => {
    const pace = Math.min(1, Math.abs(speed.get()) * 1.6)
    return Math.sin(walk.get() * Math.PI * 9) * 30 * pace
  })
  const counter = useTransform(stride, (value) => -value)

  // Nearer ridges fall away faster than far ones.
  const far = useTransform(scrollYProgress, [0, 1], ["0%", "8%"])
  const middle = useTransform(scrollYProgress, [0, 1], ["0%", "18%"])

  if (reduce) return null

  const hip = {
    transformBox: "view-box" as const,
    originX: "19px",
    originY: "31px",
  }

  return (
    <nav
      aria-label="Sections along the trail"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-(--hill,13vh) select-none"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden"
      >
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full fill-brand-100 dark:fill-brand-800/50"
          style={{ y: far }}
          aria-hidden="true"
        >
          <path d="M0 58 L17 34 L29 48 L47 16 L63 44 L79 26 L100 46 V100 H0Z" />
        </motion.svg>
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full fill-brand-200/70 dark:fill-brand-800"
          style={{ y: middle }}
          aria-hidden="true"
        >
          <path d="M0 76 L22 56 L40 70 L58 46 L74 60 L90 44 L100 52 V100 H0Z" />
        </motion.svg>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`${area} h-full w-[calc(100%-4rem)] overflow-visible lg:w-full`}
          aria-hidden="true"
        >
          <path
            d={`${trailLine} L160 40 V100 H0 V80Z`}
            className="fill-brand-200 dark:fill-brand-700/70"
          />
          <path
            d={trailLine}
            fill="none"
            strokeWidth="2"
            strokeDasharray="2 7"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-brand-500 dark:stroke-brand-400"
          />
        </svg>
        {/* The part already walked. */}
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`${area} h-full w-[calc(100%-4rem)] lg:w-full`}
          style={{ clipPath: walked }}
          aria-hidden="true"
        >
          <path
            d={trailLine}
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-action"
          />
        </motion.svg>
      </div>

      <ol className={area}>
        {stops.map((stop, index) => {
          const [at, height] = trail[index] ?? trail[trail.length - 1]
          const here = index === current
          const summit = index === summitIndex
          return (
            <li
              key={stop.name}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${at}%`, top: `${height}%` }}
            >
              <button
                type="button"
                aria-label={`Go to ${stop.name}`}
                aria-current={here ? "step" : undefined}
                onClick={() =>
                  window.scrollTo({ top: stop.from, behavior: "smooth" })
                }
                className="group pointer-events-auto relative grid h-11 w-10 cursor-pointer place-items-center"
              >
                <span
                  className={`size-3 rounded-full border-2 transition-transform duration-200 group-hover:scale-150 group-focus-visible:scale-150 ${index <= current ? "border-action bg-action" : "border-brand-500 bg-background dark:border-brand-400"}`}
                />
                {summit && (
                  <svg
                    viewBox="0 0 24 40"
                    data-summit-flag
                    // The hiker takes it from here once at the top.
                    className={`absolute bottom-1/2 left-[calc(50%+0.5rem)] h-8 w-5 ${holding ? "invisible" : ""}`}
                    aria-hidden="true"
                  >
                    <path
                      d="M2 40V2"
                      className="stroke-brand-600 dark:stroke-brand-200"
                      strokeWidth="2.5"
                    />
                    <path d="M3 3H22L17 9L22 15H3Z" className="fill-action" />
                  </svg>
                )}
                <span
                  className={`absolute top-[calc(50%+0.55rem)] ${summit ? "right-[calc(50%-0.25rem)]" : ""} whitespace-nowrap font-mono text-[10px] uppercase tracking-wider transition-opacity md:block ${here ? "font-semibold text-foreground" : "hidden text-muted-foreground group-hover:text-foreground"}`}
                >
                  {stop.name}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <div aria-hidden="true" className={area}>
        <motion.div className="absolute size-0" style={{ left, top }}>
          <motion.svg
            viewBox="0 0 40 52"
            data-hiker
            data-flag={flag}
            className="absolute -top-10 -left-4 h-10 w-8 overflow-visible stroke-brand-800 md:-top-[2.9rem] md:-left-[1.15rem] md:h-12 md:w-9 dark:stroke-brand-100"
            style={{ scaleX: downhill && !holding ? -1 : 1 }}
            fill="none"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <motion.path
              d="M19 31L16 40L13 50"
              style={{ ...hip, rotate: counter }}
            />
            <motion.path
              d="M19 31L23 40L23 50"
              style={{ ...hip, rotate: stride }}
            />
            {/* Bends to pick the flag up or to plant it again. */}
            <motion.g
              style={hip}
              initial={false}
              animate={{ rotate: pose.bend }}
              transition={pose.transition}
            >
              <rect
                x="7"
                y="14"
                width="11"
                height="17"
                rx="4.5"
                className="fill-action stroke-none"
              />
              <path d="M22 17L19 31" strokeWidth="6" />
              <motion.path
                d={arm.walking}
                strokeWidth="3"
                initial={false}
                animate={{ d: pose.arm }}
                transition={pose.transition}
              />
              {!holding && <path d="M31 24L35 50" strokeWidth="2" />}
              <circle
                cx="23"
                cy="8"
                r="6"
                className="fill-action stroke-none"
              />
              <path d="M17 6H31" strokeWidth="3" />
            </motion.g>
            {holding && (
              <motion.g
                data-raised-flag
                initial={{ y: 0 }}
                animate={{ y: pose.height }}
                transition={pose.transition}
              >
                <path
                  d="M31 50V15"
                  strokeWidth="2.2"
                  className="stroke-brand-600 dark:stroke-brand-200"
                />
                <motion.path
                  d="M32 16H49L44 21.5L49 27H32Z"
                  className="fill-action stroke-none"
                  style={{ transformBox: "fill-box", originX: 0 }}
                  animate={{
                    skewY: flag === "held" ? [0, 9, -7, 5, 0] : 0,
                  }}
                  transition={
                    flag === "held"
                      ? { delay: 1.1, duration: 1.1, repeat: 2 }
                      : { duration: 0.2 }
                  }
                />
              </motion.g>
            )}
          </motion.svg>
        </motion.div>
      </div>
    </nav>
  )
}
