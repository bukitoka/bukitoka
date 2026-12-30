"use client"

import {
  animate,
  type MotionValue,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react"
import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from "react"
import { Hill } from "@/components/hill"
import { useReducedMotion } from "@/lib/use-motion-preference"

type Phase = { enter: MotionValue<number>; exit: MotionValue<number> }

const SceneContext = createContext<Phase | null>(null)

/**
 * How far the current scene has arrived and left, each 0 to 1. Without the stage
 * it has arrived and not left.
 */
export function useScenePhase(): Phase {
  const enter = useMotionValue(1)
  const exit = useMotionValue(0)
  return useContext(SceneContext) ?? { enter, exit }
}

const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value))

const ease = (t: number) => t * t * (3 - 2 * t)

/** Horizontal middle of a piece as laid out, ignoring its current transform. */
function centreOf(layer: HTMLElement) {
  let centre = layer.offsetWidth / 2
  for (
    let node: HTMLElement | null = layer;
    node;
    node = node.offsetParent as HTMLElement | null
  )
    centre += node.offsetLeft
  return centre
}

/**
 * Walking through a section: each marked piece comes out of the distance on its
 * own, and leaves by sweeping past the viewer. There is no page panel.
 */
function walk(body: HTMLElement, enter: number, exit: number) {
  const layers = body.querySelectorAll<HTMLElement>("[data-layer]")
  // Leaving finishes about where arriving starts, so two sections never pile up.
  const arriving = clamp((enter - 0.3) / 0.7)
  const leaving = clamp(exit / 0.65)
  const still =
    (enter >= 0.999 && exit <= 0.001) || enter <= 0.001 || exit >= 0.999
  const middle = window.innerWidth / 2

  if (still) {
    for (const layer of layers) {
      layer.style.transform = ""
      layer.style.opacity = ""
      layer.style.willChange = ""
    }
    return
  }
  const centres = Array.from(layers, centreOf)

  for (const [index, layer] of layers.entries()) {
    const start = (index / Math.max(1, layers.length - 1)) * 0.4
    const come = ease(clamp((arriving - start) / 0.6))
    const go = ease(clamp((leaving - start) / 0.6))
    // Drawings have no offset box; they travel straight down the middle.
    const off = Number.isNaN(centres[index]) ? 0 : centres[index] - middle
    const side = Math.abs(off) < middle * 0.15 ? 0 : Math.sign(off)
    const far = 1 - come
    // Distant pieces gather at the vanishing point; near ones spread past it.
    const x = off * (go * 1.1 - far * 0.55)
    const y = far * 90 - go * 50
    const z = go * 620 - far * 1500
    const turn = side * (far * 38 - go * 46)
    layer.style.transform = `perspective(1200px) translate3d(${x}px, ${y}px, ${z}px) rotateY(${turn}deg)`
    layer.style.opacity = String(Math.min(1, come * 1.5) * (1 - go))
    layer.style.willChange = "transform, opacity"
  }
}

type Metrics = { top: number; height: number; pan: number }

