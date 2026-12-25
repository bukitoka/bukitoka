"use client"

import { useSyncExternalStore } from "react"

function createMediaQueryStore(query: string) {
  return {
    subscribe(onChange: () => void) {
      const media = window.matchMedia(query)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    getSnapshot() {
      return window.matchMedia(query).matches
    },
    getServerSnapshot() {
      return true
    },
  }
}

const reducedMotion = createMediaQueryStore("(prefers-reduced-motion: reduce)")

export function useReducedMotion() {
  return useSyncExternalStore(
    reducedMotion.subscribe,
    reducedMotion.getSnapshot,
    reducedMotion.getServerSnapshot,
  )
}
