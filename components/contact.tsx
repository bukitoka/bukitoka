"use client"

import { type ComponentProps, useSyncExternalStore } from "react"
import { reveal } from "@/lib/contact"

const subscribe = () => () => {}

/** Empty on the server and while hydrating, so the HTML never holds it. */
export function useContact(key: Parameters<typeof reveal>[0]) {
  return useSyncExternalStore(
    subscribe,
    () => reveal(key),
    () => "",
  )
}

/** A mail link. Without children it shows the address itself. */
export function EmailLink({
  children,
  subject,
  ...props
}: ComponentProps<"a"> & { subject?: string }) {
  const email = useContact("email")
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : ""
  return (
    <a {...props} href={email ? `mailto:${email}${query}` : undefined}>
      {children ?? (email || "Email me")}
    </a>
  )
}
