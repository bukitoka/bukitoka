"use client"

import { ArrowUpRight, Check, Copy, Mail } from "lucide-react"
import { useEffect, useState } from "react"
import { EmailLink, useContact } from "@/components/contact"
import { Button } from "@/components/ui/button"

/** The main way in, with the address beside it for those without a mail app. */
export function ContactActions() {
  const email = useContact("email")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2500)
    return () => window.clearTimeout(timer)
  }, [copied])

  function copy() {
    // If the browser refuses, the address is on the page to select by hand.
    navigator.clipboard?.writeText(email).then(
      () => setCopied(true),
      () => {},
    )
  }

  return (
    <div data-layer className="mt-6">
      <Button
        asChild
        className="rubber-deep min-h-14 w-full bg-brand-900 px-9 text-base text-brand-50 hover:bg-brand-800 focus-visible:outline-brand-900 sm:w-auto"
      >
        <EmailLink>
          Email me
          <Mail size={18} />
        </EmailLink>
      </Button>
      <div className="mt-3 flex flex-wrap items-center gap-x-3">
        <EmailLink className="inline-flex min-h-11 max-w-full items-center break-all text-sm underline underline-offset-4" />
        {email && (
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm hover:bg-brand-900/10"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
          </button>
        )}
      </div>
    </div>
  )
}

const starts = [
  { code: "a new product", says: "I have something new to build" },
  { code: "a slow checkout", says: "Something I have is too slow" },
  { code: "spreadsheets", says: "Work is stuck in spreadsheets" },
]

/** The hero’s code again, this time for the reader to call. */
export function ContactStarts() {
  return (
    <div
      data-layer
      className="rounded-3xl bg-brand-900 p-3 text-brand-50 [--ring:var(--color-brand-50)] sm:p-4"
    >
      <p className="px-3 pt-2 pb-3 text-sm text-brand-200">
        Start with one of these
      </p>
      <ul>
        {starts.map(({ code, says }) => (
          <li key={code}>
            <EmailLink
              subject={says}
              className="group/start flex min-h-16 items-center justify-between gap-4 rounded-2xl px-3 py-2 hover:bg-brand-50/10"
            >
              <span className="min-w-0">
                <span className="block text-base">{says}</span>
                <span
                  aria-hidden="true"
                  className="block font-mono text-xs text-brand-300"
                >
                  handle("{code}")
                </span>
              </span>
              <ArrowUpRight
                size={18}
                className="shrink-0 transition-transform group-hover/start:translate-x-0.5 group-hover/start:-translate-y-0.5"
              />
            </EmailLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
