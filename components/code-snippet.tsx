"use client"

import { useEffect, useState } from "react"
import { useScenePhase } from "@/components/stage"
import { useReducedMotion } from "@/lib/use-motion-preference"

const code = `# what do you need?
def handle(problem: str) -> str:
    match problem:
        case "paper forms":
            return "a web app"
        case "spreadsheets":
            return "a real database"
        case "copy and paste":
            return "an automation"
        case "slow checkout":
            return "faster pages"
        case _:
            return "let’s talk"`

// Comments, strings, then keywords: the three things worth telling apart here.
const token = /(#.*|"[^"]*"|\b(?:def|match|case|return)\b)/

function colour(part: string) {
  if (part.startsWith("#")) return "text-brand-400"
  if (part.startsWith('"')) return "text-action"
  if (token.test(part)) return "text-brand-300"
}

// How far the typing has got after each keystroke. An editor indents by itself,
// so a new line arrives with its indentation already in place.
const strokes: { at: number; wait: number }[] = []
for (let at = 0; at < code.length; ) {
  const newline = code[at] === "\n"
  at += newline ? 1 + (/^ */.exec(code.slice(at + 1))?.[0].length ?? 0) : 1
  // Uneven on purpose: a hand, not a metronome.
  strokes.push({ at, wait: newline ? 320 : 30 + ((at * 37) % 60) })
}
// How long the finished file stays up before it is written again.
const HOLD = 8000

/** How many characters are typed so far. Everything, when motion is reduced. */
function useTyping() {
  const reduce = useReducedMotion()
  const [stroke, setStroke] = useState(0)
  const { exit } = useScenePhase()

  useEffect(() => {
    if (reduce) return
    const done = stroke >= strokes.length
    let timer = window.setTimeout(
      function type() {
        // Nobody is watching once the reader has moved on, so wait for them.
        if (exit.get() >= 0.99) timer = window.setTimeout(type, 500)
        else setStroke(done ? 0 : stroke + 1)
      },
      done ? HOLD : strokes[stroke].wait,
    )
    return () => window.clearTimeout(timer)
  }, [reduce, stroke, exit])

  if (reduce || stroke >= strokes.length) return code.length
  return stroke ? strokes[stroke - 1].at : 0
}

function Caret({ blink }: { blink?: boolean }) {
  return (
    <span
      className={`inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] bg-brand-100 ${blink ? "motion-safe:animate-pulse" : ""}`}
    />
  )
}

/** A terminal window, dark in both themes, with the file being written in it. */
export function CodeSnippet() {
  const typed = useTyping()
  const writing = typed < code.length
  let start = 0

  return (
    <figure className="overflow-hidden rounded-xl border border-white/10 bg-brand-900 text-brand-100 shadow-xl">
      <figcaption className="grid grid-cols-[3rem_1fr_3rem] items-center bg-white/5 px-4 py-2.5 font-mono text-xs text-brand-300">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-center">kusuma — zsh</span>
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-relaxed sm:px-6 sm:py-5 sm:text-sm">
        <span className="sr-only">{code}</span>
        <span aria-hidden="true" data-typing={writing}>
          <span className="text-brand-300">$ </span>vim problems.py{"\n"}
          <code>
            {code.split(token).map((part, index) => {
              const from = start
              start += part.length
              const seen = Math.max(0, Math.min(part.length, typed - from))
              const here = writing && typed >= from && typed < start
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
                <span key={index} className={colour(part)}>
                  {part.slice(0, seen)}
                  {here && (
                    <span className="relative inline-block w-0">
                      <span className="absolute bottom-0 left-0">
                        <Caret />
                      </span>
                    </span>
                  )}
                  <span className="invisible">{part.slice(seen)}</span>
                </span>
              )
            })}
          </code>
          {"\n"}
          <span className={writing ? "invisible" : undefined}>
            <span className="text-brand-300">$ </span>
            <Caret blink />
          </span>
        </span>
      </pre>
    </figure>
  )
}