function Scene({
  children,
  index,
  count,
  on,
}: {
  children: ReactNode
  index: number
  count: number
  on: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const metrics = useMotionValue<Metrics>({ top: 0, height: 0, pan: 0 })
  const { scrollY } = useScroll()
  const first = index === 0
  const last = index === count - 1

  useEffect(() => {
    const scene = ref.current
    const body = content.current
    if (!on || !scene || !body) return
    function measure() {
      if (!scene || !body) return
      const height = window.innerHeight
      const header = document.getElementById("top")?.offsetHeight ?? 0
      scene.style.setProperty("--stage-height", `${height}px`)
      scene.style.setProperty("--header", `${header}px`)
      // The frame stops above the hill, so what does not fit is scrolled to.
      const room = body.parentElement?.clientHeight ?? height
      const pan = Math.max(0, body.offsetHeight - room)
      const transitions = (first ? 0 : 1) + (last ? 0 : 1)
      scene.style.height = `${height * (1 + transitions) + pan}px`
      scene.style.marginTop = first ? "0px" : `${-2 * height}px`
      scene.style.setProperty("--pan", `${pan}px`)
      scene.dataset.rest = String(first ? 0 : height)
      metrics.set({ top: scene.offsetTop, height, pan })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    // Earlier scenes changing height moves this one.
    observer.observe(document.body)
    window.addEventListener("resize", measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
      scene.removeAttribute("style")
      delete scene.dataset.rest
    }
  }, [on, first, last, metrics])

  const phase = useTransform(() => {
    const { top, height, pan } = metrics.get()
    const y = scrollY.get()
    if (!on || !height) return { enter: 1, exit: 0, pan: 0 }
    const local = y - top
    const arrival = first ? 0 : height
    return {
      enter: first ? 1 : clamp(local / height),
      pan: clamp(local - arrival, pan),
      exit: last ? 0 : clamp((local - arrival - pan) / height),
    }
  })
  const enter = useTransform(() => phase.get().enter)
  const exit = useTransform(() => phase.get().exit)
  useMotionValueEvent(phase, "change", ({ enter, exit }) => {
    if (on && content.current) walk(content.current, enter, exit)
  })
  useEffect(() => {
    const body = content.current
    if (!body) return
    if (on) walk(body, phase.get().enter, phase.get().exit)
    return () => walk(body, 1, 0)
  }, [on, phase])
  // A section that is not on screen is not painted at all.
  const opacity = useTransform(() => {
    const { enter, exit } = phase.get()
    return enter <= 0.001 || exit >= 0.999 ? 0 : 1
  })
  const pointerEvents = useTransform(() => {
    const { enter, exit } = phase.get()
    return enter > 0.99 && exit < 0.01 ? "auto" : "none"
  })
  const y = useTransform(() => -phase.get().pan)
  // Soft edges say there is more of this page above or below.
  const fade = useTransform(() => {
    const { pan } = phase.get()
    const above = pan > 1
    const below = metrics.get().pan - pan > 1
    if (!above && !below) return "none"
    return `linear-gradient(to bottom, ${above ? "transparent, #000 2.5rem" : "#000, #000"}, ${below ? "#000 calc(100% - 2.5rem), transparent" : "#000"})`
  })
  return (
    <div
      ref={ref}
      data-scene
      className={on ? "pointer-events-none relative" : undefined}
    >
      <motion.div
        className={
          on ? "sticky top-0 h-(--stage-height) overflow-clip" : undefined
        }
        // Pages rise from behind the ground and sink past it.
        style={
          on
            ? { zIndex: count - index, clipPath: "inset(0 0 var(--hill) 0)" }
            : { clipPath: "none" }
        }
      >
        <motion.div
          data-page
          className={
            on
              ? `relative h-full pt-(--header) ${last ? "pb-[calc(var(--hill)+var(--footer))]" : "pb-(--hill)"}`
              : "relative"
          }
          style={
            on
              ? { opacity, pointerEvents }
              : { opacity: 1, pointerEvents: "auto" }
          }
        >
          <motion.div
            className={
              on ? "relative flex h-full flex-col overflow-clip" : undefined
            }
            style={{ maskImage: on ? fade : "none" }}
          >
            <motion.div
              ref={content}
              data-scene-content
              className="mx-auto w-full max-w-360 px-4 sm:px-6 md:px-12"
              // Auto margins centre short pages and leave tall ones at the top.
              style={on ? { y, marginBlock: "auto", flexShrink: 0 } : { y: 0 }}
            >
              <SceneContext value={on ? { enter, exit } : null}>
                {children}
              </SceneContext>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}

/** Scroll position that shows `target` on its own scene. */
function positionOf(target: HTMLElement) {
  const scene = target.closest<HTMLElement>("[data-scene]")
  const body = scene?.querySelector<HTMLElement>("[data-scene-content]")
  if (!scene || !body) return null
  let offset = 0
  for (
    let node: HTMLElement | null = target;
    node && node !== body;
    node = node.offsetParent as HTMLElement | null
  )
    offset += node.offsetTop
  const pan = Number.parseFloat(scene.style.getPropertyValue("--pan")) || 0
  const reading = offset < window.innerHeight / 2 ? 0 : offset
  return (
    scene.offsetTop +
    Number(scene.dataset.rest ?? 0) +
    clamp(reading - window.innerHeight / 3, pan)
  )
}

/**
 * Finishes a hand-over that scrolling stopped in the middle of, in the direction
 * it was going. Scrolling inside a section is left alone, and any input takes
 * over at once. CSS snapping is not used: it pulls small scrolls back.
 */
function settle() {
  let timer = 0
  let last = window.scrollY
  let down = true
  let touching = false
  // A click's own jump is not a scroll the reader stopped, even if it stalls.
  let jumping = false
  let glide: ReturnType<typeof animate> | undefined

  function stop() {
    jumping = false
    window.clearTimeout(timer)
    glide?.stop()
    glide = undefined
  }
  function finish() {
    if (touching || jumping) return
    const y = window.scrollY
    const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")]
    for (const [index, scene] of scenes.entries()) {
      const next = scenes[index + 1]
      if (!next) return
      const pan = Number.parseFloat(scene.style.getPropertyValue("--pan")) || 0
      const from = scene.offsetTop + Number(scene.dataset.rest ?? 0) + pan
      const to = next.offsetTop + Number(next.dataset.rest ?? 0)
      if (y <= from + 1 || y >= to - 1) continue
      // A small nudge carries on. Leaving a section that had to be scrolled
      // takes more, so reaching its last line does not push the reader off it.
      const leaving = down ? scene : next
      const read =
        Number.parseFloat(leaving.style.getPropertyValue("--pan")) > 0
      const gone = (down ? y - from : to - y) / (to - from)
      const target = down === gone > (read ? 0.14 : 0.03) ? to : from
      glide = animate(y, target, {
        duration: 0.35 + (Math.abs(target - y) / (to - from)) * 0.45,
        ease: [0.33, 0, 0.2, 1],
        onUpdate: (top) => window.scrollTo({ top, behavior: "instant" }),
        onComplete: () => {
          glide = undefined
        },
      })
      return
    }
  }
  function scroll() {
    const y = window.scrollY
    if (!glide && y !== last) down = y > last
    last = y
    if (glide) return
    window.clearTimeout(timer)
    timer = window.setTimeout(finish, 140)
  }
  function touchStart() {
    touching = true
    stop()
  }
  function touchEnd() {
    touching = false
    scroll()
  }

  function jump() {
    stop()
    jumping = true
  }

  const passive = { passive: true }
  window.addEventListener("scroll", scroll, passive)
  window.addEventListener("wheel", stop, passive)
  window.addEventListener("keydown", stop)
  window.addEventListener("pointerdown", stop)
  window.addEventListener("click", jump, true)
  window.addEventListener("touchstart", touchStart, passive)
  window.addEventListener("touchend", touchEnd, passive)
  window.addEventListener("touchcancel", touchEnd, passive)
  return () => {
    stop()
    window.removeEventListener("scroll", scroll)
    window.removeEventListener("wheel", stop)
    window.removeEventListener("keydown", stop)
    window.removeEventListener("pointerdown", stop)
    window.removeEventListener("click", jump, true)
    window.removeEventListener("touchstart", touchStart)
    window.removeEventListener("touchend", touchEnd)
    window.removeEventListener("touchcancel", touchEnd)
  }
}

/**
 * One section per screen. Native scrolling drives a 3D hand-over between them.
 * Reduced motion and no JavaScript get the plain document.
 */
export function Stage({ children }: { children: ReactNode }) {
  const on = !useReducedMotion()
  const scenes = Children.toArray(children)

  useEffect(() => {
    if (!on) return
    const root = document.documentElement
    root.dataset.stage = "on"
    const unsettle = settle()

    function go(hash: string, behavior: ScrollBehavior) {
      if (hash === "#top" || hash === "#main") {
        window.scrollTo({ top: 0, behavior })
        return true
      }
      const target = document.getElementById(hash.slice(1))
      const top = target && positionOf(target)
      if (top === null) return false
      window.scrollTo({ top, behavior })
      return true
    }
    function click(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      const link = (event.target as Element).closest('a[href^="#"]')
      const hash = link?.getAttribute("href")
      if (!hash || !go(hash, "smooth")) return
      event.preventDefault()
      if (location.hash !== hash) history.pushState(null, "", hash)
    }
    // Tabbing into a page that is not showing brings it on screen.
    function focus(event: FocusEvent) {
      const target = event.target as HTMLElement
      if (!target.matches(":focus-visible")) return
      const page = target.closest<HTMLElement>("[data-page]")
      if (!page) return
      const box = target.getBoundingClientRect()
      const hidden = page.style.pointerEvents === "none"
      const ground = Number.parseFloat(getComputedStyle(page).paddingBottom)
      const floor = window.innerHeight - ground
      if (!hidden && box.top >= 0 && box.bottom <= floor) return
      const top = positionOf(target)
      if (top !== null) window.scrollTo({ top, behavior: "instant" })
    }
    function announce() {
      const current = [
        ...document.querySelectorAll<HTMLElement>("[data-scene]"),
      ].findLast(
        (scene) => scene.offsetTop + window.innerHeight * 0.5 <= window.scrollY,
      )
      window.dispatchEvent(
        new CustomEvent("scene", {
          detail: (() => {
            const section = current?.querySelector<HTMLElement>(
              "section[id], section[data-nav]",
            )
            return section?.dataset.nav ?? section?.id ?? ""
          })(),
        }),
      )
    }
    const hashChange = () => go(location.hash, "instant")
    const initial = location.hash
    const frame = requestAnimationFrame(() => {
      if (initial) go(initial, "instant")
    })

    document.addEventListener("click", click)
    document.addEventListener("focusin", focus)
    window.addEventListener("hashchange", hashChange)
    window.addEventListener("scroll", announce, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      unsettle()
      delete root.dataset.stage
      document.removeEventListener("click", click)
      document.removeEventListener("focusin", focus)
      window.removeEventListener("hashchange", hashChange)
      window.removeEventListener("scroll", announce)
    }
  }, [on])

  return (
    <>
      {scenes.map((scene, index) => (
        <Scene
          // biome-ignore lint/suspicious/noArrayIndexKey: the sections are fixed.
          key={index}
          index={index}
          count={scenes.length}
          on={on}
        >
          {scene}
        </Scene>
      ))}
      <Hill />
    </>
  )
}
